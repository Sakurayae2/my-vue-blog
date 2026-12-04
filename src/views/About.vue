<script setup lang="ts">
const HUB = 'https://sakurayae2.github.io/'
const PORTFOLIO = 'https://sakurayae2.github.io/ai-work/'
const GITHUB = 'https://github.com/Sakurayae2'
</script>

<template>
  <div class="about container">
    <header class="page-head about-head">
      <p class="eyebrow">ABOUT · 2026</p>
      <h1>
        关于这个博客，
        <br />
        <span class="serif-accent">也关于我。</span>
      </h1>
      <p class="lede">
        一个前端工程师的项目笔记。写完 demo 之后，把真正卡住的地方留下来。
      </p>
    </header>

    <div class="about-grid">
      <div class="about-copy">
        <h2>为什么写</h2>
        <p>
          我在做 AI 产品的前端交互层，五年 Web 经验。日常大部分时间在处理流式输出、Agent
          工作流、检索结果这些“看起来只是聊天框”的东西。
        </p>
        <p>
          这个博客只写做完的东西。每个结论背后有一个能点开的 demo，数字来自实现，不是转述。
          如果一篇文章没法对应到一个真实页面，它就不发。
        </p>

        <blockquote>笔记是拆解，作品集是成品。</blockquote>

        <h2>怎么搭的</h2>
        <p>
          Vue 3 + Vite + TypeScript，没有 UI 框架，没有外部字体。文章数据在
          <code>src/data/articles.ts</code>，正文用一组简单的 block 渲染；加一篇新文章，只需要加一个对象。
        </p>
        <p>
          首屏和阅读页共用一套深色设计 token，和
          <a :href="HUB">个人主页</a>
          保持一致；代码块、表格、提示框都是手写样式，不引第三方渲染器。
        </p>

        <h2>联系</h2>
        <p>
          想聊 AI 前端、流式交互，或者只是看到哪篇写错了，都欢迎直接找我。
        </p>
        <div class="about-links">
          <a class="btn btn-primary" :href="PORTFOLIO">
            作品集 <span aria-hidden="true">↗</span>
          </a>
          <a class="btn btn-ghost" :href="HUB">个人主页</a>
          <a class="btn btn-ghost" :href="GITHUB">GitHub</a>
        </div>
      </div>

      <aside class="about-side">
        <div class="side-card">
          <p class="side-label">NOW</p>
          <dl>
            <div>
              <dt>STATUS</dt>
              <dd><span class="status-dot" />OPEN TO WORK · AI 前端</dd>
            </div>
            <div>
              <dt>FOCUS</dt>
              <dd>AI-native interfaces / 流式交互</dd>
            </div>
            <div>
              <dt>READING</dt>
              <dd>Streaming UI · Agent UX</dd>
            </div>
          </dl>
        </div>

        <div class="side-card">
          <p class="side-label">ELSEWHERE</p>
          <div class="side-links">
            <a :href="HUB">个人主页 <span>↗</span></a>
            <a :href="PORTFOLIO">AI 前端作品集 <span>↗</span></a>
            <a :href="GITHUB">GitHub <span>↗</span></a>
          </div>
        </div>

        <div class="side-note">
          <span>STACK</span>
          <p>Vue 3 · TypeScript · Vite · 手写 CSS</p>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.about {
  padding-bottom: 30px;
}

.about-head h1 {
  font-size: clamp(2.7rem, 5.8vw, 4.9rem);
}

.about-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: clamp(36px, 7vw, 90px);
  align-items: start;
  padding-top: clamp(30px, 5vw, 56px);
  border-top: 1px solid var(--line);
}

.about-copy {
  max-width: 700px;
}

.about-copy h2 {
  margin-top: 44px;
  font-size: 1.35rem;
}

.about-copy h2:first-child {
  margin-top: 0;
}

.about-copy h2::before {
  content: "";
  display: block;
  width: 24px;
  height: 2px;
  margin-bottom: 18px;
  background: var(--blue);
}

.about-copy p {
  margin-top: 16px;
  color: var(--muted);
  font-size: 14.5px;
  line-height: 1.95;
}

.about-copy code {
  padding: 2px 6px;
  border: 1px solid var(--line);
  border-radius: 5px;
  background: var(--panel-2);
  color: var(--amber);
  font-family: var(--mono);
  font-size: 0.84em;
}

.about-copy a {
  color: var(--blue);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.about-copy blockquote {
  margin: 34px 0;
  padding: 6px 0 6px 22px;
  border-left: 2px solid var(--blue);
  color: var(--text);
  font-family: var(--serif);
  font-size: clamp(1.3rem, 2.4vw, 1.75rem);
  font-style: italic;
}

.about-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 26px;
}

.about-side {
  position: sticky;
  top: 104px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.side-card {
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: linear-gradient(180deg, rgb(255 255 255 / 3%), transparent);
}

.side-label {
  color: var(--blue);
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.18em;
}

.side-card dl {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 18px 0 0;
}

.side-card dl div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.side-card dt {
  color: var(--dim);
  font-family: var(--mono);
  font-size: 8.5px;
  letter-spacing: 0.14em;
}

.side-card dd {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  color: var(--text);
  font-size: 12px;
  line-height: 1.6;
}

.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 8px var(--mint);
}

.side-links {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 18px;
}

.side-links a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: 12.5px;
  transition: color 0.2s var(--ease);
}

.side-links a:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.side-links a span {
  color: var(--blue);
  font-size: 10px;
}

.side-links a:hover {
  color: var(--text);
}

.side-note {
  padding: 18px 22px;
  border: 1px dashed var(--line-strong);
  border-radius: 14px;
}

.side-note span {
  color: var(--dim);
  font-family: var(--mono);
  font-size: 8.5px;
  letter-spacing: 0.14em;
}

.side-note p {
  margin-top: 7px;
  color: var(--muted);
  font-size: 11.5px;
}

@media (max-width: 960px) {
  .about-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .about-side {
    position: static;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .side-note {
    grid-column: 1 / -1;
  }
}

@media (max-width: 620px) {
  .about-side {
    grid-template-columns: minmax(0, 1fr);
  }

  .about-copy h2 {
    margin-top: 36px;
  }
}
</style>
