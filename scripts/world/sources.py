"""下载公开 Copernicus GLO-30 高程与 Sentinel-2 L2A 云优化影像。"""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

cache = Path(".cache/world")
cache.mkdir(exist_ok=True, parents=True)


def session():
    s = requests.Session()
    s.headers.update({"User-Agent": "AlpineVista/0.2 (terrain research)"})
    s.mount(
        "https://",
        HTTPAdapter(
            max_retries=Retry(
                total=3, backoff_factor=2, status_forcelist=[429, 500, 502, 503, 504]
            )
        ),
    )
    return s


def download(item):
    name, url = item
    dest = cache / name
    if dest.exists():
        return dest
    res = session().get(url, timeout=140)
    res.raise_for_status()
    if "Content-Length" in res.headers and "Content-Encoding" not in res.headers:
        assert int(res.headers["Content-Length"]) == len(res.content)
    dest.write_bytes(res.content)
    print("完成", name, dest.stat().st_size, flush=True)
    return dest


def elevations():
    for lat, lon in [(28, 98), (28, 99), (27, 98), (31, 81), (30, 81)]:
        k = f"Copernicus_DSM_COG_10_N{lat:02}_00_E{lon:03}_00_DEM"
        yield (
            f"{lat}-{lon}.tif",
            f"https://copernicus-dem-30m.s3.amazonaws.com/{k}/{k}.tif",
        )


if __name__ == "__main__":
    with ThreadPoolExecutor(3) as workers:
        list(workers.map(download, elevations()))
