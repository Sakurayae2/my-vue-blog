<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import ArticleCard from '../components/ArticleCard.vue'
import { articles } from '../data/articles'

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
    { threshold: 0.1 },
  )

  document.querySelectorAll('.reveal').forEach((element) => observer?.observe(element))
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="archive container">
    <header class="page-head archive-head">
      <div>
        <p class="eyebrow">ARCHIVE · 2026</p>
        <h1>
          所有笔记。<span class="count" aria-hidden="true">02</span>
        </h1>
        <p class="lede">
          目前只写做完的项目。每一篇都对应一个能点开的 demo，数字和代码都来自实现，不是转述。
        </p>
      </div>

      <div class="archive-meta">
        <div>
          <span>ENTRIES</span>
          <strong>02</strong>
        </div>
        <div>
          <span>UPDATED</span>
          <strong>2026.12</strong>
        </div>
        <div>
          <span>TOPICS</span>
          <strong>3</strong>
        </div>
      </div>
    </header>

    <div class="section-rule">ALL ENTRIES</div>

    <div class="archive-list">
      <ArticleCard
        v-for="(article, index) in articles"
        :key="article.slug"
        class="reveal"
        :article="article"
        :index="index"
        variant="row"
      />
    </div>

    <div class="archive-foot reveal">
      <p>
        <span class="eyebrow is-mint">NEXT</span>
        下一篇会写 RAG 检索页：把“检索到了什么”变成用户能看懂的界面。
      </p>
      <RouterLink class="link-arrow" to="/about">这个博客怎么搭的 <span>→</span></RouterLink>
    </div>
  </div>
</template>

<style scoped>
.archive {
  padding-bottom: 40px;
}

.archive-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 48px;
}

.archive-head h1 {
  font-size: clamp(2.8rem, 6.4vw, 5.4rem);
}

.count {
  display: inline-block;
  margin-left: 14px;
  color: var(--blue);
  font-family: var(--serif);
  font-size: 0.38em;
  font-style: italic;
  font-weight: 500;
  vertical-align: super;
  letter-spacing: 0;
}

.archive-meta {
  display: flex;
  gap: 30px;
  padding-bottom: 8px;
  flex: none;
}

.archive-meta div {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.archive-meta span {
  color: var(--dim);
  font-family: var(--mono);
  font-size: 8.5px;
  letter-spacing: 0.16em;
}

.archive-meta strong {
  color: var(--text);
  font-family: var(--mono);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.04em;
}

.archive-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 20px;
}

.archive-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  margin-top: 34px;
  padding: 24px 26px;
  border: 1px dashed var(--line-strong);
  border-radius: 14px;
  background: rgb(255 255 255 / 2%);
}

.archive-foot p {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--muted);
  font-size: 12.5px;
}

.archive-foot .eyebrow {
  gap: 0;
}

.archive-foot .eyebrow::before {
  display: none;
}

@media (max-width: 820px) {
  .archive-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 26px;
  }

  .archive-meta {
    width: 100%;
    justify-content: space-between;
    padding-top: 20px;
    border-top: 1px solid var(--line);
  }

  .archive-foot {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
