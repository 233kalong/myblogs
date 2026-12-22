# 雾岛邮差 · Fog Island Dispatch

> 把技术与思考，写成寄往未来的信。

这是 WexaLynx 的个人博客，一个关于 **AI 漫剧、AI 智能体、全栈开发与学习心得** 的数字花园。

**在线访问：** <https://233kalong.github.io/myblogs/>

## 这次改版（v2 · 极简化）

设计方向从「氛围堆叠」转为「编辑式极简」：以内容与阅读为先，层级靠留白、字号与 1px 发丝线建立，不依赖发光、渐变与粒子。

- **视觉系统重写**：单一强调色（深色雾夜 / 浅色纸张），衬线标题 + 无衬线正文 + 等宽元信息三级字形角色，4/8 间距节奏
- **去除装饰噪音**：移除 Canvas 粒子网络、极光渐变、颗粒噪点、轨道头像、浮动卡片、跑马灯、渐变文字与多色封面
- **首页**：一句话主张 + 头条文章 + 列表式文章行；探索频道改为三栏编号列表
- **文章列表**：分类 + 标签 + 关键词三路组合筛选，实时显示结果数量，支持空状态与一键清除
- **文章页**：面包屑、左侧常驻目录（移动端折叠目录）、阅读进度线、回到顶部、代码复制、可点击标签、上下篇导航
- **搜索面板**：按 `/` 或 `Ctrl/⌘ + K`，按分类分组、关键词高亮，支持标签检索
- **主题**：默认跟随系统 `prefers-color-scheme`，手动切换后记住选择
- **响应式**：960px 收起侧栏目录，820px 折叠导航，375px 单列布局
- 保留 RSS、站点地图、Open Graph、结构化数据；尊重 `prefers-reduced-motion`，支持打印样式

## 目录

```text
docs/
├── index.html                  # 首页
├── about.html                  # 关于邮差
├── posts/
│   ├── index.html              # 全部文章（分类 / 标签 / 关键词筛选）
│   ├── ai-manju-toolchain.html # AI 漫剧工具链
│   ├── blog-tutorial.html      # 博客重构手记
│   └── thoughts.html           # 编程学习随笔
├── assets/
│   ├── css/style.css           # 视觉系统与响应式
│   ├── js/app.js               # 主题、搜索、筛选、目录、阅读体验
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
