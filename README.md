# Sakurayae · Notes

个人博客：把做完的 AI 前端 demo，拆成能讲清楚的项目笔记。

线上地址：<https://sakurayae2.github.io/my-vue-blog/>

## 三站结构

| 站点 | 地址 | 仓库 |
| --- | --- | --- |
| 个人主页（Hub） | <https://sakurayae2.github.io/> | `Sakurayae2/Sakurayae2.github.io` |
| 博客（本站） | <https://sakurayae2.github.io/my-vue-blog/> | `Sakurayae2/my-vue-blog` |
| AI 前端作品集 | <https://sakurayae2.github.io/ai-work/> | `Sakurayae2/ai-work` |

博客和作品集都会反链回个人主页；个人主页也提供两个入口。

## 开发

```bash
npm install
npm run dev
```

本地默认地址：<http://localhost:5173/my-vue-blog/>

## 构建与发布

```bash
npm run build
npm run deploy
```

- `build`：`vue-tsc -b && vite build`，产物在 `dist/`
- `deploy`：`gh-pages -d dist`，推到 `gh-pages` 分支
- 线上路径前缀是 `/my-vue-blog/`，对应 `vite.config.ts` 的 `base`
- 路由使用 hash 模式，刷新子页面不会 404

## 结构

```text
src/
├─ data/articles.ts       文章数据（新增文章只改这里）
├─ components/
│  ├─ BlogHeader.vue      固定导航 + 移动端菜单
│  ├─ BlogFooter.vue      页脚 + 三站互链
│  └─ ArticleCard.vue     文章卡片（feature / row 两种）
├─ views/
│  ├─ Home.vue            博客首页
│  ├─ Articles.vue        全部笔记
│  ├─ ArticleDetail.vue   文章详情 + 阅读进度 + 代码复制
│  └─ About.vue           关于
├─ router/index.ts        hash 路由
├─ style.css              全局设计 token 与排版
└─ App.vue                壳层
```

## 设计约定

- 与个人主页共用一套深色风格：`#05060a` 底、`#6ea8ff` 蓝、`#ff79b0` 粉、`#7df0cf` 薄荷
- 品牌统一为 `✦ Sakurayae`
- 中文标题用 Bahnschrift / PingFang，强调句用衬线斜体，标签和数字用等宽
- 文章正文最大宽度 760px，阅读区不被背景装饰干扰
- 不引第三方 UI 框架、不引外部字体，保证国内访问速度

## 已有文章

1. `streaming-chat-pipeline`：流式对话不是打字机：把 1500 次更新压成 60 帧
2. `agent-workflow-events`：Agent 工作流的前端难点：把「跑完了」拆成 14 种事件

新增文章：在 `src/data/articles.ts` 的 `articles` 数组里加一个对象，`slug` 会自动生成详情路由。
