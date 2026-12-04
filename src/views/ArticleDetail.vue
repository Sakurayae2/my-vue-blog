<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getAdjacent, getArticle } from '../data/articles'

const route = useRoute()
const article = computed(() => getArticle(String(route.params.slug ?? '')))
const adjacent = computed(() => getAdjacent(String(route.params.slug ?? '')))

const toc = computed(
  () =>
    article.value?.body
      .map((block, index) => ({ block, index }))
      .filter((item) => item.block.kind === 'h2')
      .map((item) => ({
        index: item.index,
        text: item.block.kind === 'h2' ? item.block.text : '',
      })) ?? [],
)

const progress = ref(0)
const activeSection = ref('')
const copiedIndex = ref(-1)
let ticking = false
let sectionObserver: IntersectionObserver | null = null
let copyTimer = 0

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight
  progress.value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
}

function onScroll() {
  if (ticking) return
  ticking = true
  window.requestAnimationFrame(() => {
    updateProgress()
    ticking = false
  })
}

function setupSectionObserver() {
  sectionObserver?.disconnect()
  const elements = document.querySelectorAll<HTMLElement>('[id^="sec-"]')
  if (!elements.length) return

  sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activeSection.value = entry.target.id
      }
    },
    { rootMargin: '-96px 0px -68% 0px', threshold: 0 },
  )

  elements.forEach((element) => sectionObserver?.observe(element))
}

