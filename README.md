# CraftC 产品网站

CraftC Pro 与 CraftC Pro 手绘版的统一产品主页，纯静态页面，托管在 GitHub Pages：

<https://wjywjy074017.github.io/craftc/>

## 结构

```text
index.html            单页产品网站（原版 0.5.8 / 手绘版 0.5.3）
assets/style.css      暖色、低饱和的纸面风格样式
assets/site.js        滚动显现、SHA-256 复制、从两版更新清单自动同步最新版本与下载链接
assets/img/           产品截图与图标
assets/favicon.svg    站点图标
```

## 设计

- 底色取自暖纸 `#f3f1ec` 与墨色 `#1b1917`，辅以低饱和的松绿（原版）与豆沙玫瑰（手绘版）。
- 标题使用系统仿宋 / 宋体衬线字栈，正文为系统无衬线字体；不加载任何外部字体、脚本或图片，国内网络可直接访问。
- 页面内置的版本、大小、SHA-256 与下载链接在 GitHub Pages 上会自动向以下两份清单校准：
  - <https://wjywjy074017.github.io/craftc-pro/updates/latest.json>
  - <https://wjywjy074017.github.io/craftc-pro-handdrawn/updates/latest.json>

## 更新内容

版本号、下载链接与校验值随两版发布清单自动更新；若发布说明（功能、更新日志）有变化，请手动编辑 `index.html` 对应段落。
