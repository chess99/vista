# Vista 素材与署名 · Asset licenses

[项目仓库](https://github.com/chess99/vista) · [MIT 软件许可](LICENSE) · [CC BY-SA 4.0 全文](LICENSES/CC-BY-SA-4.0.txt)

Vista 贡献者为自行编写的软件、着色器、建模脚本、测试及配套技术文档提供 MIT 许可。下表列出独立素材及嵌入内容的授权范围。第三方组件、照片、字体、地理数据保留各自许可。仓库可公开下载，代码和开放素材均可依相应许可商用。

Vista's original software, shaders, modeling tools, tests and technical documentation are MIT-licensed. Original art identified below is available under CC BY-SA 4.0 to the extent the contributors hold copyright. Third-party works retain their own terms. A screenshot, generated model or offline build can include content from several sources. Keep the relevant credits and licenses with it.

## 原创作品与标识

- 下表标为 `CC-BY-SA-4.0` 的原创模型、场景画面和美术素材，署名为 **Vista contributors**。建议署名格式为「作品名或地点 · Vista contributors · https://github.com/chess99/vista · CC BY-SA 4.0 · 改动说明」。再发布时保留来源、许可和改动说明，分享改编作品时使用相同或兼容的许可。
- 场景生成程序的源码按 MIT 提供。程序中可独立识别的造型、布局、插画等原创美术表达以及导出的美术作品按上述素材许可处理。第三方纹理、字体和地形仍按各自条款使用。
- 远境、Vista 的项目标识和两套 Logo 保留品牌权利。可在运行、镜像或展示本项目时随附原有标识，也可为说明来源而提及项目名。独立衍生产品请采用自己的品牌，避免暗示官方身份或背书。本声明不限制依法使用或开放许可已授予的权利。
- Names and logos do not grant endorsement or trademark rights. You may display the supplied marks when running, mirroring or illustrating Vista. Use distinct branding for independent products.

## 文件索引

下列路径相对于仓库根目录。花括号列出可选项，星号匹配同一目录下的文件名。照片的原图链接、作者及改动记录见对应资料页。网页和离线文件里的同源副本沿用这些许可。

| 路径 | 许可或来源条款 | 作品、权利人及处理方式 |
| --- | --- | --- |
| `public/mark.svg` | `Brand` | 远境 Vista 项目标识，含界面中的内联版本。 |
| `apps/yuxi/public/mark.svg` | `Brand` | 漫游玉溪项目标识，含界面中的内联版本。 |
| `apps/yuxi/public/models/*.glb.gz` | `CC-BY-SA-4.0` | Vista contributors，玉溪原创建模脚本导出的压缩 glTF 模型。 |
| `apps/yuxi/public/photos/*.webp` | `CC-BY-SA-4.0` | Vista contributors，玉溪各机位的三维渲染图。 |
| `public/regions/yuxi/times/*.webp` | `CC-BY-SA-4.0` | Vista contributors，晴昼、黄昏和星夜补充渲染图。 |
| `public/regions/yuxi/{ailao-day,fuxian-dusk,nanuo-dusk,qinghua-night}.webp` | `CC-BY-SA-4.0` | Vista contributors，玉溪精选景点画面。 |
| `public/covers/yuxi{,-sm}.webp` | `CC-BY-SA-4.0` | Vista contributors，抚仙湖三维渲染封面。 |
| `apps/yuxi/public/materials/*.webp` | `CC0-1.0` | [Poly Haven](https://polyhaven.com/license)，[原素材标识与转码脚本](apps/yuxi/scripts/materials.py)。 |
| `apps/yuxi/public/fonts/{brush,song}.woff2` | `OFL-1.1` | Ma Shan Zheng 与 ZCOOL XiaoWei 字体子集，见[随附许可](apps/yuxi/public/fonts/)。 |
| `apps/yuxi/src/world/outlines.json` | `OFL-1.1` | 招牌字形轮廓，见 [Noto Sans SC](apps/yuxi/public/fonts/sans-OFL.txt) 和 [ZCOOL XiaoWei](apps/yuxi/public/fonts/song-OFL.txt)。 |
| `apps/yuxi/public/geo/{h*-*.bin,relief.webp}` | `Mapzen` | [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，分块高程与晕渲图。 |
| `apps/yuxi/src/world/geo.json` | `Mapzen` | 地形分块的 Web Mercator 网格参数。 |
| `public/regions/yuxi/elevation.bin` | `Mapzen` | 玉溪高程重采样，保留 [Mapzen 来源与鸣谢](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。 |
| `public/regions/yuxi/aerial.webp` | `Copernicus-Sentinel` | Sentinel-2 真彩色影像重投影与拼接，见[玉溪地形资料](docs/玉溪地形与漫游.md)。 |
| `public/covers/yuxi-map.webp` | `Copernicus-Sentinel` | 同上，抚仙湖周边裁切及调色。 |
| `src/data/yuxi-map.json` | `Copernicus-Sentinel` | 覆盖范围与卫星原景编号，网格对应上列 Mapzen 数据。 |
| `public/packs/{kailash,kongque,meili}/{aerial,range}.webp` | `Copernicus-Sentinel` | [中国目的地资料](docs/中国目的地资料.md)，Sentinel-2 真彩色影像。 |
| `public/packs/{kailash,kongque,meili}/{dem.bin,range.bin,relief.webp}` | `Copernicus-DEM` | [中国目的地资料](docs/中国目的地资料.md)，GLO-30 重采样高程与分层设色图。 |
| `public/covers/{kailash,kongque,meili}-map.webp` | `Copernicus-DEM` | 同上，地形缩略图。 |
| `public/geo/{dem.bin,range.bin,aerial.webp,range.webp,relief.webp}` | `swisstopo` | ©swisstopo 及合作机构，见[完整来源声明](docs/数据来源.md)。 |
| `public/covers/lake-map.webp` | `swisstopo` | ©swisstopo 及合作机构，地形图缩略图。 |
| `{src/data/region.json,public/packs/*/region.json,docs/atlas/assets/positions.json}` | `ODbL-1.0` | © OpenStreetMap contributors。适用于道路、兴趣点及其衍生数据库。各区域高程与影像权利另见上表。 |
| `public/packs/meili/{feilai,mingyong}{,-sm}.webp` | `CC-BY-SA-2.0` | Cogburn CC，飞来寺晨光、明永冰川远眺。 |
| `public/covers/meili{,-sm}.webp` | `CC-BY-SA-2.0` | Cogburn CC，飞来寺晨光封面。 |
| `public/packs/meili/{tele,panoramic}{,-sm}.webp` | `CC-BY-SA-4.0` | 瑞丽江的河水，主峰长焦与飞来寺全景。 |
| `public/packs/meili/{yubeng,iceLake}{,-sm}.webp` | `CC-BY-3.0` | christiali，雨崩上村与雨崩冰湖。 |
| `public/packs/kailash/{northFace,plain,westWall,mani,dolma}{,-sm}.webp` | `CC-BY-SA-4.0` | Jean-Marie Hullot，冈仁波齐五个机位。 |
| `public/covers/kailash{,-sm}.webp` | `CC-BY-SA-4.0` | Jean-Marie Hullot，止热寺北壁封面。 |
| `public/packs/kailash/eastValley{,-sm}.webp` | `CC-BY-SA-3.0` | Alex Ang，东谷回望。 |
| `public/packs/kongque/{passView,tarn}{,-sm}.webp` | `Generated` | 孔雀山模拟景观。按下文生成画面说明使用。 |
| `public/covers/kongque{,-sm}.webp` | `Generated` | 垭口云海封面，同上。 |
| `public/views/ridge*.webp` | `CC-BY-SA-4.0` | 北岭全景的四季模拟图，参考 Günter Seggebäing 与 Jean Schmitt 的照片。 |
| `public/covers/lake{,-sm}.webp` | `CC-BY-SA-4.0` | 北岭全景封面，同上。 |
| `public/views/lager{,-sm}.webp` | `CC-BY-SA-3.0` | Adrian Michael，拉格尔观景台。 |
| `public/views/{shore,heuberg,ober,reflection}{,-sm}.webp` | `CC-BY-SA-4.0` | 按文件顺序为 Felix Brönnimann、Jean Schmitt、jschmitt7、Miguel Angel Lopez Rojas。 |
| `docs/atlas/assets/{light,meili}.webp` | `CC-BY-SA-2.0` | Cogburn CC、JL Cogburn，早期地图集照片。 |
| `docs/atlas/assets/{peaks,south,kailash,plain}.webp` | `CC-BY-SA-4.0` | 按文件顺序为瑞丽江的河水、Xuhaoqing995、Jean-Marie Hullot、Nirgrg。 |
| `docs/atlas/assets/*-relief.webp` | `Mapzen` | Mapzen Terrain Tiles 高程晕渲，见[原型资料](docs/atlas/来源.md)。 |
| `docs/atlas/地图集预览.jpg` | `Composite` | 早期地图集界面截图。照片与地形资料的署名见[原型资料](docs/atlas/来源.md)。 |
| `docs/*.jpg` | `Composite` | 文档中的界面截图。原创画面按 CC BY-SA 4.0 提供，嵌入照片、底图与标识保留各自条款。 |

## 第三方素材与生成画面

- [中国机位与测绘资料](docs/中国目的地资料.md)、[瑞士机位与测绘资料](docs/数据来源.md)及[早期地图集资料](docs/atlas/来源.md)列出作者、原片链接、裁切与调整。公开转发时保留署名、来源链接、许可和改动说明。改编带有相同方式共享要求的作品时，按其适用版本或允许的兼容许可发布。
- 照片使用 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)、[CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)、[3.0](https://creativecommons.org/licenses/by-sa/3.0/) 或 [4.0](https://creativecommons.org/licenses/by-sa/4.0/)。缩略图沿用对应画面的许可。
- [生成画面记录](docs/影像制作.md)说明了 ImageGen 模拟景观。孔雀山画面参考 Copernicus 地形与卫星资料。对贡献者有权许可的原创部分采用 CC BY-SA 4.0，保留所用地形与卫星资料的来源声明。生成内容能否单独受到著作权保护取决于当地法律。
- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，有关衍生数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享。可从[中国地点包](public/packs/)、[瑞士区域数据](src/data/region.json)和[原型点位](docs/atlas/assets/positions.json)取得对应数据。
- [瑞士联邦测绘局开放数据条款](https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices)适用于相关瑞士资料。转发时保留[完整合作机构声明](docs/数据来源.md)。
- 中国高程与影像分别来自 [Copernicus DEM](https://registry.opendata.aws/copernicus-dem/) 和 [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/)。适用的原始声明如下。

> Produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.
>
> Contains modified Copernicus Sentinel data 2025.

- [玉溪地方资料](apps/yuxi/docs/sources.md)与[逐站说明](apps/yuxi/docs/field-notes.md)记录场景创作参考。对外部网站的引用不授予其照片、文章或商标的再分发权。
- 程序依赖、字体和图标沿用各自许可。构建生成的 `NOTICE.txt` 与玉溪的 `licenses/vista.txt` 包含相应声明，独立 HTML 内也附有许可。再分发时请一并保留。

[CC BY-SA 4.0 摘要](https://creativecommons.org/licenses/by-sa/4.0/) · [许可全文](LICENSES/CC-BY-SA-4.0.txt) · [贡献指南](CONTRIBUTING.md)
