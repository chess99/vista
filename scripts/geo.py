"""厄希嫩湖地理处理共用函数。场景坐标单位为米，原点选在 LV95 (2621000,1149000)。"""

import xml.etree.ElementTree as et
from pathlib import Path

import networkx as nx
import numpy as np
import rasterio
import requests
from pyproj import Transformer

OUT = Path("public/geo")
CACHE = Path(".cache")
X0, Y0 = 2621000, 1149000
project = Transformer.from_crs(4326, 2056, always_xy=True)
reverse = Transformer.from_crs(2056, 4326, always_xy=True)


def rasters():
    if not (CACHE / "alti.npy").exists() or not (CACHE / "rgb.npy").exists():
        alti = np.zeros((5000, 5000), np.float32)
        rgb = np.zeros((5000, 5000, 3), np.uint8)
        for x in range(2616, 2626):
            for y in range(1144, 1154):
                i, j = (1153 - y) * 500, (x - 2616) * 500
                for kind, target in [("swissalti3d", alti), ("swissimage-dop10", rgb)]:
                    with rasterio.open(CACHE / f"swiss/{kind}_{x}_{y}.tif") as src:
                        assert src.crs.to_epsg() == 2056 and src.width == 500
                        target[i : i + 500, j : j + 500] = (
                            src.read(1)
                            if target.ndim == 2
                            else np.moveaxis(src.read(), 0, 2)
                        )
        assert alti.min() > 0
        np.save(CACHE / "alti.npy", alti)
        np.save(CACHE / "rgb.npy", rgb)
    return np.load(CACHE / "alti.npy", mmap_mode="r"), np.load(
        CACHE / "rgb.npy", mmap_mode="r"
    )


def gps(x, z):
    lon, lat = reverse.transform(X0 + x, Y0 - z)
    return round(lat, 6), round(lon, 6)


def source():
    f = CACHE / "region.osm"
    if not f.exists():
        res = requests.get(
            "https://api.openstreetmap.org/api/0.6/map?bbox=7.655,46.475,7.755,46.524",
            headers={
                "User-Agent": "AlpineVista/0.1 (offline Swiss Alps travel simulator)"
            },
            timeout=90,
        )
        res.raise_for_status()
        f.write_bytes(res.content)
    return et.parse(f).getroot()


def tags(e):
    return {a.get("k"): a.get("v") for a in e.findall("tag")}


def parse(root):
    pts = {}
    ways = {}
    graph = nx.Graph()
    for n in root.findall("node"):
        x, y = project.transform(float(n.get("lon")), float(n.get("lat")))
        pts[int(n.get("id"))] = np.array((x - X0, Y0 - y))
    for w in root.findall("way"):
        info = tags(w)
        wid = int(w.get("id"))
        nds = [int(n.get("ref")) for n in w.findall("nd")]
        ways[wid] = (nds, info)
        if (
            info.get("highway")
            not in (
                "path",
                "footway",
                "track",
                "service",
                "pedestrian",
                "steps",
                "unclassified",
                "living_street",
                "residential",
            )
            or info.get("foot") in ("no", "private")
            or (info.get("access") in ("private", "no") and info.get("foot") != "yes")
            or info.get("sac_scale", "").endswith("alpine_hiking")
        ):
            continue
        for a, b in zip(nds, nds[1:]):
            graph.add_edge(a, b, dist=np.linalg.norm(pts[a] - pts[b]), way=wid)
    return pts, ways, graph
