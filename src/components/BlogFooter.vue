<script setup lang="ts">
const HUB = 'https://sakurayae2.github.io/'
const PORTFOLIO = 'https://sakurayae2.github.io/ai-work/'
const GITHUB = 'https://github.com/Sakurayae2'

function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="blog-footer">
    <div class="container">
      <div class="foot-top">
        <div class="foot-brand">
          <p class="foot-name"><span aria-hidden="true">✦</span> Sakurayae</p>
          <p class="foot-note">把做过的 demo，拆成能讲清楚的笔记。</p>
        </div>

        <nav class="foot-nav" aria-label="页脚导航">
          <a :href="HUB">个人主页 <span>↗</span></a>
          <a :href="PORTFOLIO">作品集 <span>↗</span></a>
          <RouterLink to="/articles">全部笔记 <span>→</span></RouterLink>
          <a :href="GITHUB">GitHub <span>↗</span></a>
        </nav>
      </div>

      <div class="foot-bottom">
        <span>© 2026 Sakurayae</span>
        <span class="foot-build">Vue 3 · Vite · handwritten</span>
        <button type="button" class="to-top" @click="toTop">回到顶部 ↑</button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.blog-footer {
  position: relative;
  margin-top: clamp(80px, 12vw, 150px);
  border-top: 1px solid var(--line);
  background: linear-gradient(180deg, transparent, rgb(110 168 255 / 3%));
}

.foot-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 40px;
  padding: 54px 0 46px;
}

.foot-name {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.foot-name span {
  color: var(--blue);
  text-shadow: 0 0 16px rgb(110 168 255 / 55%);
}

.foot-note {
  margin-top: 12px;
  color: var(--dim);
  font-size: 13px;
}

.foot-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(120px, auto));
  gap: 12px 38px;
}

.foot-nav a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 12.5px;
  transition: color 0.2s var(--ease);
}

.foot-nav a span {
  color: var(--dim);
  font-size: 10px;
  transition: color 0.2s var(--ease);
}

.foot-nav a:hover,
.foot-nav a:hover span {
  color: var(--blue);
}

.foot-bottom {
  display: flex;
  align-items: center;
  gap: 26px;
  padding: 20px 0 34px;
  border-top: 1px solid var(--line);
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.foot-build {
  margin-left: auto;
}

.to-top {
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  transition: color 0.2s var(--ease);
}

.to-top:hover {
  color: var(--blue);
}

@media (max-width: 720px) {
  .foot-top {
    flex-direction: column;
    padding: 40px 0 34px;
  }

  .foot-nav {
    width: 100%;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px 20px;
  }

  .foot-bottom {
    flex-wrap: wrap;
    gap: 10px 18px;
    padding-bottom: 28px;
  }

  .foot-build {
    margin-left: 0;
    order: 3;
    width: 100%;
  }
}
</style>
