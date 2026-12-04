<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const HUB = 'https://sakurayae2.github.io/'
const PORTFOLIO = 'https://sakurayae2.github.io/ai-work/'

const route = useRoute()
const menuOpen = ref(false)
const scrolled = ref(false)
let previousOverflow = ''

function onScroll() {
  scrolled.value = window.scrollY > 12
}

function closeMenu() {
  menuOpen.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeMenu()
}

watch(menuOpen, (open) => {
  if (open) {
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = previousOverflow
  }
})

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = previousOverflow
})
</script>

<template>
  <header class="blog-header" :class="{ 'is-scrolled': scrolled }">
    <div class="header-inner">
      <RouterLink class="brand" to="/" aria-label="Sakurayae 笔记首页" @click="closeMenu">
        <span class="brand-mark" aria-hidden="true">✦</span>
        <span class="brand-name">Sakurayae</span>
        <span class="brand-tag">NOTES</span>
      </RouterLink>

      <nav class="desktop-nav" aria-label="站内导航">
        <RouterLink to="/" :class="{ 'is-active': route.path === '/' }">笔记</RouterLink>
        <RouterLink to="/articles" :class="{ 'is-active': route.path.startsWith('/articles') }">
          文章
        </RouterLink>
        <RouterLink to="/about" :class="{ 'is-active': route.path === '/about' }">关于</RouterLink>
      </nav>

      <div class="header-actions">
        <a class="ext" :href="HUB">
          主页 <span aria-hidden="true">↗</span>
        </a>
        <a class="ext" :href="PORTFOLIO">
          作品集 <span aria-hidden="true">↗</span>
        </a>
        <button
          class="menu-btn"
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="blog-mobile-menu"
          :aria-label="menuOpen ? '关闭菜单' : '打开菜单'"
          @click="menuOpen = !menuOpen"
        >
          <span class="menu-label">{{ menuOpen ? '关闭' : '菜单' }}</span>
          <span class="menu-icon" :class="{ 'is-x': menuOpen }" aria-hidden="true">
            <i /><i />
          </span>
        </button>
      </div>
    </div>

    <Transition name="panel">
      <div v-if="menuOpen" id="blog-mobile-menu" class="mobile-panel">
        <nav class="mobile-nav" aria-label="移动端导航">
          <RouterLink to="/" @click="closeMenu">
            <span>01</span>笔记
          </RouterLink>
          <RouterLink to="/articles" @click="closeMenu">
            <span>02</span>文章
          </RouterLink>
          <RouterLink to="/about" @click="closeMenu">
            <span>03</span>关于
          </RouterLink>
          <a :href="HUB" @click="closeMenu"><span>04</span>个人主页 ↗</a>
          <a :href="PORTFOLIO" @click="closeMenu"><span>05</span>作品集 ↗</a>
        </nav>
        <p class="panel-meta">Sakurayae · NOTES / 2026</p>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.blog-header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 70;
  border-bottom: 1px solid transparent;
  transition:
    background 0.3s var(--ease),
    border-color 0.3s var(--ease),
    backdrop-filter 0.3s var(--ease);
}

.blog-header.is-scrolled {
  border-bottom-color: var(--line);
  background: rgb(5 6 10 / 78%);
  backdrop-filter: blur(18px) saturate(140%);
}

.header-inner {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  width: min(var(--max), calc(100% - 48px));
  height: 74px;
  margin: 0 auto;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  justify-self: start;
}

.brand-mark {
  color: var(--blue);
  font-size: 17px;
  line-height: 1;
  text-shadow: 0 0 18px rgb(110 168 255 / 65%);
}

.brand-name {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.brand-tag {
  padding: 2px 7px;
  border: 1px solid var(--line);
  border-radius: 4px;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 8.5px;
  letter-spacing: 0.14em;
}

.desktop-nav {
  display: flex;
  align-items: center;
  gap: 38px;
  justify-self: center;
}

.desktop-nav a {
  position: relative;
  padding: 6px 0;
  color: var(--muted);
  font-size: 13px;
  letter-spacing: 0.02em;
  transition: color 0.2s var(--ease);
}

.desktop-nav a:hover,
.desktop-nav a.is-active {
  color: var(--text);
}

.desktop-nav a.is-active::before {
  content: "";
  position: absolute;
  top: -1px;
  left: 50%;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--blue);
  transform: translateX(-50%);
  box-shadow: 0 0 8px var(--blue);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-self: end;
}

.ext {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  font-size: 11.5px;
  transition:
    color 0.2s var(--ease),
    border-color 0.2s var(--ease),
    transform 0.2s var(--ease);
}

.ext span {
  color: var(--blue);
  font-size: 10px;
}

.ext:hover {
  border-color: var(--line-strong);
  color: var(--text);
  transform: translateY(-1px);
}

.menu-btn {
  display: none;
  align-items: center;
  gap: 10px;
  height: 36px;
  padding: 0 8px 0 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.14em;
}

.menu-icon {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  gap: 4px;
  width: 18px;
}

.menu-icon i {
  display: block;
  height: 1px;
  background: currentColor;
  transition: transform 0.3s var(--ease);
}

.menu-icon i:last-child {
  width: 70%;
  margin-left: auto;
}

.menu-icon.is-x i:first-child {
  transform: translateY(2.5px) rotate(45deg);
}

.menu-icon.is-x i:last-child {
  width: 100%;
  transform: translateY(-2.5px) rotate(-45deg);
}

.mobile-panel {
  position: fixed;
  inset: 74px 0 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 36px 24px 30px;
  background: #05060a;
}

.mobile-nav {
  display: flex;
  flex-direction: column;
}

.mobile-nav a {
  display: flex;
  align-items: baseline;
  gap: 18px;
  padding: 20px 0;
  border-bottom: 1px solid var(--line);
  color: var(--text);
  font-size: clamp(1.7rem, 8vw, 2.3rem);
  font-weight: 600;
  letter-spacing: -0.04em;
}

.mobile-nav a span {
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 400;
  letter-spacing: 0.14em;
}

.panel-meta {
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.panel-enter-active,
.panel-leave-active {
  transition:
    opacity 0.25s var(--ease),
    transform 0.35s var(--ease);
}

.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

@media (max-width: 920px) {
  .desktop-nav,
  .ext {
    display: none;
  }

  .header-inner {
    grid-template-columns: 1fr auto;
  }

  .menu-btn {
    display: inline-flex;
  }
}

@media (max-width: 720px) {
  .header-inner {
    width: calc(100% - 32px);
    height: 64px;
  }

  .mobile-panel {
    inset: 64px 0 0;
  }

  .brand-tag {
    display: none;
  }
}
</style>
