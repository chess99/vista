import concurrent.futures
import hashlib
import json
from pathlib import Path

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

base = Path(".cache/swiss")
base.mkdir(exist_ok=True, parents=True)


def session():
    s = requests.Session()
    s.headers.update(
        {"User-Agent": "AlpineVista/0.1 (offline Swiss Alps travel simulator)"}
    )
    s.mount(
        "https://",
        HTTPAdapter(
            max_retries=Retry(
                total=3, backoff_factor=2, status_forcelist=[429, 500, 502, 503, 504]
            )
        ),
    )
    return s


def plan(kind):
    key = "ch.swisstopo." + kind
    f = base / (kind + ".json")
    if not f.exists():
        url = f"https://data.geo.admin.ch/api/stac/v0.9/collections/{key}/items"
        p = {"bbox": "7.642,46.441,7.788,46.541", "limit": "100"}
        s = session()
        fs = []
        for pg in range(24):
            r = s.get(url, params=p, timeout=45)
            r.raise_for_status()
            page = r.json()
            fs.extend(page["features"])
            nxt = next((it for it in page["links"] if it["rel"] == "next"), None)
            if not nxt:
                break
            p = {}
            url = nxt["href"]
        f.write_text(json.dumps(fs))
    tiles = {}
    for item in json.loads(f.read_text()):
        date, coords = item["id"].split("_")[-2:]
        x, y = map(int, coords.split("-"))
        if 2616 <= x < 2626 and 1144 <= y < 1154:
            asset = next(
                a
                for name, a in item["assets"].items()
                if "_2_2056" in name and name.endswith(".tif")
            )
            if (x, y) not in tiles or date > tiles[x, y][0]:
                tiles[x, y] = (date, asset)
    print(kind, len(tiles), set(t[0] for t in tiles.values()), flush=True)
    missing = [
        (x, y)
        for x in range(2616, 2626)
        for y in range(1144, 1154)
        if (x, y) not in tiles
    ]
    if missing:
        raise RuntimeError(f"{kind} 缺少瓦片 {missing}")
    return [(kind, x, y, a) for (x, y), (dt, a) in tiles.items()]


def fetch(args):
    kind, x, y, a = args
    f = base / f"{kind}_{x}_{y}.tif"
    if f.exists():
        return
    r = session().get(a["href"], timeout=60)
    r.raise_for_status()
    if "checksum:multihash" in a:
        assert (
            hashlib.sha256(r.content).hexdigest() == a["checksum:multihash"][4:].lower()
        ), a["href"]
    f.write_bytes(r.content)


if __name__ == "__main__":
    queue = plan("swissalti3d") + plan("swissimage-dop10")
    queue.sort(key=lambda el: (el[1] - 2621) ** 2 + (el[2] - 1149) ** 2)
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        for n, e in enumerate(
            concurrent.futures.as_completed([pool.submit(fetch, i) for i in queue])
        ):
            e.result()
            if n % 20 == 0:
                print(n, "/", len(queue), flush=True)
