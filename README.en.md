# Vista · Virtual travel

[简体中文](README.md) · English · [Explore the atlas](https://vista.cearl.cc/?atlas) · [Contribute](CONTRIBUTING.md) · [Asset licenses](ASSETS.md)

Walk along the shore of Fuxian Lake at dusk, look for the first sunlight on Kawagebo, or plan a sequence of photo stops across several destinations. Vista is free to use, runs in your browser and requires no account or map API key. You can also host your own copy.

![Vista destination atlas with Yuxi selected](docs/正式版地图集.jpg)

## Pick a place

The interface currently uses Simplified Chinese. These links take you straight to the views.

| Destination | What to try |
| --- | --- |
| [Meili Snow Mountains](https://vista.cearl.cc/?place=meili) | Compare viewpoints near Feilai Temple and Yubeng. Preview sunrise with a telephoto framing. |
| [Yuxi, Yunnan](https://vista.cearl.cc/?place=yuxi) | Explore 33 locations, 157 viewpoints and eight themed tours. Walk, fly and take photographs across three lighting presets. |
| [Kongque Pass](https://vista.cearl.cc/?place=kongque) | Compare the old road and the tunnel along the Degong road in Yunnan. |
| [Mount Kailash](https://vista.cearl.cc/?place=kailash) | Explore recorded sections of the outer kora. Gaps in the route are shown explicitly. |
| [Oeschinensee](https://vista.cearl.cc/?place=lake) | Follow hiking trails, compare six photo viewpoints and plan an overnight stay. |

![Regional terrain near Fuxian Lake](docs/玉溪区域地形.jpg)

Start at the [pier at dusk](https://vista.cearl.cc/yuxi/?light=dusk#fuxian/2) or the [lantern plaza at night](https://vista.cearl.cc/yuxi/#qinghua/6). Drag to look around, use WASD or tap the ground to move. Press **F** for a bird's-eye view, **G** for a guided walk, **M** for the local map, **P** to take a photo and **J** for your journal. The mountain icon returns to the regional terrain.

![The lantern plaza at Qinghua Street](docs/青花街彩灯广场.jpg)

Photography destinations support simulated weather, seasons, time of day and camera framing. The Yuxi scenes use stylized, locally scaled geometry. Distances, lighting and route order are illustrative. Check current access, weather and permits with local authorities before traveling. Do not use Vista for navigation.

## Run locally

Use Node.js 24 and npm from the repository root. The project includes the prepared terrain, photographs, models and textures. Python and Blender are only needed for selected asset workflows.

```sh
git clone https://github.com/chess99/vista.git
cd vista
npm ci
npm run dev
```

Open [the local atlas](http://127.0.0.1:4735/?atlas). The walking experience is mounted at [the same origin](http://127.0.0.1:4735/yuxi/). The two entry points share a journal, favorites, photos and itineraries. These records live in the current browser and origin. Export anything you want to keep before clearing site data.

| Command | Result |
| --- | --- |
| `npm test` | Tests for scene data, solar calculations, itineraries, links and asset credits. |
| `npm run build` | Static site in `dist/` with the Yuxi entry in `dist/yuxi/`. Photography HTML editions in `release/`. |
| `npm run preview` | Local production preview at [port 4736](http://127.0.0.1:4736/). |
| `npm run offline:yuxi` | Standalone walking edition in `apps/yuxi/outputs/漫游玉溪.html`. |
| `npm run pack:assets` | Per-destination data archives and checksums in `release/assets/`. |
| `npx playwright install chromium` then `npm run verify` | Full checks, production build and browser tests. Port 4768 must be available. |

Serve the contents of `dist/` over HTTPS. Preserve the trailing slash on `/yuxi/` and serve that directory's own index. Use **离线地图** in the atlas to store destinations for offline browsing. The site can fall back to flat terrain and a gallery without WebGL 2.

## Contribute

Start with a [place proposal or bug report](https://github.com/chess99/vista/issues/new/choose). A verifiable local correction is as welcome as a new scene. See the [contribution guide](CONTRIBUTING.md) and [destination checklist](docs/添加目的地.md). Do not submit private itineraries, location histories or media you cannot redistribute.

## Licensing

Original software and technical documentation are available under the [MIT License](LICENSE). Designated original artwork and models use [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt). Photos, geodata, typefaces, textures and other third-party works keep their own terms. See the [asset index and branding policy](ASSETS.md) before redistributing content. Commercial reuse is allowed where the respective licenses permit it.