function scrollToSection(index: number) {
  document.getElementById(`sec-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function copyCode(text: string, index: number) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    document.execCommand('copy')
    area.remove()
  }

  copiedIndex.value = index
  window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => {
    copiedIndex.value = -1
  }, 1600)
}

onMounted(async () => {
  window.addEventListener('scroll', onScroll, { passive: true })
  updateProgress()
  await nextTick()
  setupSectionObserver()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  sectionObserver?.disconnect()
  window.clearTimeout(copyTimer)
  document.title = 'Sakurayae · 前端笔记'
})

watch(
  article,
  (value) => {
    document.title = value ? `${value.title} · Sakurayae` : 'Sakurayae · 前端笔记'
  },
  { immediate: true },
)

watch(
  () => route.params.slug,
  async () => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    copiedIndex.value = -1
    updateProgress()
    await nextTick()
    setupSectionObserver()
  },
)
</script>

<template>
  <div v-if="article" class="article-page">
    <div class="read-progress" aria-hidden="true">
      <i :style="{ transform: `scaleX(${progress})` }" />
    </div>

    <article>
      <header class="container article-head">
        <nav class="crumbs" aria-label="面包屑">
          <RouterLink to="/">笔记</RouterLink>
          <span aria-hidden="true">/</span>
          <RouterLink to="/articles">全部</RouterLink>
          <span aria-hidden="true">/</span>
          <span class="current">{{ article.kicker }}</span>
        </nav>

        <p class="eyebrow" :class="`is-${article.tone === 'pink' ? 'pink' : 'blue'}`">
          {{ article.kicker }}
        </p>

        <h1>{{ article.title }}</h1>
        <p class="lede">{{ article.summary }}</p>

        <div class="article-meta">
          <span>{{ article.dateLabel }}</span>
          <span class="dot" aria-hidden="true" />
          <span>{{ article.reading }} READ</span>
          <span class="meta-tags">
            <span v-for="tag in article.tags" :key="tag" class="tag">{{ tag }}</span>
          </span>
        </div>

        <div class="head-actions">
          <a class="btn btn-primary" :href="article.demo.href">
            打开 {{ article.demo.name }} <span aria-hidden="true">↗</span>
          </a>
          <RouterLink class="btn btn-ghost" to="/articles">全部笔记</RouterLink>
        </div>
      </header>

      <div class="container article-layout">
        <aside v-if="toc.length" class="toc">
          <p class="toc-label">ON THIS PAGE</p>
          <a
            v-for="item in toc"
            :key="item.index"
            :href="`#sec-${item.index}`"
            :class="{ 'is-active': activeSection === `sec-${item.index}` }"
            @click.prevent="scrollToSection(item.index)"
          >
            {{ item.text }}
          </a>
        </aside>

        <div class="prose">
          <template v-for="(block, index) in article.body" :key="index">
            <h2 v-if="block.kind === 'h2'" :id="`sec-${index}`">{{ block.text }}</h2>
            <h3 v-else-if="block.kind === 'h3'">{{ block.text }}</h3>
            <p v-else-if="block.kind === 'p'" v-html="block.html" />

            <ul v-else-if="block.kind === 'ul'">
              <li v-for="item in block.items" :key="item">{{ item }}</li>
            </ul>
            <ol v-else-if="block.kind === 'ol'">
              <li v-for="item in block.items" :key="item">{{ item }}</li>
            </ol>

            <div v-else-if="block.kind === 'code'" class="code-block">
              <div class="code-head">
                <span>{{ block.lang }}</span>
                <button
                  type="button"
                  class="code-copy"
                  :aria-label="`复制 ${block.lang} 代码`"
                  @click="copyCode(block.code, index)"
                >
                  {{ copiedIndex === index ? '已复制' : '复制' }}
                </button>
              </div>
              <pre><code>{{ block.code }}</code></pre>
            </div>

            <blockquote v-else-if="block.kind === 'quote'">{{ block.text }}</blockquote>

            <div
              v-else-if="block.kind === 'callout'"
              class="callout"
              :class="`is-${block.tone ?? 'blue'}`"
            >
              <span class="callout-title">{{ block.title }}</span>
              <p v-html="block.html" />
            </div>

            <table v-else-if="block.kind === 'table'">
              <thead>
                <tr>
                  <th v-for="head in block.head" :key="head">{{ head }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, rowIndex) in block.rows" :key="rowIndex">
                  <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
                </tr>
              </tbody>
            </table>
          </template>
        </div>
      </div>

      <footer class="container article-foot">
        <div class="demo-cta">
          <div>
            <p class="eyebrow is-mint">TRY IT</p>
            <h2>别只看，点开跑一遍。</h2>
            <p>文中所有数字都来自这个 demo，打开就能交互，不用配置 Key。</p>
          </div>
          <a class="btn btn-primary" :href="article.demo.href">
            打开 {{ article.demo.name }} <span aria-hidden="true">↗</span>
          </a>
        </div>

        <nav class="adjacent" aria-label="上一篇 / 下一篇">
          <RouterLink
            v-if="adjacent.prev"
            class="adjacent-item"
            :to="`/articles/${adjacent.prev.slug}`"
          >
            <span>← 上一篇</span>
            <strong>{{ adjacent.prev.title }}</strong>
          </RouterLink>
          <span v-else class="adjacent-empty" />

          <RouterLink
            v-if="adjacent.next"
            class="adjacent-item is-next"
            :to="`/articles/${adjacent.next.slug}`"
          >
            <span>下一篇 →</span>
            <strong>{{ adjacent.next.title }}</strong>
          </RouterLink>
        </nav>

        <RouterLink class="back-all" to="/articles">← 返回全部笔记</RouterLink>
      </footer>
    </article>
  </div>

  <div v-else class="container missing">
    <p class="eyebrow is-pink">404 / NOT FOUND</p>
    <h1>这篇还没写。</h1>
    <p class="lede">链接可能拼错了，或者文章还没发布。先回笔记首页看看。</p>
    <div class="missing-actions">
      <RouterLink class="btn btn-primary" to="/">回笔记首页</RouterLink>
      <RouterLink class="btn btn-ghost" to="/articles">全部笔记</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.article-page {
  position: relative;
}

.read-progress {
  position: fixed;
  inset: 0 0 auto;
  z-index: 80;
  height: 2px;
  background: rgb(255 255 255 / 4%);
}

.read-progress i {
  display: block;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, var(--blue), var(--pink), var(--mint));
  transform-origin: left center;
  will-change: transform;
}

.article-head {
  padding-top: clamp(40px, 6vw, 66px);
  padding-bottom: clamp(38px, 5vw, 56px);
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.1em;
}

.crumbs a {
  color: var(--muted);
  transition: color 0.2s var(--ease);
}

.crumbs a:hover {
  color: var(--blue);
}

.crumbs .current {
  color: var(--blue);
}

.article-head .eyebrow {
  margin-top: 30px;
}

.article-head h1 {
  max-width: 940px;
  margin-top: 20px;
  font-size: clamp(2.15rem, 4.6vw, 3.9rem);
  font-weight: 700;
  line-height: 1.24;
  letter-spacing: -0.045em;
  text-wrap: balance;
  word-break: auto-phrase;
}

.article-head .lede {
  max-width: 720px;
  margin-top: 20px;
  color: var(--muted);
  font-size: clamp(14.5px, 1.3vw, 16.5px);
  line-height: 1.85;
}

.article-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.08em;
}

