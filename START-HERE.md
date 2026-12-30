# EP Training 2.0.1 · 训练工作台

中文与英文界面可在同一应用内切换。此版本使用合成演示数据，适合在自己的电脑上评估课程编排、运动员执行和反馈流程。

## 体验双端演示

1. 在仓库首页选择 **Code → Download ZIP**，解压整个目录。保留所有文件的相对位置。
2. 打开 **index.html** 可进入本地首页。打开 **demo.html** 可直接跟做，按步骤查看教练和运动员画面，或进入自定义演示。
3. 直接播放 **EP-Training-EN-Competition.mp4** 可观看完整英文演示。分章中文录屏、英文字幕和配乐来源说明在同一目录。

## 运行完整本机工作台

安装 Node.js 24，开发验证版本为 24.19.0。在解压后的目录打开终端，依次运行以下命令。初次安装需要从 npm 获取锁定版本的依赖。

```sh
npm run check
npm ci --omit=dev --ignore-scripts
npm start
```

启动后浏览器自动打开本机页面。按页面提示创建本机账号，结束时在终端按 Ctrl+C。本机服务只接受本机连接。账号、管理员激活口令和训练数据保存在本机，请勿上传。

- **只查看源码**　使用 `npm run unpack`，无需下载 npm 依赖。也可以直接解开源代码 ZIP 阅读代码。完整媒体由前述命令从仓库根目录还原。
- **编辑**　`EP-Workspace/build/desktop/EP-Web` 包含工作台前端、业务接口与数据结构，`EP-Workspace/build/shared` 包含双端演示，`EP-Workspace/source` 包含桌面和移动端构建脚本。已展开的工作目录不会在下次启动时重建。
- **手机体验**　在工作目录运行 `python3 source/pwa.py` 创建移动静态包。只将静态包中的站点目录放到独立的 HTTPS 地址。用 Safari 或 Chrome 打开后可添加到主屏幕。静态演示与本机数据库独立。
- **打包**　先安装上面的运行依赖，在工作目录执行 `python3 source/prepare.py`。原生构建需自备对应平台的 SDK、Node 运行时和签名材料。不要公开 private、qa、数据库或构建环境文件。

本仓库提供社区源码和演示。未接入正式队伍、云端账号、生产发信或付费模型。授权与素材范围见 [NOTICE.md](NOTICE.md)。文件完整性可用 [SHA256SUMS.txt](SHA256SUMS.txt) 核对。

## English quick start

Download the complete repository ZIP and extract it. Open **index.html** for the local home screen or **demo.html** for the interactive coach and athlete walkthrough. Choose **EN** to switch languages. The full English recording and captions are included.

To run the desktop workbench, use Node.js 24 and the three commands above. The browser opens a loopback-only service. Create a local profile and keep its credentials private. Stop the host with Ctrl+C. To inspect the source offline, run `npm run unpack` from the download folder. It reconstructs the workspace and all media without installing dependencies. Linux also needs unzip. Changes under EP-Workspace are preserved. Use a fresh download for updates and keep backups separate.

For a mobile static build, run `python3 source/pwa.py` inside EP-Workspace and serve only the resulting static site over HTTPS. Do not serve the workspace or a local database. No production data, signing profiles or hosted service credentials are included.

