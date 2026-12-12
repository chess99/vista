"""按公开地标和连通关系提取展示用路线，保留每条路线的真实端点。"""

from __future__ import annotations

import json
import math
import sys
import xml.etree.ElementTree as et

import numpy as np
from scipy.ndimage import gaussian_filter1d
from terrain import CENTRES, RATIO, Site

# 机位是取景参考点。沿线观景的 GPS 未经实地校核，禁止作为导航点。
SPOTS = {
    "meili": dict(
        feilai=3154070663,
        tele=3154070663,
        panoramic=3154070663,
        yubeng=1693407199,
        iceLake=2853047423,
        mingyong=(98.749, 28.465),
    ),
    "kongque": dict(passView=5991913638, tarn=13334608167),
    "kailash": dict(
        northFace=9595118793,
        plain=(81.2818, 30.9767),
        westWall=(81.27725, 31.0448),
        mani=(81.26978, 31.03075),
        dolma=1360166949,
        eastValley=(81.379553, 31.058228),
    ),
}
POIS = {
    "meili": dict(
        kawa=3213727594,
        upperVillage=1693407199,
        lowerVillage=1693407321,
        feilaiStay=4420648074,
        waterfallEnd=9735109220,
        mingyongVillage=564620587,
        meadow=9735109391,
    ),
    "kongque": dict(
        saddle=5991913638,
        peacock=11128845354,
        pondLookout=13334608167,
        tunnelWest=3813435636,
        tunnelEast=10139040456,
    ),
    "kailash": dict(
        kangrinpoche=250954728,
        darchen=3017753890,
        dirapuk=1360226221,
        guestHouse=6047453101,
        passDolma=1360166949,
        zutrulpuk=1360217888,
        flagSquare=12818964219,
    ),
}
WEST = [
    -121527810,
    1498714327,
    121518424,
    121528386,
    279940751,
    279940750,
    1042346260,
    516365109,
]
NORTH = [1556709051, 1042346261, 217926640]
EAST = [
    372421098,
    243691692,
    516642232,
    372421096,
    372421097,
    217926648,
    519539553,
    519539552,
    217926629,
]
ROUTES = {
    "meili": {"binghu": 19700005, "shenpu": 19700031},
    "kongque": {
        "oldRoad": [1306070825, 1528490638, 1528490639],
        "tunnel": [1108089966],
    },
    "kailash": {
        "kora": WEST + NORTH + EAST,
        "western": WEST,
        "northern": NORTH,
        "eastern": EAST,
    },
}


