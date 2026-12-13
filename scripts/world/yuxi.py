"""制作玉溪区域地图，原始 COG 缓存在 .cache/world，网页只用本地产物。"""
import json
import gzip
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from rasterio.transform import from_bounds, from_origin
from rasterio.warp import Resampling, reproject
from scipy.ndimage import map_coordinates

from satellite import window, make, grab
from sources import cache

ROOT = Path("apps/yuxi")
OUTPUT = Path("public/regions/yuxi")
OUTPUT.mkdir(parents=True, exist_ok=True)
# 与漫游玉溪的纸地图对齐。Web Mercator 原始高程在像素中心采样。
BOUNDS = [101.298, 23.209, 103.193, 24.938]
LEVEL = 2
SCENES = [
    f"S2B_{grid}_202511{day}_0_L2A"
    for day, grids in [(29, "47QQF 47QQG 47RQH 47QRF 47QRG 47RRH"),
                       (26, "48QTL 48QTM 48RTN 48QUL 48QUM 48RUN")]
    for grid in grids.split()
]


def mosaic():
    side = 4096
    lon, lat = np.mean(np.asarray(BOUNDS).reshape((2, 2)), axis=0)
    span = 196000
    def blocks(scene):
        return window(scene, lon, lat, span, LEVEL)[2]
    with ThreadPoolExecutor(6) as pool:
        jobs = {}
        for batch in pool.map(blocks, SCENES):
            jobs.update(batch)
        print("TCI blocks", len(jobs), sum(j[2] for j in jobs.values()) / 1e6, "MB", flush=True)
        for n, _ in enumerate(pool.map(grab, jobs.items())):
            if n % 50 == 0:
                print(n, "/", len(jobs), flush=True)
    rgb = np.zeros((3, side, side), np.uint8)
    for scene in SCENES:
        meta, raw = make(scene, lon, lat, span, LEVEL)
        step = meta["step"]
        # 影像间有少量重叠，按离有效像素边缘的距离羽化。
        piece = np.zeros_like(rgb)
        reproject(
            source=np.ascontiguousarray(np.moveaxis(raw, 2, 0)),
            destination=piece,
            src_transform=from_origin(meta["x0"], meta["y0"], step, step),
            src_crs=f"EPSG:{meta['epsg']}",
            dst_crs="EPSG:4326",
            dst_transform=from_bounds(*BOUNDS, side, side),
            resampling=Resampling.bilinear,
        )
        mask = (np.max(piece, axis=0) > 1).astype(np.uint8)
        weight = np.clip(cv2.distanceTransform(mask, cv2.DIST_L2, 3) / 90, 0, 1)
        weight[np.max(rgb, axis=0) == 0] = 1
        rgb[:] = np.rint(rgb * (1 - weight) + piece * weight)
    missing = np.mean(np.sum(rgb, axis=0) == 0)
    print("missing", missing)
    assert missing < 0.00001
    image = np.moveaxis(rgb[::-1], 0, 2)
    cv2.imwrite(str(OUTPUT / "aerial.webp"), image, [cv2.IMWRITE_WEBP_QUALITY, 82])
    cv2.imwrite(str(cache / "yuxi-preview.jpg"), cv2.resize(image, (840, 840), interpolation=cv2.INTER_AREA))


def elevation():
    info = json.loads((ROOT / "src/world/geo.json").read_text())
    raw = np.zeros((info["height"], info["width"]), np.float32)
    for j in range(raw.shape[0] // 256):
        for i in range(raw.shape[1] // 256):
            tile = ROOT / "public/geo" / f"h{i}-{j}.bin"
            data = np.frombuffer(gzip.decompress(tile.read_bytes()), np.uint8).reshape(2, 256, 256)
            delta = (data[0] + data[1].astype(np.uint16) * 256).view(np.int16)
            raw[256*j:256*j+256, 256*i:256*i+256] = np.cumsum(delta, axis=1)
    side = 1025
    west, south, east, north = BOUNDS
    n = 2**info["zoom"]
    x = ((np.linspace(west, east, side)+180)/360*n - info["x"])*256 - .5
    lat = np.linspace(north, south, side)
    y = ((1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*n/2 - info["y"])*256 - .5
    cols, rows = np.meshgrid(x, y)
    h = np.round(map_coordinates(raw, [rows, cols], order=1)).astype("<i2")
    assert 0 < h.min() < 600 and 2900 < h.max() < 3700, (h.min(),h.max())
    print("elevation", h.min(), h.max())
    delta = np.diff(h, axis=1, prepend=h[:, 0:1]*0)
    payload = (delta & 255).astype("u1").tobytes() + (delta >> 8).astype("i1").tobytes()
    (OUTPUT / "elevation.bin").write_bytes(gzip.compress(payload, compresslevel=9, mtime=0))
    Path("src/data/yuxi-map.json").write_text(json.dumps(dict(bounds=BOUNDS, side=side, scenes=SCENES), indent=2) + "\n")


if __name__ == "__main__":
    elevation()
    mosaic()
