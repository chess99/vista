"""生成沙盘高度网格、航空底图、等高线缩略图、视点地平线和实测路网采样。"""

import json

import cv2
from geo import OUT, gps, np, nx, parse, rasters, source
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates

OUT.mkdir(exist_ok=True, parents=True)
height, ortho = rasters()
root = source()
nodes, ways, foot = parse(root)


def altitude(x, z):
    return map_coordinates(
        height, [2499.5 + z / 2, 2499.5 + x / 2], order=1, mode="nearest"
    )


# 10 km 窗口内的遮挡角。剔除本点 5 m 内的误差，不包含树木和建筑。
def point(x, z, horizon=False):
    ground = float(altitude(np.array([x]), np.array([z]))[0])
    lat, lon = gps(x, z)
    item = dict(x=x, z=z, lat=lat, lon=lon, alt=round(ground))
    if horizon:
        az = np.radians(np.arange(360))[:, None]
        distance = np.geomspace(5, 11500, 820)[None, :]
        sx, sz = x + np.sin(az) * distance, z - np.cos(az) * distance
        field = altitude(sx, sz) - ground - 1.65
        field[(abs(sx) > 4999) | (abs(sz) > 4999)] = -1e6
        angle = np.degrees(np.arctan((field / distance).max(axis=1)))
        item["horizon"] = np.maximum(0, angle).round(1).tolist()
    return item


spots = {
    "ridge": (804, -1547),
    "lager": (149, -956),
    "shore": (211, -571),
    "heuberg": (1088, -1668),
    "ober": (1716, -1839),
    "reflection": (156, -503),
}
pois = {
    "station": (-1162, -1138),
    "lower": (-2259, -615),
    "rendezvous": (-2171, -591),
    "kisc": (-3395, 1166),
    "hotel": (134, -610),
    "hut": (1597, -1576),
    "waterfall": (1871, -98),
    "lake": (1111, -712),
    "dolden": (1756, 2604),
    "bluemlisalp": (4579, 339),
}
station, fork, lager, lodge, pier = (
    3007877458,
    33655546,
    33655562,
    926714756,
    13137608989,
)
heuberg, ober, unter, overlook = 10165930383, 3780175448, 190976693, 2663254805
# 单独构造 G 线历史预演图。关闭路段绝不用于可导出步道。
historical = foot.copy()
for way in [709683483, 532069715]:
    ns = ways[way][0]
    for a, b in zip(ns, ns[1:]):
        historical.add_edge(a, b, dist=np.linalg.norm(nodes[a] - nodes[b]), way=way)


def track(key, places, preview=False):
    G = historical if preview else foot
    ns = [places[0]]
    stops = [0]
    for a, b in zip(places, places[1:]):
        ns.extend(nx.shortest_path(G, a, b, weight="dist")[1:])
        stops.append(len(ns) - 1)
    used = list(dict.fromkeys(G.edges[p, q]["way"] for p, q in zip(ns, ns[1:])))
    if not preview:
        assert all(ways[w][1].get("foot") != "no" for w in used)
    x, z = np.stack([nodes[n] for n in ns]).T
    ds = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]
    # 保留每个折点，同时以 10 m 等距采样。爬升统计在等距序列上做平滑，避免锯齿。
    grid = np.r_[np.arange(0, ds[-1], 10), ds[-1]]
    h = altitude(np.interp(grid, ds, x), np.interp(grid, ds, z))
    smooth = gaussian_filter1d(h, 1.6, mode="nearest")
    dh = np.diff(smooth)
    ticks = np.unique(np.r_[grid, ds])
    xx, zz = np.interp(ticks, ds, x), np.interp(ticks, ds, z)
    hh = altitude(xx, zz)
    sampling = []
    for a, b, y, d in zip(xx, zz, hh, ticks):
        lat, lon = gps(a, b)
        sampling.append(
            [round(a, 1), round(b, 1), round(float(y), 1), round(d, 1), lat, lon]
        )
    up, down = round(float(dh[dh > 0].sum())), round(float(-dh[dh < 0].sum()))
    print(key, round(ds[-1]), up, down, used)
    return dict(
        length=round(ds[-1]),
        up=up,
        down=down,
        low=round(float(h.min())),
        high=round(float(h.max())),
        stops=np.round(ds[stops]).astype(int).tolist(),
        points=sampling,
        osmWays=used,
        preview=preview,
    )