.article-meta .dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--line-strong);
}

.meta-tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
}

.article-meta .tag {
  margin-left: 2px;
}

.head-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 30px;
}

.head-actions .btn span {
  font-size: 12px;
}

.article-layout {
  display: grid;
  grid-template-columns: 190px minmax(0, 760px);
  gap: clamp(28px, 5vw, 72px);
  align-items: start;
  padding-bottom: clamp(50px, 7vw, 80px);
}

.toc {
  position: sticky;
  top: 108px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 4px;
}

.toc-label {
  margin-bottom: 12px;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.18em;
}

.toc a {
  padding: 7px 0 7px 12px;
  border-left: 1px solid var(--line);
  color: var(--dim);
  font-size: 11.5px;
  line-height: 1.5;
  transition:
    color 0.2s var(--ease),
    border-color 0.2s var(--ease);
}

.toc a:hover {
  color: var(--muted);
}

.toc a.is-active {
  border-left-color: var(--blue);
  color: var(--blue);
}

.article-foot {
  padding-top: 10px;
}

.demo-cta {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 30px;
  padding: 30px 32px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background:
    radial-gradient(520px 240px at 90% 0%, rgb(125 240 207 / 9%), transparent 60%),
    linear-gradient(180deg, rgb(255 255 255 / 3%), transparent);
}

.demo-cta h2 {
  margin-top: 12px;
  font-size: clamp(1.4rem, 2.5vw, 1.9rem);
}

.demo-cta p:last-child {
  margin-top: 10px;
  color: var(--muted);
  font-size: 12.5px;
}

.demo-cta .btn {
  flex: none;
}

.adjacent {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 26px;
}

.adjacent-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px 22px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: rgb(255 255 255 / 2%);
  transition:
    border-color 0.25s var(--ease),
    background 0.25s var(--ease);
}

.adjacent-item:hover {
  border-color: var(--line-strong);
  background: rgb(110 168 255 / 5%);
}

.adjacent-item span {
  color: var(--dim);
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.12em;
}

.adjacent-item strong {
  color: var(--text);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
}

.adjacent-item.is-next {
  text-align: right;
  align-items: flex-end;
}

.adjacent-empty {
  display: block;
}

.back-all {
  display: inline-block;
  margin-top: 30px;
  color: var(--dim);
  font-size: 12px;
  transition: color 0.2s var(--ease);
}

.back-all:hover {
  color: var(--blue);
}

.missing {
  padding-top: 100px;
  padding-bottom: 120px;
}

.missing h1 {
  margin-top: 22px;
  font-size: clamp(2.4rem, 5vw, 4rem);
}

.missing .lede {
  max-width: 520px;
  margin-top: 18px;
  color: var(--muted);
}

.missing-actions {
  display: flex;
  gap: 10px;
  margin-top: 30px;
}

@media (max-width: 1000px) {
  .article-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .toc {
    display: none;
  }
}

@media (max-width: 720px) {
  .article-head {
    padding-top: 34px;
  }

  .article-head h1 {
    font-size: clamp(1.9rem, 8vw, 2.5rem);
  }

  .article-meta {
    row-gap: 9px;
  }

  .meta-tags {
    flex-basis: 100%;
  }

  .demo-cta {
    flex-direction: column;
    align-items: flex-start;
    padding: 24px 22px;
  }

  .adjacent {
    grid-template-columns: minmax(0, 1fr);
  }

  .adjacent-item.is-next {
    text-align: left;
    align-items: flex-start;
  }
}
</style>
