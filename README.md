# EP-SYSTEM-EP-

**EP Training 2.0.1** · 中英文训练工作台 / Coach & athlete workspace

[下载完整项目 / Download ZIP](https://github.com/QWEQ011212/EP-SYSTEM-EP-/archive/refs/heads/main.zip)　·　[安装与运行](START-HERE.md)　·　[English guide](START-HERE.md#english-quick-start)　·　[演示视频](EP-Training-EN-Competition.mp4)

![Coach and athlete views showing individual 30 m targets at 80% speed](preview.jpg)

## 从一节短跑课开始

教练布置相同的 30 米任务，两名运动员实测分别为 4.32 秒和 4.09 秒。按各自同距离、同规程的 80% 平均速度换算，目标用时分别为 **5.40 秒**和 **5.11 秒**。运动员跑完 4 趟、其中 2 趟有计时，系统分别记录完成量和测量覆盖。

| 想做什么 | 下载完整项目并解压后 |
| --- | --- |
| 跟做双端流程 | 打开 `demo.html`，切换中文或英文，体验教练与运动员操作 |
| 自定义训练 | 打开 `index.html`，选择自主练习，输入距离、基准用时和目标速度 |
| 看完整演示 | 播放 `EP-Training-EN-Competition.mp4`，约 5 分 18 秒，另附 [字幕](EP-Training-EN-Competition.srt) |
| 阅读和编辑源码 | 安装 Node.js 24，在项目目录运行 `npm run unpack`，打开生成的 `EP-Workspace` |
| 启动本机工作台 | 在下载目录依次运行下方命令，使用自己的本机账号 |

```sh
npm run check
npm ci --omit=dev --ignore-scripts
npm start
```

## What's inside

The interactive demo covers sprint targets, strength sessions, readiness reports, season planning, station rotations, meals and performance reports. It uses synthetic data. Download the whole project and extract it before opening **index.html**. Select **EN** for English. Source folders are restored from the [source archive](EP-Training-2.0.1-Source.zip) and the shared media in this repository. The desktop workbench runs locally.

| Source after unpacking | Contents |
| --- | --- |
| `build/desktop/EP-Web/src` | Coach and athlete interfaces |
| `build/desktop/EP-Web/bridge` | Local API and schema |
| `build/shared` | Bilingual demo and media |
| `source` | Local hosting, platform packaging and tests |

查看 [授权与素材范围 / Notices](NOTICE.md) 和 [文件校验值 / Checksums](SHA256SUMS.txt)。EP 原创内容的开源许可证待确认。请勿提交真实运动员数据、登录信息、数据库、运行目录或签名材料。

