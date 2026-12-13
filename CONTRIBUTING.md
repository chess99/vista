# 参与远境 Vista · Contributing

欢迎贡献你熟悉的风景。一次地点纠错、一张有明确许可的照片、一段无障碍改进都可以独立提交。

## 选择贡献方式

| 你想做什么 | 从哪里开始 |
| --- | --- |
| 纠正地名、位置或路线 | [报告问题](https://github.com/chess99/vista/issues/new?template=bug.yml)，附上可核对的公开来源和受影响的景点链接。 |
| 推荐新地点或补充素材 | [提出目的地](https://github.com/chess99/vista/issues/new?template=destination.yml)，说明当地特色、体验方式和资料许可。 |
| 改进功能与操作 | [提出建议](https://github.com/chess99/vista/issues/new?template=feature.yml)，描述遇到的困难和预期结果。 |
| 制作场景或加入代码 | 阅读[目的地开发指南](docs/添加目的地.md)，从一处景点或一个独立功能开始。 |

大型地区建议先用 Issue 核对范围、素材与路线，减少重复工作。维护者会综合评估资料可靠性、设备性能、操作体验与后续维护成本。已合并的内容仍需通过发布验收才进入官方站点。

## 提交改动

1. Fork 仓库，在本地使用 Node.js 24 和 npm。根目录执行 `npm ci`，再执行 `npm run dev`。
2. 保持一次 PR 聚焦一件事。说明改动动机、影响地点和验证方式。界面改动附桌面与手机画面，地图改动写明坐标系、来源日期和误差。
3. 修改代码后运行 `npm test`。涉及交互、入口、地图、缓存或构建时，先用 `npx playwright install chromium` 安装浏览器，再执行 `npm run verify`。如设备无法运行某项检查，在 PR 内说明限制。
4. 只提交必要源码、授权文件与发布所需的处理后资源。不要提交本机缓存、凭据、家庭住址、行程单、私人轨迹、未脱敏的原片或构建目录。
5. 向 `main` 发起 Pull Request。欢迎中文或英文说明。不要求签署版权转让协议。

## 照片、模型和地理资料

- 提交者应有权按项目对应许可分享贡献。自编软件及技术文档采用 [MIT](LICENSE)，指定原创模型和美术作品采用 [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt)。提交即表示同意按对应条款提供自己的贡献，版权归属不变。
- 第三方作品保留原许可。登记文件路径、作者、原始链接、具体许可版本、变更说明及要求保留的文字。公开可见的图片仍需核实再分发与改编权。遇到仅限非商业使用、禁止改编或授权不明的资料，先提供链接供讨论。
- 新素材同步更新 [ASSETS.md](ASSETS.md) 与相应地区资料页。包含他人肖像、车牌或敏感地标时，先取得必要许可并处理隐私信息。删除无关的 EXIF、设备标识和定位元数据。
- 模拟影像说明制作方法、参考资料和主要差异。路线标出已知中断、开放限制和核验日期。艺术化步道不提供实地导航轨迹。尊重当地居民、文化传统与生态保护要求。

## 安全与交流

公开讨论请围绕问题和可复现证据展开。请勿在公开 Issue 或 PR 中提交漏洞利用细节、私人数据或访问凭据。安全问题见 [安全说明](SECURITY.md)。

## English quick guide

Open a [proposal or report](https://github.com/chess99/vista/issues/new/choose) in English or Chinese. For a code contribution, fork the project, run `npm ci` and `npm run dev` from the root with Node.js 24. Submit one focused change to `main` with test results and relevant screenshots. Run `npm test` for code changes and `npm run verify` after installing Chromium for integration changes.

Only submit work you can license. Your original software and technical documentation use MIT. Designated original art and models use CC BY-SA 4.0. Third-party assets retain their specific licenses. Include author, source, exact license, changes and attribution for each contribution in [ASSETS.md](ASSETS.md) and the appropriate source notes. Avoid private coordinates, faces without consent, access tokens and personal travel records. See [SECURITY.md](SECURITY.md) for sensitive reports.
