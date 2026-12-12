"""为独立设计原型生成地形晕渲和展示用的道路几何。原型不提供导航数据。"""

from pathlib import Path
from math import asinh, cos, radians, tan, pi, floor, ceil
import json
import xml.etree.ElementTree as et
import requests
import numpy as np
import cv2
from scipy.ndimage import gaussian_filter, map_coordinates

assets = Path(__file__).resolve().parent / "assets"
cache = Path(".cache/atlas")
cache.mkdir(parents=True, exist_ok=True)
assets.mkdir(parents=True, exist_ok=True)
places = {
    "meili": (
        98.779,
        28.446,
        31700,
        [
            ("卡瓦格博", 3213727594),
            ("飞来寺观景台", 3154070663),
            ("雨崩上村", 1693407199),
        ],
        "98.624,28.346,98.884,28.544",
    ),
    "kongque": (
        98.755,
        28.0888,
        11300,
        [
            ("孔雀山垭口", 5991913638),
            ("倒影观景点", 13334608167),
            ("孔雀山", 11128845354),
        ],
        "98.662,28.010,98.864,28.13",
    ),
    "kailash": (
        81.318,
        31.044,
        26100,
        [
            ("冈仁波齐", 250954728),
            ("塔钦一带", 3017753890),
            ("止热寺", 1360226221),
            ("卓玛拉山口", 1360166949),
            ("尊追普寺", 1360217888),
        ],
        "81.218,30.961,81.407,31.171",
    ),
}


def source(file, url):
    dest = cache / file
    if not dest.exists():
        r = requests.get(
            url,
            headers={"User-Agent": "AlpineVista/0.1 (personal geographic atlas)"},
            timeout=45,
        )
        r.raise_for_status()
        dest.write_bytes(r.content)
    return dest


def tilexy(lon, lat):
    return (lon + 180) / 360 * 4096, (1 - asinh(tan(radians(lat))) / pi) / 2 * 4096


def dem(lon, lat, width):
    x, y = tilexy(lon, lat)
    span = width / (40075016.68557849 * cos(radians(lat)) / 4096)
    radius = span / 2
    loX, hiX = floor(x - radius - 0.04), ceil(x + radius + 0.04)
    loY, hiY = floor(y - radius - 0.04), ceil(y + radius + 0.04)
    z = np.empty((256 * (hiY - loY), 256 * (hiX - loX)), np.float32)
    for i in range(loX, hiX):
        for j in range(loY, hiY):
            p = source(
                f"t_{i}_{j}.png",
                f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/{i}/{j}.png",
            )
            b, g, r = np.moveaxis(
                cv2.imread(str(p), cv2.IMREAD_COLOR).astype(np.float32), 2, 0
            )
            u, v = (i - loX) * 256, (j - loY) * 256
            z[v : v + 256, u : u + 256] = r * 256 + g + b / 256 - 32768
    c = np.linspace(-0.5, 0.5, 1560, dtype=np.float32) * span
    xx, yy = np.meshgrid((c + x - loX) * 256 - 0.5, (c + y - loY) * 256 - 0.5)
    h = map_coordinates(z, [yy, xx], order=3, mode="nearest")
    return h, lambda lng, lt: [
        round(0.5 + (tilexy(lng, lt)[0] - x) / span, 5),
        round(0.5 + (tilexy(lng, lt)[1] - y) / span, 5),
    ]


def relief(name, h, width):
    res = width / len(h)
    gy, gx = np.gradient(h / res)
    light = (0.58 * gx + 0.7 * gy + 0.47) / np.sqrt(1 + gx * gx + gy * gy)
    smooth = gaussian_filter(h, 45)
    curvature = (h - smooth) / max(2.0, res * 2)
    colors = np.array(
        [
            [28, 56, 56],
            [60, 95, 86],
            [106, 135, 113],
            [174, 162, 122],
            [184, 171, 149],
            [210, 210, 204],
            [244, 248, 246],
        ]
    )
    levels = {
        "kongque": [2660, 3230, 3640, 3900, 4170, 4500, 4750],
        "meili": [2000, 2600, 3450, 4000, 4550, 5050, 5850],
        "kailash": [4090, 4450, 4760, 4900, 5150, 5520, 5900],
    }[name]
    color = np.stack([np.interp(h, levels, c) for c in colors.T], axis=-1)
    shadow = np.clip(0.62 + 0.67 * light + 0.07 * np.tanh(curvature), 0.12, 1.23)
    color = color * shadow[..., None] + (1 - shadow[..., None]) * np.array([11, 32, 42])
    # 用坡度归一化线宽，避免陡坡处等高线挤在一起。
    step = 50 if name == "kongque" else 100
    level = np.abs((h + step * 0.5) % step - step * 0.5)
    contour = np.clip(1 - level / (np.hypot(gx, gy) * res + 0.15), 0, 1)
    color *= 1 - 0.21 * contour[..., None]
    cv2.imwrite(
        str(assets / f"{name}-relief.webp"),
        np.clip(color, 0, 255).astype("uint8")[:, :, ::-1],
        [cv2.IMWRITE_WEBP_QUALITY, 88],
    )


def make(name, lon, lat, width, points, bbox):
    h, xy = dem(lon, lat, width)
    relief(name, h, width)
    osm = source(
        ("pass" if name == "kongque" else name) + ".osm",
        "https://api.openstreetmap.org/api/0.6/map?bbox=" + bbox,
    )
    tree = et.parse(osm).getroot()
    coords = {
        int(n.get("id")): [float(n.get("lon")), float(n.get("lat"))]
        for n in tree.findall("node")
    }
    ways = {int(w.get("id")): w for w in tree.findall("way")}
    nodes = []
    for label, num in points:
        lng, lt = coords[num]
        u, v = xy(lng, lt)
        nodes.append(dict(label=label, osm=num, lon=lng, lat=lt, x=u, y=v))
    route = {}
    if name == "kongque":
        route = {"old": [1306070825, 1528490638, 1528490639], "tunnel": [1108089966]}
    elif name == "kailash":
        route = {
            "outer": [
                int(e.get("ref"))
                for e in tree.find('relation[@id="1661963"]').findall("member")
                if e.get("type") == "way"
            ]
        }
    lines = []
    for typ, ids in route.items():
        for num in ids:
            points = [xy(*coords[int(n.get("ref"))]) for n in ways[num].findall("nd")]
            lines.append(dict(type=typ, osm=num, points=points))
    print(
        name,
        round(h.min()),
        round(h.max()),
        [(p["label"], p["x"], p["y"]) for p in nodes],
        len(lines),
    )
    return dict(width=width, nodes=nodes, lines=lines)


if __name__ == "__main__":
    data = {k: make(k, *v) for k, v in places.items()}
    (assets / "positions.json").write_text(
        json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )
