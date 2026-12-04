<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import ArticleCard from '../components/ArticleCard.vue'
import { articles } from '../data/articles'

const HUB = 'https://sakurayae2.github.io/'
const PORTFOLIO = 'https://sakurayae2.github.io/ai-work/'

let observer: IntersectionObserver | null = null

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in')
          observer?.unobserve(entry.target)
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
  )

  document.querySelectorAll('.reveal').forEach((element) => observer?.observe(element))
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="blog-home">
    <section class="hero container">
      <div class="hero-copy">
        <p class="eyebrow">NOTES · 2026</p>
        <h1>
          把做过的 demo，
          <br />
          <span class="serif-accent">拆成能讲清楚的笔记。</span>
        </h1>
        <p class="lede">
          这里记录 AI 前端落地时真正卡住的地方：流式输出、Agent 工作流、RAG
          交互。不是教程搬运，是项目复盘。
        </p>
        <div class="hero-actions">
          <RouterLink class="btn btn-primary" to="/articles">
            开始读 <span aria-hidden="true">↗</span>
          </RouterLink>
          <a class="btn btn-ghost" :href="HUB">去个人主页</a>
        </div>
        <div class="hero-meta">
          <span>02 ENTRIES</span>
          <span class="meta-dot" aria-hidden="true" />
          <span>STREAMING / AGENT / RAG</span>
        </div>
      </div>

      <div class="hero-visual" aria-hidden="true">
        <div class="orbit-halo" />
        <div class="orbit">
          <span class="ring r1" />
          <span class="ring r2" />
          <span class="ring r3" />
          <span class="core">✦</span>
          <div class="spin">
            <span class="sat s1" />
            <span class="sat s2" />
            <span class="sat s3" />
            <span class="sat s4" />
          </div>
        </div>
        <span class="visual-label">SAKURAYAE / NOTES</span>
        <span class="visual-foot">STREAMING UI · AGENT WORKFLOW · RAG</span>
      </div>
    </section>

    <section class="latest container reveal">
      <div class="section-head">
        <div>
          <p class="eyebrow is-pink">LATEST</p>
          <h2>最近写的。</h2>
        </div>
        <RouterLink class="link-arrow" to="/articles">全部笔记 <span>→</span></RouterLink>
      </div>

      <div class="card-grid">
        <ArticleCard
          v-for="(article, index) in articles"
          :key="article.slug"
          :article="article"
          :index="index"
        />
      </div>
    </section>

    <section class="fields container reveal">
      <div class="section-rule">WHAT I WRITE</div>

      <div class="fields-grid">
        <article class="field">
          <span class="field-no">01</span>
          <h3>流式交互</h3>
          <p>token 到了怎么画、怎么不卡、怎么让用户知道“还在跑”。</p>
          <span class="field-tags">SSE · rAF · 虚拟列表</span>
        </article>
        <article class="field">
          <span class="field-no">02</span>
          <h3>Agent 工作流</h3>
          <p>把一次黑盒执行拆成前端能渲染、能干预、能回放的状态机。</p>
          <span class="field-tags">事件流 · 状态机 · 审批</span>
        </article>
        <article class="field">
          <span class="field-no">03</span>
          <h3>工程复盘</h3>
          <p>性能数字、踩坑、取舍。哪些是必要的，哪些是过度设计。</p>
          <span class="field-tags">Vue · 性能 · 边界</span>
        </article>
      </div>

      <p class="fields-note">
        不写：工具清单、模型评测、没有项目上下文的“最佳实践”。
      </p>
    </section>

    <section class="closing container reveal">
      <div class="closing-inner">
        <div>
          <p class="eyebrow is-mint">MORE</p>
          <h2>想看实际做出来的东西？</h2>
          <p>笔记是拆解，作品集是成品。三个可交互 demo，点开就能用。</p>
        </div>
        <div class="closing-actions">
          <a class="btn btn-primary" :href="PORTFOLIO">
            打开作品集 <span aria-hidden="true">↗</span>
          </a>
          <a class="btn btn-ghost" :href="HUB">回个人主页</a>
        </div>
        <span class="closing-ghost" aria-hidden="true">NOTES</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.blog-home {
  overflow: clip;
}

/* hero ------------------------------------------------------------- */

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 48px;
  align-items: center;
  min-height: min(620px, calc(100vh - 74px));
  padding-top: clamp(40px, 6vw, 72px);
  padding-bottom: clamp(40px, 5vw, 60px);
}

.hero-copy h1 {
  margin-top: 24px;
  font-size: clamp(2.5rem, 4.9vw, 4.65rem);
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: -0.055em;
}

.hero-copy h1 .serif-accent {
  display: inline-block;
  margin-top: 4px;
  font-size: clamp(1.9rem, 3.7vw, 3.55rem);
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.lede {
  max-width: 540px;
  margin-top: 26px;
  color: var(--muted);
  font-size: clamp(14.5px, 1.3vw, 16.5px);
  line-height: 1.9;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 34px;
}

.hero-actions .btn span {
  color: inherit;
  font-size: 12px;
}

.hero-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 44px;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.16em;
}

.meta-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--line-strong);
}

/* orbit ------------------------------------------------------------ */

