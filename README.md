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
- 页面内置的版本、大小、SHA-256 与下载链接在 GitHub Pages 上会自动向以下六份清单校准：
  - <https://wjywjy074017.github.io/craftc-pro/updates/latest.json>
  - <https://wjywjy074017.github.io/craftc-pro-handdrawn/updates/latest.json>
  - <https://wjywjy074017.github.io/craftc-c/updates/latest.json>
  - <https://wjywjy074017.github.io/craftc-cpp/updates/latest.json>
  - <https://wjywjy074017.github.io/craftc-java/updates/latest.json>
  - <https://wjywjy074017.github.io/craftc-python/updates/latest.json>

## 更新内容

以下位置会随六款发布清单自动同步：版本号（按钮、卡片、对照表、日志标题）、安装包文件名、大小、SHA-256、镜像与原始下载链接、`SHA256SUMS.txt` / `INSTALL-zh-CN.txt` 链接、发布页链接（`data-live` / `data-dl` 标记）。

以下内容属于发布说明，发包后如需要请手动编辑 `index.html`：功能与版本亮点文案、更新日志正文与日期、`sitemap.xml` 的 `lastmod`、JSON-LD 里的 `softwareVersion` / `downloadUrl`、`assets/img/` 产品截图。另外 `robots.txt`、`sitemap.xml` 位于站点根目录。
