# CraftC 产品网站

CraftC Pro 与 CraftC Pro 手绘版的统一产品主页，纯静态页面，托管在 GitHub Pages：

<https://wjywjy074017.github.io/craftc/>

## 结构

```text
index.html            单页产品网站（原版 0.5.8 / 手绘版 0.5.3）
assets/style.css      暖色、低饱和的纸面风格样式
assets/site.js        滚动显现、SHA-256 复制、从两版更新清单自动同步最新版本与下载链接
assets/vendor/        anime.js 3.2.2（MIT，本地分发），驱动标题逐字入场与暖光呼吸动效
assets/img/           产品截图与图标
assets/favicon.svg    站点图标
```

## 设计

- 底色取自暖纸 `#f3f1ec` 与墨色 `#1b1917`，辅以低饱和的松绿（原版）与豆沙玫瑰（手绘版）。
- 标题使用系统仿宋 / 宋体衬线字栈，正文为系统无衬线字体；不加载任何外部字体、脚本或图片，国内网络可直接访问。
- 动效克制：仅在首屏使用 anime.js 做标题逐字上浮、印章落定、细分隔线生长与暖光缓慢呼吸；滚动时各标题的笔触下划线用 CSS 绘制。全部动效遵循 `prefers-reduced-motion`。
- 页内导航（顶部导航、页脚、Hero 与下载按钮中的 `#` 链接）：点击后由 anime.js 以 `easeInOutQuart` 缓动滚动到目标位置（已扣除吸顶导航高度，移动端两行导航自动适配），导航顶边出现一条松绿到豆沙玫瑰的细进度线，导航项高亮随滚动联动（可横向滚动时自动居中）；滚轮 / 触摸 / 方向键可随时打断，地址栏 hash 在到达后更新。跳过链接保持原生跳转。
- 页面内置的版本、大小、SHA-256 与下载链接在 GitHub Pages 上会自动向以下两份清单校准：
  - <https://wjywjy074017.github.io/craftc-pro/updates/latest.json>
  - <https://wjywjy074017.github.io/craftc-pro-handdrawn/updates/latest.json>

## 更新内容

以下位置会随两版发布清单自动同步：版本号（按钮、卡片、对照表、页脚印章、日志标题）、安装包文件名、大小、SHA-256、镜像与原始下载链接、`SHA256SUMS.txt` / `INSTALL-zh-CN.txt` 链接、发布页链接（`data-live` / `data-dl` 标记）。

以下内容属于发布说明，发包后如需要请手动编辑 `index.html`：功能与版本亮点文案、更新日志正文与日期、`sitemap.xml` 的 `lastmod`、JSON-LD 里的 `softwareVersion`。另外 `robots.txt`、`sitemap.xml` 位于站点根目录。