def process(id):
    site = Site(id)
    root = et.parse(site.osm_file()).getroot()
    coords = {
        int(n.get("id")): (float(n.get("lon")), float(n.get("lat")))
        for n in root.findall("node")
    }
    ways = {
        int(w.get("id")): [int(n.get("ref")) for n in w.findall("nd")]
        for w in root.findall("way")
    }

    def relation(r):
        return [
            int(m.get("ref"))
            for m in root.find(f'relation[@id="{r}"]').findall("member")
            if m.get("type") == "way"
        ]

    if id == "kailash":
        assert set(abs(w) for w in WEST + NORTH + EAST) == set(relation(1661963))

    def sample(x, z):
        return float(site.at([x], [z])[0])

    def horizon(x, z, alt):
        az = np.radians(np.arange(360))[:, None]
        d = np.geomspace(35, site.outer * 0.95, 720)[None, :]
        xx = x + np.sin(az) * d
        zz = z - np.cos(az) * d
        rise = site.at(xx, zz) - alt - d * d / (2 * 6371008)
        outside = (np.abs(xx) > site.outer / 2) | (np.abs(zz) > site.outer / 2)
        rise[outside] = -1e6
        return (
            np.degrees(np.arctan((rise / d).max(axis=1))).clip(min=0).round(2).tolist()
        )

    def point(value, sky=False):
        lon, lat = coords[value] if isinstance(value, int) else value
        x, south = site.local.transform(lon, lat)
        x, z = round(x, 1), round(-south, 1)
        alt = round(sample(x, z))
        if value == 3213727594:
            alt = 6740
        if value == 250954728:
            alt = 6638
        p = dict(x=x, z=z, alt=alt, lat=round(lat, 6), lon=round(lon, 6))
        if isinstance(value, int):
            p["osm"] = value
        if sky:
            p["horizon"] = horizon(x, z, alt + 1.65)
        return p

    spots = {k: point(v, True) for k, v in SPOTS[id].items()}
    pois = {k: point(v, k in ("kawa", "kangrinpoche")) for k, v in POIS[id].items()}
    # 从实际观景方向取东坡不同高程的遮挡曲线，供晨光分层估算。
    if id == "meili":
        k = pois["kawa"]
        end = spots["feilai"]
        dist = math.hypot(end["x"] - k["x"], end["z"] - k["z"])
        samples = np.arange(140, 6000, 35)
        xs = k["x"] + (end["x"] - k["x"]) * samples / dist
        zs = k["z"] + (end["z"] - k["z"]) * samples / dist
        elevations = site.at(xs, zs)
        bands = []
        for y in [6350, 5950, 5550, 5090, 4630, 4200]:
            idx = np.argmin(abs(elevations - y))
            lon, lat = site.geo.transform(xs[idx], -zs[idx])
            bands.append(point((lon, lat), True))
        k["bands"] = bands
    if id in ("meili", "kailash"):
        target = pois["kawa" if id == "meili" else "kangrinpoche"]
        for camera in spots.values():
            length = math.hypot(target["x"] - camera["x"], target["z"] - camera["z"])
            t = np.linspace(0, 1, 161)
            x = camera["x"] + t * (target["x"] - camera["x"])
            z = camera["z"] + t * (target["z"] - camera["z"])
            h = site.at(x, z) + t * (1 - t) * length**2 / (2 * 6371008)
            ray = camera["alt"] + 1.65 + t * (target["alt"] - camera["alt"] - 1.65)
            # 首尾各跳过一个网格，避免贴近端点的采样噪声。
            camera["sight"] = {
                "elevations": np.rint(h).astype(int).tolist(),
                "obstruction": round(float(max(h[2:-2] - ray[2:-2]))),
            }

    def route(key, spec):
        wayids = relation(spec) if isinstance(spec, int) else spec
        parts = []
        for num in wayids:
            pts = ways[abs(num)]
            if num < 0:
                pts = pts[::-1]
            if not parts:
                parts.append(pts[:])
                continue
            if parts[-1][-1] == pts[-1]:
                pts = pts[::-1]
            if parts[-1][-1] == pts[0]:
                parts[-1].extend(pts[1:])
            else:
                parts.append(pts[:])
        points = []
        gaps = []
        accum = up = down = 0.0
        for part in parts:
            lon, lat = np.asarray([coords[n] for n in part]).T
            x, y = site.local.transform(lon, lat)
            z = -y
            ds = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]
            if points:
                gap = math.hypot(x[0] - points[-1][0], z[0] - points[-1][1])
                gaps.append(
                    {"index": len(points), "at": round(accum, 1), "span": round(gap)}
                )
            # 保留 OSM 原折点，并补充用于海拔与动画的中间采样。
            grid = np.r_[np.arange(0, ds[-1], 24.0), ds[-1]]
            ticks = np.unique(np.r_[ds, grid])
            xx, zz = np.interp(ticks, ds, x), np.interp(ticks, ds, z)
            hh = site.at(xx, zz)
            if key == "tunnel":
                # 地下标高未知。渲染位置为地表投影，剖面与海拔统计不展示。
                smooth = np.zeros_like(grid)
            else:
                smooth = gaussian_filter1d(
                    np.interp(grid, ticks, hh), sigma=2.3, mode="nearest"
                )
            dh = np.diff(smooth)
            up += dh[dh > 0].sum()
            down -= dh[dh < 0].sum()
            pts = np.stack([xx, zz, hh, ticks + accum], axis=-1).round(1)
            points.extend(pts.tolist())
            accum += ds[-1]
        a = np.array(points)
        stats = (
            [round(a[:, 2].min()), round(a[:, 2].max())] if key != "tunnel" else [0, 0]
        )
        print(id, key, int(accum), round(up), round(down), stats, gaps)
        return dict(
            length=round(accum),
            up=round(up),
            down=round(down),
            low=stats[0],
            high=stats[1],
            points=points,
            osmWays=[abs(v) for v in wayids],
            stops=[0, round(accum)],
            preview=True,
            gaps=gaps,
        )

    trails = {k: route(k, spec) for k, spec in ROUTES[id].items()}
    print(id, {k: (n["alt"], n["x"], n["z"]) for k, n in spots.items()})
    data = dict(
        id=id,
        version=1,
        spots=spots,
        pois=pois,
        trails=trails,
        grid=dict(
            span=site.span, ratio=RATIO, side=site.side, offset=1500, origin=site.center
        ),
    )
    (site.out / "region.json").write_text(
        json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    for id in sys.argv[1:] or CENTRES:
        process(id)
