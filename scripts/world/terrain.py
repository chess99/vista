"""把公开栅格重投影到各目的地的局部米制坐标。"""

from pathlib import Path

import cv2
import numpy as np
import rasterio
from pyproj import CRS, Transformer
from rasterio.transform import from_origin
from rasterio.warp import Resampling, reproject
from satellite import CENTRES, RATIO, SCENES, make
from scipy.ndimage import map_coordinates
from sources import cache, session

ROOT = Path("public/packs")
OSM = {
    "meili": ("meili", "98.624,28.346,98.884,28.544"),
    "kongque": ("pass", "98.662,28.010,98.864,28.13"),
    "kailash": ("kailash", "81.218,30.961,81.407,31.171"),
}


class Site:
    def __init__(self, key):
        self.id = key
        lon, lat, span, group = CENTRES[key]
        self.span = span
        self.group = group
        self.outer = round(span * RATIO)
        self.side = 513 if key == "kongque" else 1025
        self.out = ROOT / key
        self.out.mkdir(exist_ok=True, parents=True)
        self.crs = CRS.from_proj4(
            f"+proj=aeqd +lat_0={lat} +lon_0={lon} +datum=WGS84 +units=m +no_defs"
        )
        self.center = [lon, lat]
        self.local = Transformer.from_crs(4326, self.crs, always_xy=True)
        self.geo = Transformer.from_crs(self.crs, 4326, always_xy=True)
        self.height = self.load_dem()

    def load_dem(self):
        file = cache / f"{self.id}-dem.npy"
        if file.exists():
            return np.load(file)
        n = 2049
        step = self.outer / (n - 1)
        transform = from_origin(
            -self.outer / 2 - step / 2, self.outer / 2 + step / 2, step, step
        )
        dest = np.zeros((n, n), np.float32)
        accepted = {
            "meili": ["28-98.tif", "28-99.tif"],
            "kongque": ["28-98.tif", "27-98.tif"],
            "kailash": ["30-81.tif", "31-81.tif"],
        }
        for name in accepted[self.id]:
            with rasterio.open(cache / name) as src:
                reproject(
                    source=rasterio.band(src, 1),
                    destination=dest,
                    src_nodata=-9999,
                    dst_crs=self.crs,
                    dst_transform=transform,
                    init_dest_nodata=False,
                    resampling=Resampling.cubic,
                )
        assert dest.min() > 500, (self.id, dest.min(), dest.max())
        np.save(file, dest)
        return dest

    def at(self, x, z):
        f = (self.height.shape[0] - 1) / self.outer
        return map_coordinates(
            self.height,
            [np.asarray(z) * f + 1024, np.asarray(x) * f + 1024],
            order=1,
            mode="nearest",
        )

    def products(self):
        for far in [False, True]:
            span = self.outer if far else self.span
            axis = np.linspace(-span / 2, span / 2, self.side)
            x, z = np.meshgrid(axis, axis)
            elev = self.at(x, z)
            # 按 0.1 m 量化，以 1,500 m 为基准，保存 6553.5 m 以上的雪峰。
            assert elev.min() > 1500 and elev.max() < 8053
            np.round((elev - 1500) * 10).astype("<u2").tofile(
                self.out / ("range.bin" if far else "dem.bin")
            )
            level = 2 if far else 0
            meta, raw = make(SCENES[self.group], *self.center, span, level)
            size = 1220 if far else (1536 if self.id == "kongque" else 2688)
            step = span / size
            target = np.zeros((3, size, size), np.uint8)
            reproject(
                source=np.ascontiguousarray(np.moveaxis(raw, 2, 0)),
                destination=target,
                src_transform=from_origin(
                    meta["x0"], meta["y0"], meta["step"], meta["step"]
                ),
                src_crs=f"EPSG:{meta['epsg']}",
                dst_crs=self.crs,
                dst_transform=from_origin(-span / 2, span / 2, step, step),
                resampling=Resampling.bilinear,
            )
            rgb = np.moveaxis(target, 0, 2)
            print(
                self.id,
                span,
                int(elev.min()),
                int(elev.max()),
                "无数据比例",
                np.mean(np.sum(target, axis=0) == 0),
                flush=True,
            )
            cv2.imwrite(
                str(self.out / ("range.webp" if far else "aerial.webp")),
                rgb[:, :, ::-1],
                [cv2.IMWRITE_WEBP_QUALITY, 87 if not far else 78],
            )
            if not far:
                cv2.imwrite(
                    str(cache / (self.id + "-preview.jpg")),
                    cv2.resize(rgb, (780, 780), interpolation=cv2.INTER_AREA)[
                        :, :, ::-1
                    ],
                )
                # 预览地形采用同一局部投影，避免与三维层和 OSM 轨迹产生偏移。
                xx, zz = np.meshgrid(
                    np.linspace(-span / 2, span / 2, 1440),
                    np.linspace(-span / 2, span / 2, 1440),
                )
                h = self.at(xx, zz)
                gy, gx = np.gradient(h / (span / 1440))
                light = (0.52 + 0.65 * gx + 0.76 * gy) / np.sqrt(1 + gx * gx + gy * gy)
                table = np.array(
                    [
                        [36, 64, 62],
                        [69, 102, 85],
                        [116, 136, 100],
                        [178, 166, 122],
                        [183, 177, 157],
                        [222, 227, 229],
                        [245, 248, 244],
                    ]
                )
                levels = {
                    "meili": [1750, 2250, 3300, 3900, 4460, 5100, 6050],
                    "kongque": [2590, 3100, 3560, 3950, 4170, 4520, 4870],
                    "kailash": [4160, 4440, 4670, 4900, 5150, 5560, 6100],
                }[self.id]
                color = np.stack(
                    [np.interp(h, levels, col) for col in table.T], axis=-1
                )
                shade = np.clip(0.57 + 0.66 * light, 0.12, 1.28)[..., None]
                color = color * shade + (1 - shade) * np.array([17, 35, 45])
                interval = 50 if self.id == "kongque" else 100
                lines = np.abs((h + 0.5 * interval) % interval - 0.5 * interval)
                color *= (
                    1
                    - 0.19
                    * np.clip(
                        1 - lines / (np.hypot(gx, gy) * (span / 1440) + 0.15), 0, 1
                    )[..., None]
                )
                cv2.imwrite(
                    str(self.out / "relief.webp"),
                    np.clip(color, 0, 255).astype("uint8")[:, :, ::-1],
                    [cv2.IMWRITE_WEBP_QUALITY, 85],
                )

    def osm_file(self):
        file, bbox = OSM[self.id]
        dest = cache / (self.id + ".osm")
        if not dest.exists():
            existing = Path(".cache/atlas") / (file + ".osm")
            if existing.exists():
                dest.write_bytes(existing.read_bytes())
            else:
                r = session().get(
                    "https://api.openstreetmap.org/api/0.6/map",
                    params={"bbox": bbox},
                    timeout=60,
                )
                r.raise_for_status()
                dest.write_bytes(r.content)
        return dest


if __name__ == "__main__":
    import sys

    for key in sys.argv[1:] or CENTRES:
        Site(key).products()
