"""外围山体和远处航片，仅用于三维展示。"""

import hashlib
import io
import json
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from fetch import session
from scipy.ndimage import map_coordinates

cache = Path(".cache/ring")
cache.mkdir(exist_ok=True)
source = cache.parent / "outer.json"
Path("public/geo").mkdir(exist_ok=True, parents=True)
if not source.exists():
    url = "https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissaltiregio/items?bbox=7.47,46.33,7.95,46.67&limit=100"
    r = session().get(url, timeout=30)
    r.raise_for_status()
    source.write_bytes(r.content)
features = json.loads(source.read_text())["features"]
origin = (2621000, 1149000)
size = 12800
# 将 25.6 km 的外围数据重采样为 1025 方格。中心的高密度网格在运行时接入。
step = 2 * size / 1024
terrain = np.zeros((1025, 1025), np.float32)
tiles = []
for feature in features:
    if "_" not in feature["id"]:
        continue
    x, y = [int(n) * 1000 for n in feature["id"].split("_")[-1].split("-")]
    if 2605000 <= x <= 2625000 and 1134000 <= y <= 1154000:
        tiles.append((x, y, next(iter(feature["assets"].values()))))


def height(args):
    x, y, asset = args
    f = cache / (str(x) + "-" + str(y) + ".zip")
    if not f.exists():
        r = session().get(asset["href"], timeout=55)
        r.raise_for_status()
        assert (
            hashlib.sha256(r.content).hexdigest()
            == asset["checksum:multihash"][4:].lower()
        )
        f.write_bytes(r.content)
    with zipfile.ZipFile(f) as z:
        raw = z.read(z.namelist()[0])
    print(f.name, flush=True)
    dat = np.loadtxt(io.BytesIO(raw), skiprows=1)
    side = int(len(dat) ** 0.5)
    local = np.zeros((side, side), np.float32)
    local[
        ((dat[:, 1].max() - dat[:, 1]) * side / 10000).round().astype(int),
        ((dat[:, 0] - dat[:, 0].min()) * side / 10000).round().astype(int),
    ] = dat[:, 2]
    cols = np.arange(1025) * step + origin[0] - size
    rows = origin[1] + size - np.arange(1025) * step
    xidx = np.flatnonzero((cols >= x) & (cols < x + 10000))
    yidx = np.flatnonzero((rows >= y) & (rows < y + 10000))
    rx, ry = np.meshgrid(
        (cols[xidx] - dat[:, 0].min()) * side / 10000,
        (dat[:, 1].max() - rows[yidx]) * side / 10000,
    )
    terrain[np.ix_(yidx, xidx)] = map_coordinates(
        local, [ry, rx], order=1, mode="nearest"
    )


with ThreadPoolExecutor(3) as pool:
    list(pool.map(height, tiles))
assert terrain.min() > 400, terrain.min()
np.rint(terrain * 10).astype("<u2").tofile("public/geo/range.bin")
# 2056 瓦片集第 19 层，20 m / 像素。完整覆盖需 6 x 6 瓦片。
u0 = (origin[0] - size - 2420000) // 20
v0 = (1350000 - origin[1] - size) // 20
u = u0 // 256
v = v0 // 256
rgb = np.zeros((6 * 256, 6 * 256, 3), np.uint8)


def photo(coord):
    i, j = coord
    url = f"https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/2056/19/{v + j}/{u + i}.jpeg"
    f = cache / f"{v + j}-{u + i}.jpg"
    if not f.exists():
        r = session().get(url, timeout=33)
        r.raise_for_status()
        f.write_bytes(r.content)
    rgb[j * 256 : j * 256 + 256, i * 256 : i * 256 + 256] = cv2.imread(str(f))


with ThreadPoolExecutor(3) as pool:
    list(pool.map(photo, [(i, j) for i in range(6) for j in range(6)]))
i, j = v0 % 256, u0 % 256
cv2.imwrite(
    "public/geo/range.webp",
    rgb[i : i + 1280, j : j + 1280],
    [cv2.IMWRITE_WEBP_QUALITY, 85],
)
