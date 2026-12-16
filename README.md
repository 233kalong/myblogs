# 雾岛邮差 · Fog Island Dispatch

> 把技术与思考，写成寄往未来的信。

这是 WexaLynx 的个人博客，一个关于 **AI 漫剧、AI 智能体、全栈开发与学习心得** 的数字花园。

**在线访问：** <https://233kalong.github.io/myblogs/>

## 这次改版

- 从 Docsify 默认主题升级为手写的原生现代前端：零框架、零构建步骤
- 深色雾夜 / 浅色纸张双主题，并记住访客的选择
- 原生 Canvas 微光粒子网络、CSS 极光与颗粒质感
- 文章目录跟随、阅读进度、代码复制、主题切换、移动端适配
- 原生 `<dialog>` 搜索面板，支持 `/` 或 `Ctrl/⌘ + K`
- 完整文章页、归档筛选、关于页、RSS、站点地图、Open Graph 与结构化数据
- 尊重 `prefers-reduced-motion`，可键盘操作，语义化标记

## 目录

```text
docs/
├── index.html                  # 首页
├── about.html                  # 关于邮差
├── posts/
│   ├── index.html              # 全部文章
│   ├── ai-manju-toolchain.html # AI 漫剧工具链
│   ├── blog-tutorial.html      # 博客重构手记
│   └── thoughts.html           # 编程学习随笔
├── assets/
│   ├── css/style.css           # 视觉系统与响应式
│   ├── js/app.js               # 主题、搜索、Canvas、阅读体验
│   └── img/                    # 头像、favicon、社交分享封面
├── feed.xml                    # RSS 2.0
├── sitemap.xml
└── robots.txt
```

## 本地预览

直接打开 `docs/index.html` 即可；或者：

```bash
python -m http.server 8765 --directory docs
```

然后访问 `http://localhost:8765/`。

## 发布

GitHub Pages 直接托管 `docs/`，推送到 `main` 分支后自动生效。

---

© WexaLynx · 雾岛邮差