.hero-visual {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 480px;
}

.orbit-halo {
  position: absolute;
  width: 92%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(110 168 255 / 12%), transparent 64%);
  filter: blur(26px);
}

.orbit {
  position: relative;
  display: grid;
  place-items: center;
  width: min(430px, 88%);
  aspect-ratio: 1;
}

.ring {
  position: absolute;
  border: 1px solid var(--line);
  border-radius: 50%;
}

.r1 {
  inset: 0;
  border-color: rgb(110 168 255 / 22%);
}

.r2 {
  inset: 12%;
  border-color: rgb(255 255 255 / 10%);
  border-style: dashed;
  animation: spin 46s linear infinite;
}

.r3 {
  inset: 27%;
  border-color: rgb(255 121 176 / 20%);
}

.core {
  display: grid;
  place-items: center;
  width: 62px;
  height: 62px;
  border: 1px solid rgb(110 168 255 / 30%);
  border-radius: 50%;
  background: radial-gradient(circle, rgb(110 168 255 / 24%), transparent 72%);
  box-shadow: 0 0 60px rgb(110 168 255 / 25%);
  color: var(--blue);
  font-size: 22px;
}

.spin {
  position: absolute;
  inset: 0;
  animation: spin 34s linear infinite;
}

.sat {
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  box-shadow: 0 0 14px currentColor;
}

.s1 {
  top: 6%;
  left: 48%;
  color: var(--blue);
  background: var(--blue);
}

.s2 {
  top: 54%;
  right: 1%;
  color: var(--pink);
  background: var(--pink);
}

.s3 {
  bottom: 7%;
  left: 28%;
  color: var(--mint);
  background: var(--mint);
}

.s4 {
  top: 30%;
  left: 8%;
  width: 5px;
  height: 5px;
  color: var(--blue);
  background: var(--blue);
  opacity: 0.5;
}

.visual-label {
  position: absolute;
  top: 50%;
  right: 0;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.22em;
  transform: translateY(-50%) rotate(180deg);
  writing-mode: vertical-rl;
}

.visual-foot {
  position: absolute;
  right: 4%;
  bottom: 3%;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.14em;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* latest ----------------------------------------------------------- */

.latest {
  padding-top: clamp(30px, 4vw, 48px);
  padding-bottom: clamp(50px, 7vw, 84px);
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 26px;
}

.section-head h2 {
  margin-top: 12px;
  font-size: clamp(1.7rem, 3vw, 2.3rem);
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

/* fields ----------------------------------------------------------- */

.fields {
  padding-top: 8px;
  padding-bottom: clamp(56px, 8vw, 96px);
}

.fields-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.field {
  padding: 26px 24px 24px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: linear-gradient(180deg, rgb(255 255 255 / 2.6%), transparent);
}

.field-no {
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.16em;
}

.field h3 {
  margin-top: 18px;
  font-size: 1.08rem;
  font-weight: 600;
}

.field p {
  margin-top: 9px;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.8;
}

.field-tags {
  display: block;
  margin-top: 18px;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.fields-note {
  margin-top: 22px;
  color: var(--dim);
  font-size: 11px;
  font-style: italic;
}

/* closing ---------------------------------------------------------- */

.closing {
  padding-bottom: clamp(20px, 4vw, 40px);
}

.closing-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
  overflow: hidden;
  padding: clamp(30px, 5vw, 52px);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background:
    radial-gradient(600px 300px at 85% 0%, rgb(110 168 255 / 12%), transparent 60%),
    linear-gradient(180deg, rgb(255 255 255 / 3%), transparent);
}

.closing-inner h2 {
  margin-top: 14px;
  font-size: clamp(1.6rem, 3vw, 2.4rem);
}

.closing-inner p {
  margin-top: 12px;
  color: var(--muted);
  font-size: 13.5px;
}

.closing-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  flex: none;
}

.closing-ghost {
  position: absolute;
  right: 2%;
  bottom: -58px;
  color: rgb(255 255 255 / 3.5%);
  font-family: var(--sans);
  font-size: clamp(6rem, 17vw, 13rem);
  font-weight: 800;
  letter-spacing: -0.06em;
  line-height: 0.8;
  pointer-events: none;
}

@media (max-width: 960px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    min-height: 0;
  }

  .hero-visual {
    min-height: 340px;
    order: 2;
  }

  .orbit {
    width: min(340px, 82%);
  }

  .visual-label {
    display: none;
  }

  .card-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .fields-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .closing-inner {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 720px) {
  .hero {
    padding-top: 28px;
  }

  .hero-copy h1 {
    font-size: clamp(2.3rem, 11vw, 3rem);
  }

  .hero-meta {
    flex-wrap: wrap;
    row-gap: 6px;
    margin-top: 30px;
  }

  .hero-visual {
    min-height: 280px;
  }

  .orbit {
    width: min(280px, 78%);
  }

  .core {
    width: 50px;
    height: 50px;
    font-size: 18px;
  }

  .visual-foot {
    display: none;
  }

  .section-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .closing-inner {
    padding: 26px 22px;
  }
}

@media (max-width: 380px) {
  .hero-copy h1 .serif-accent {
    font-size: 1.68rem;
  }
}
</style>
