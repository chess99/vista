# 远境 Vista · 漫游玉溪

在浏览器里自由步行的玉溪。首站是抚仙湖西岸的禄充。项目使用 TypeScript、Three.js、WebGL 2 和 Blender。景点按地方资料进行艺术化重建，景区之间不对应连续的道路网络。山脉参考实测高程，近景压缩了步行距离，建筑、陈设与季节经过创作。请勿用作实地导航。

## 在线和离线版本

- [地图集](https://vista.cearl.cc/?atlas) · [区域地形](https://vista.cearl.cc/?place=yuxi) · [进入漫游](https://vista.cearl.cc/yuxi/)。左上角题字返回地图集，山形按钮返回当前景区的三维地形。
- 在 `apps/yuxi/` 内运行 `npm run offline` 生成 `outputs/漫游玉溪.html`。在支持 WebGL 2 的现代浏览器中双击打开即可。渲染资源、字体和模型均内嵌，断网可用。
- 线上站点、本地服务和离线文件属于不同的浏览器存储环境，足迹与相册不会相互同步。

## 目的地索引

共 33 处目的地、157 个步行观景位。[逐站对照实景与取舍](docs/field-notes.md)，或查看[青花街八景](docs/qinghua.md)与[哀牢山各段](docs/ailao.md)的取景记录。场景间用地图切换，每处可以自由行走。没有 WebGL 2 或浏览器解压功能时，网页自动切到风景图册，仍可按地名找景、切换视角和阅读介绍。

| 地区 | 目的地 |
| --- | --- |
| 红塔区 | 青花街、聂耳广场、聂耳公园、红塔山 |
| 澄江市 | 抚仙湖禄充、小湾村、抚海湾、太阳山小镇、澄江化石地 |
| 江川区 | 星云湖、孤山、明星鱼洞、李家山青铜器 |
| 通海县 | 秀山、通海古城、杞麓湖 |
| 华宁县 | 碗窑村、象鼻温泉 |
| 易门县 | 龙泉公园、绿汁镇 |
| 峨山县 | 嶍峨古镇、玉竹峰海 |
| 新平县 | 磨盘山、哀牢山金山原始森林、茶马古道、石门峡、南恩瀑布、陇西世族庄园、红河第一湾、戛洒 |
| 元江县 | 那诺梯田、元江大桥、者嘎村 |

## 在本机开发

需要 Node.js 24。在仓库根目录安装依赖。联站开发在根目录执行 `npm run dev`。仅调试玉溪时，执行下列命令进入子项目，后文命令都以这个目录为准。

```sh
npm ci
cd apps/yuxi
npm run dev
```

开发服务器固定在 [127.0.0.1:5196](http://127.0.0.1:5196/)。

## 游览操作

| 操作 | 方式 |
| --- | --- |
| 环顾与变焦 | 拖动画面，滚轮或双指捏合 |
| 自由行走 | 点击地面，或用 WASD 与左下摇杆。Shift 加速 |
| 沿途景点 | 左下角地名、景点名、右下小地图均可展开，选择直达或步行 |
| 玉溪地图 | M，按区县、地名或本地风物搜索。手机地图点击县市区后查看分组 |
| 精选路线 | 从地图的精选路线启动，顶部可以暂停、切换上一站或下一站。全线结束后自动停下 |
| 自动漫游 | G 开启或结束，可随时手动行走接管 |
| 鸟瞰 | F 切换，Q 和 E 或上下按钮调节高度。从入口起飞可看全景，在别处起飞可俯瞰周边。点击地面降落，再按 F 回到起飞前的位置与朝向 |
| 湖上泛舟与摩天轮 | 进入禄充、明星鱼洞或聂耳公园后点击乘坐按钮，也可按 E 上下船或离开座舱 |
| 照片与旅行手记 | P 拍照，J 查看照片、收藏和足迹 |
| 显示或隐藏界面 | H。触屏轻点画面可恢复 |
| 时间与声音 | 右上角切换晴昼、黄昏、星夜。环境声默认关闭 |

八条路线包括初见玉溪、环抚仙湖、三湖之间、古海与窑火、林深听水、红河谷的风、滇中旧街、城里的灯。首次来访推荐从初见玉溪出发，全程约五分钟。路线按主题组织，不代表实际自驾顺序或距离。

聂耳桥横跨玉湖，桥上的四条浅色石带对应小提琴的琴弦。开启环境音后，沿桥向聂耳山走就能用脚步演奏音阶。

地点与景点序号保存在网址片段，例如 `#fuxian/3`。足迹、收藏使用 localStorage，相册使用 IndexedDB，数据仅保存在当前浏览器和当前域名。清除站点数据前可下载照片留存。

```sh
npm run check
npm run build
npm run preview
```

生产产物在 `dist/`，可由普通静态服务器提供。请通过 HTTP 或 HTTPS 访问。页面资源包含字体、高程、纹理和模型，无需第三方地图密钥。

## WebXR 头显

在支持沉浸式 WebXR 和 `local-floor` 的设备浏览器，通过 HTTPS 打开站点，进入右上角「漫游指南」后选择「进入 VR 漫游」。手柄指向可通行地面，扣扳机传送。左、右握键切换到本站的上一景或下一景，横拨摇杆转身 30°。换目的地前先用头显系统菜单退出 VR。

WebXR 使用独立视角与地面参考系，水面采用简化反射。已用 IWER 的 Quest 3 配置验证双眼渲染、指向传送、切换景点、转向和恢复网页。没有实体头显的性能或舒适度测试结果。模拟器只用于测试，不会打包到站点。

```sh
npm install --prefix .local/xr iwer@2.9.2
node tests/xr.mjs
```

## Blender 场景编辑

通过 `npm run scene -- --all` 可在 `outputs/Blender/` 下导出每个景区的独立 .blend 文件。完整导出包含 33 份场景、190 个机位（157 个步行、33 个鸟瞰）。运行时不依赖导出目录。

- 展开大纲里的建筑、植被、地貌、原生造型和灯光机位集合进行编辑。静态景物按材质合并，可以进入编辑模式后用 L 选取连通网格，再用 P 拆分。
- 时间轴每隔 24 帧放置一枚绑定相机的标记。切到标记位置可查看对应观景位，F12 可渲染当前画面。
- 导出器将网页当前景物转换为可编辑的静态场景，并重建 Cycles 光照、水面和远山材质。实时风动、泛舟、手柄控制、声音与屏幕特效保留在网页版。Blender 文件不含连续运镜动画。
- 网页的权威源是 `src/places/` 中各景区的布局代码与 `scripts/` 中的原生建模脚本。修改导出的文件不会自动回写到网页。

```sh
npm run scene -- fuxian --render
npm run scene -- qinghua ailao
npm run scene -- --all
```

场景编号取自网址 # 后的第一段。脚本使用 Chrome 和 Blender 5.3，在本机启动临时构建服务，完成后关闭。完整生成请预留至少 3 GB 临时和输出空间。保留旧版或渲染预览需要额外空间。正式工程在 `outputs/Blender/`，中间 glTF 在 `.local/scenes/`。已修改过的手工工程请另存一份，再重新生成同名输出。

```sh
blender --background --factory-startup --python-exit-code 1 --python tests/blender.py -- --preview
```

将 `--preview` 替换为 `--every`，可以逐站渲染所有机位，并检查相机名、贴图打包情况和时间轴顺序。追加 `--only=qinghua` 可只渲染青花街，同时保留全站文件检查。

## 资产管线

仓库包含运行时所需资产。日常开发无需重新下载或安装建模软件。

- `npm run models` 调用 Blender 后台进程，生成可编辑的 `outputs/Blender/模型库.blend`、原始 glTF 和网页端使用的压缩模型。可用环境变量 `BLENDER` 指定 Blender 可执行文件。
- `python scripts/geography.py` 从 Terrain Tiles 重建地形高程场。经纬度按 Web Mercator 采样，分块以逐行差分和 gzip 存储，加载当前 26 公里地形范围所需的数据，同时独立生成地图底图。
- `python scripts/materials.py` 下载 CC0 纹理和天空环境，检查文件摘要并调用 FFmpeg 编码。
- `python scripts/fonts.py` 从开放字体中提取界面和场景招牌用字。
- Python 脚本依赖 requests、numpy、scipy、Pillow、fonttools 和 brotli。建模脚本使用 Blender 自带 Python。

## 开发验证

启动开发服务器后，可以运行以下检查。浏览器脚本默认使用本机 Chrome，在 `.local/qa/` 写入测试画面和报告。

| 命令 | 检查范围 |
| --- | --- |
| `npm run qa` | 逐站检查相机落点、路线、三维画面和浏览器错误 |
| `npm run qa -- --lite` | 触屏布局和轻量画质 |
| `node tests/regression.mjs` | 15、24、30、60、90、120 帧与波动帧率下的逐段行走，12 个窗口尺寸的控件边界 |
| `node tests/trails.mjs --all` | 地图搜索直达、相邻机位打卡、旧足迹迁移、八条跨站路线与暂停跳站 |
| `node tests/ui-check.mjs` | 地图搜索、相册、收藏、时间切换和触屏交互 |
| `node tests/rides.mjs` | 两条湖面航线和摩天轮整圈视点 |
| `node tests/cameras.mjs` | 逐站核对鸟瞰构图、返回姿态、自动导览转向速度和停留点。加 `--lite` 检查竖屏 |
| `node tests/clearance.mjs --strict` | 沿自动路线核对近眼遮挡、三维表面和落脚点。加 `--lite` 检查轻量模型 |
| `node tests/frame-budget.mjs qinghua` | 记录浏览器、视口、几何缓冲与转动时的渲染耗时 |
| `node tests/hud-layout.mjs` | 八种视口下的控件、鸟瞰升降、观景位标签与目的地标题避让 |
| `node tests/passing.mjs --strict` | 每段取六个出发时刻，检查动态行人的避让距离、障碍和位置跳变 |
| `node tests/visibility.mjs` | 渲染剔除前后的像素与三角面数对照 |
| `node tests/compat.mjs` | 图册降级、图形上下文恢复、Firefox 和 WebKit。后两项需要匹配的 Playwright 浏览器 |
| `node tests/production.mjs dist --all` | 先执行 `npm run build` 与 `npm run offline`，再检查所有目的地、断网使用与照片下载。此项会自行启动临时服务 |

`node tests/look.mjs shot 1440 900 "#fuxian" "0,1,2,3,4,5"` 可按机位截图。`node tests/posters.mjs` 从实时画面生成地图缩略图与风景图册，追加地点编号可限定范围。

详见[资料与许可](docs/sources.md)。
