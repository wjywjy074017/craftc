# CraftC 产品网站

CraftC 六个版本（原版 CraftC Pro、CraftC Pro 手绘版、CraftC C / C++ / Java / Python 四款专属版）的统一产品主页，纯静态页面，托管在 GitHub Pages：

<https://wjywjy074017.github.io/craftc/>

六个版本都保留 AI 助手与完整设置功能（外观主题、AI 服务、运行时路径、软件更新），页面同时展示并同步各自的下载、校验值与更新记录。

## 结构

```text
index.html            单页产品网站（四款专属版 0.5.8；保留完整版链接）
assets/style.css      Claude 风格低饱和暖纸样式（暖纸 #faf9f5 / 墨色 #1f1e1d / 陶土 #c96442）
assets/site.js        滚动显现、页内缓动导航、SHA-256 复制、从四款更新清单自动同步版本、大小、校验值与下载链接
assets/vendor/        anime.js 3.2.2（MIT，本地分发），驱动标题逐字入场与暖光呼吸动效
assets/img/           产品截图与图标（c/cpp/java/python 四款图标与产品截图）
assets/favicon.svg    站点图标
```

## 设计

- 低饱和、致敬 Claude 的暖纸风格：底色 `#faf9f5`、墨色 `#1f1e1d`、陶土主色 `#b96a44`，四款专属版图标与点缀色统一采用低饱和暖橙（`#b96a44` / `#c9805a` / `#d9a278`，米白底 `#f6f0e4`）。
- 标题使用系统仿宋 / 宋体衬线字栈，正文为系统无衬线字体；不加载任何外部字体、脚本或图片，国内网络可直接访问。
- 动效克制：仅在首屏使用 anime.js 做标题逐字上浮、印章落定、细分隔线生长与暖光缓慢呼吸；滚动时各标题的笔触下划线用 CSS 绘制。全部动效遵循 `prefers-reduced-motion`。
- 页内导航（顶部导航、页脚、Hero 与下载按钮中的 `#` 链接）：点击后由 anime.js 以 `easeInOutQuart` 缓动滚动到目标位置（已扣除吸顶导航高度，移动端两行导航自动适配），导航顶边出现一条松绿到琥珀到陶土的细进度线，导航项高亮随滚动联动；滚轮 / 触摸 / 方向键可随时打断，地址栏 hash 在到达后更新。跳过链接保持原生跳转。
- 页面内置的版本、大小、SHA-256 与下载链接在 GitHub Pages 上会自动同步，数据来源有两路，取较新者：
  1. 各仓库 GitHub Pages 更新清单：`https://wjywjy074017.github.io/<repo>/updates/latest.json`（六份：craftc-pro、craftc-pro-handdrawn、craftc-c、craftc-cpp、craftc-java、craftc-python）；
  2. GitHub Releases API：`https://api.github.com/repos/wjywjy074017/<repo>/releases/latest`（含资产大小、`digest` 中的 SHA-256、发布说明 `body` 与发布时间）。
  因此只要在 GitHub 上发布新的 Release（资产名以 `Setup-x64.exe` 结尾），即使没有重新生成 `latest.json`，官网也会自动切换版本号、文件名、大小、SHA-256、镜像/直链、安装说明与 SHA256SUMS 链接、发布页链接，并用 Release 正文自动重写更新日志与日期，同时更新 JSON-LD 的 `softwareVersion` / `downloadUrl`。GitHub API 未登录限流约 60 次/小时/IP，失败时自动回退到 Pages 清单，再失败则保留静态内容。

## 更新内容

以下位置会自动同步：版本号（首屏按钮、家族卡片、版本卡片、对照表、日志标题）、安装包文件名、大小、SHA-256（含复制按钮）、三条镜像与原始下载链接、`SHA256SUMS.txt` / `INSTALL-zh-CN.txt` 链接、发布页链接（`data-live` / `data-dl` / `data-release-date` / `data-release-notes` 标记）、更新日志正文与日期、JSON-LD。

仍需手动编辑 `index.html` 的发布说明类内容：功能与版本亮点文案、新功能的卡片描述与图示、`sitemap.xml` 的 `lastmod`、`assets/img/` 产品截图（页面布局与静态兜底值）。另外 `robots.txt`、`sitemap.xml` 位于站点根目录。
