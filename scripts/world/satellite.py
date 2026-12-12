"""按所需的矩形分块读取公开 Sentinel-2 L2A TCI，离线构建时使用。"""

from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
from math import ceil, floor

import numpy as np
import tifffile
from pyproj import Transformer
from sources import cache, session

# 2025-09-23 的滇西北秋景与 2025-11-26 的西藏少云底图。
SCENES = {
    "yunnan": "S2B_47RMM_20250923_0_L2A",
    "ngari": "S2B_44RNV_20251126_0_L2A",
}
CENTRES = {
    "meili": (98.779, 28.44, 27000, "yunnan"),
    "kongque": (98.755, 28.0888, 10000, "yunnan"),
    "kailash": (81.318, 31.044, 24000, "ngari"),
}
RATIO = 2.2


class Header(BytesIO):
    def __init__(self, data, size):
        super().__init__(data)
        self.size = size

    def seek(self, offset, whence=0):
        if whence == 2:
            return super().seek(self.size + offset)
        return super().seek(offset, whence)


def url_of(scene):
    tile = scene.split("_")[1]
    date = scene.split("_")[2]
    return f"https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/{tile[:2]}/{tile[2]}/{tile[3:]}/{date[:4]}/{int(date[4:6])}/{scene}/TCI.tif"


def get_header(scene):
    path = cache / (scene + ".header")
    if not path.exists():
        r = session().get(url_of(scene), headers={"Range": "bytes=0-65535"}, timeout=40)
        r.raise_for_status()
        if r.status_code != 206:
            raise RuntimeError("需支持 HTTP Range")
        path.write_bytes(r.content)
        path.with_suffix(".size").write_text(r.headers["Content-Range"].split("/")[-1])
    return tifffile.TiffFile(
        Header(path.read_bytes(), int(path.with_suffix(".size").read_text()))
    )


def window(scene, lon, lat, span, level):
    f = get_header(scene)
    base = f.pages[0]
    p = f.pages[level]
    field = p.tilewidth
    factor = base.imagewidth / p.imagewidth
    step = factor * base.tags[33550].value[0]
    _, _, _, x0, y0, _ = base.tags[33922].value
    epsg = 32600 + int(scene.split("_")[1][:2])
    cx, cy = Transformer.from_crs(4326, epsg, always_xy=True).transform(lon, lat)
    ncols = ceil(p.imagewidth / field)
    nrows = ceil(p.imagelength / field)
    u = (cx - x0) / step
    v = (y0 - cy) / step
    r = span * 0.518 / step
    min_x = max(0, floor((u - r) / field))
    max_x = min(ncols, ceil((u + r) / field))
    min_y = max(0, floor((v - r) / field))
    max_y = min(nrows, ceil((v + r) / field))
    tasks = {}
    for y in range(min_y, max_y):
        for x in range(min_x, max_x):
            idx = y * ncols + x
            path = cache / f"{scene}-l{level}_{idx}.block"
            tasks[path] = (
                scene,
                p.dataoffsets[idx],
                p.databytecounts[idx],
                idx,
                (x - min_x) * field,
                (y - min_y) * field,
            )
    meta = {
        "x0": x0 + min_x * field * step,
        "y0": y0 - min_y * field * step,
        "step": step,
        "epsg": epsg,
        "columns": (max_x - min_x) * field,
        "rows": (max_y - min_y) * field,
    }
    return p, meta, tasks


def grab(info):
    path, (scene, start, length, *_) = info
    if path.exists() and path.stat().st_size == length:
        return
    for tries in range(3):
        try:
            r = session().get(
                url_of(scene),
                headers={"Range": f"bytes={start}-{start + length - 1}"},
                timeout=95,
            )
            r.raise_for_status()
            assert len(r.content) == length
            path.write_bytes(r.content)
            return
        except Exception:
            if tries == 2:
                raise


def make(scene, lon, lat, span, level):
    p, meta, tasks = window(scene, lon, lat, span, level)
    out = np.zeros((meta["rows"], meta["columns"], 3), np.uint8)
    for path, (_, _, length, idx, x, y) in tasks.items():
        raw = path.read_bytes()
        assert len(raw) == length
        data = p.decode(raw, idx)[0][0]
        out[y : y + data.shape[0], x : x + data.shape[1]] = data
    return meta, out


def fetch(scenes=SCENES):
    tasks = {}
    for lon, lat, core, group in CENTRES.values():
        if group not in scenes:
            continue
        for i in [0, 2]:
            _, _, required = window(
                scenes[group], lon, lat, core * (RATIO if i else 1), i
            )
            tasks.update(required)
    print(
        "TCI",
        len(tasks),
        sum(t[2] for t in tasks.values()) // 1000000,
        "MB",
        flush=True,
    )
    with ThreadPoolExecutor(6) as pool:
        jobs = [pool.submit(grab, it) for it in tasks.items()]
        for i, f in enumerate(as_completed(jobs)):
            f.result()
            if i % 6 == 0:
                print("TCI", i + 1, "/", len(tasks), flush=True)


if __name__ == "__main__":
    fetch()