trails = {
    "direct": track("C", [station, 30838905, lodge, pier]),
    "panorama": track(
        "D+C", [station, fork, lager, lodge, pier, lodge, 30838905, station]
    ),
    "summit": track(
        "G",
        [station, fork, heuberg, ober, unter, overlook, pier, lodge, 30838905, station],
        True,
    ),
}
data = dict(
    spots={k: point(*v, True) for k, v in spots.items()},
    pois={k: point(*v) for k, v in pois.items()},
    trails=trails,
)
# 湖面采用地图标注的常见水位，DEM 的水面值随测量期略有变化。
data["pois"]["lake"]["alt"] = 1578
data["pois"]["dolden"]["alt"] = 3638
data["pois"]["bluemlisalp"]["alt"] = 3661
(OUT.parent.parent / "src/data/region.json").write_text(
    json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8"
)
print({k: s["alt"] for k, s in data["spots"].items()})


def bake():
    axis = np.linspace(-5000, 5000, 1025)
    xx, zz = np.meshgrid(axis, axis)
    np.rint(altitude(xx, zz) * 10).astype("<u2").tofile(OUT / "dem.bin")
    # 航片纹理保持北向上，约 2.44 m / px
    color = cv2.resize(ortho, (4096, 4096), interpolation=cv2.INTER_AREA)
    cv2.imwrite(
        str(OUT / "aerial.webp"), color[:, :, ::-1], [cv2.IMWRITE_WEBP_QUALITY, 84]
    )
    # 浮窗底图覆盖 6400 x 4000 米。按高程、坡向晕渲，25 m 辅曲线、100 m 计曲线。
    h = cv2.resize(
        height[1100:3100, 500:3700], (1920, 1200), interpolation=cv2.INTER_AREA
    )
    dx, dz = np.gradient(gaussian_filter(h, 1.18))
    illum = (dx * 0.6 + dz * 0.6 + 1.9) / np.sqrt(dx * dx + dz * dz + 11.1)
    terrain = np.empty((*h.shape, 3), float)
    for ch, vals in enumerate(
        [[59, 100, 137, 185, 226], [97, 130, 151, 174, 222], [78, 97, 120, 154, 213]]
    ):
        terrain[:, :, ch] = np.interp(h, [920, 1500, 1900, 2450, 3400], vals)
    raster = cv2.resize(
        ortho[1100:3100, 500:3700], (1920, 1200), interpolation=cv2.INTER_AREA
    )
    lum = raster.mean(axis=-1)
    shade = 0.73 + 0.38 * illum + 0.18 * (lum / 120 - 0.8)
    lines = np.zeros_like(h)
    for spacing, opacity in [(25, 0.16), (100, 0.23)]:
        lines += (
            np.clip(
                1
                - np.abs((h + spacing / 2) % spacing - spacing / 2)
                / (0.5 + np.hypot(dx, dz)),
                0,
                1,
            )
            * opacity
        )
    result = terrain * (shade * (1 - lines))[..., None]
    lake = np.array(
        [
            [(nodes[n][0] + 4000) * 0.3, (nodes[n][1] + 2800) * 0.3]
            for n in ways[4806832][0]
        ],
        np.int32,
    )
    cv2.fillPoly(result, [lake], (47, 135, 154))
    cv2.polylines(result, [lake], True, (148, 209, 202), 1, cv2.LINE_AA)
    cv2.imwrite(
        str(OUT / "relief.webp"),
        np.clip(result, 0, 255).astype("uint8")[:, :, ::-1],
        [cv2.IMWRITE_WEBP_QUALITY, 88],
    )


if __name__ == "__main__":
    bake()
