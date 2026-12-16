# 落落AI工作室 · LUOLUO AI STUDIO

一个人的创意实验室。用 AI 把奇思妙想做成能打开、能上手、能分享的网页、小游戏与视觉作品。

## 线上地址

https://luoluo-lou.github.io/

## 目录

- `index.html` — 工作室首页
- `styles.css` / `script.js` / `site-config.js` — 首页样式、交互与版本配置
- `game.html` / `three.min.js` / `menu-bg.jpg` — 3D 跑酷小游戏《奶蛙逃亡》v1.6（NAI WA ESCAPE，电脑与手机浏览器在线玩）
- `naiwa-escape.apk` — 《奶蛙逃亡》v1.6 安卓安装包，供手机下载安装
- `hero-visual.jpg` / `cover.jpg` / `shot-1.jpg` / `shot-2.jpg` / `shot-3.jpg` — 干净主视觉、分享封面、实机画面与功能面板截图
- `icon-180.png` / `icon-192.png` / `icon-512.png` / `icon-1024.png` / `manifest.webmanifest` — 游戏图标与网页应用配置
- `robots.txt` / `sitemap.xml` — 搜索引擎收录配置

## 发布新版本检查

1. 修改 `site-config.js` 里的 `gameVersion` 和 `apkDownloadName`，并替换 APK 文件。
2. 同步首页 `<meta name="description">`、`og:description`、JSON-LD 里的版本说明。
3. 更新 `game.html` 的更新公告、`manifest.webmanifest` 描述和 README 目录说明。
4. 如重新构建 APK，确认其中的单文件版本与线上玩法一致。
