<script setup lang="ts">
import type { Article } from '../data/articles'

const props = withDefaults(
  defineProps<{
    article: Article
    index?: number
    variant?: 'feature' | 'row'
  }>(),
  { index: 0, variant: 'feature' },
)

const indexLabel = String(props.index + 1).padStart(2, '0')
</script>

<template>
  <RouterLink
    :to="`/articles/${article.slug}`"
    class="article-card"
    :class="[`tone-${article.tone}`, `is-${variant}`]"
  >
    <span class="card-index" aria-hidden="true">{{ indexLabel }}</span>

    <div class="card-main">
      <div class="card-kicker">
        <span>{{ article.kicker }}</span>
        <span class="dot" aria-hidden="true" />
        <span>{{ article.reading }} READ</span>
      </div>
      <h3>{{ article.title }}</h3>
      <p class="card-summary">{{ article.summary }}</p>
      <div class="card-tags">
        <span v-for="tag in article.tags" :key="tag" class="tag">{{ tag }}</span>
      </div>
    </div>

    <span v-if="variant === 'row'" class="row-date">{{ article.dateLabel }}</span>
    <span class="card-arrow" aria-hidden="true">↗</span>
  </RouterLink>
</template>

<style scoped>
.article-card {
  --accent: var(--blue);
  position: relative;
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) 42px;
  gap: 22px;
  align-items: start;
  overflow: hidden;
  padding: 28px 26px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background:
    radial-gradient(520px 240px at 88% -10%, rgb(110 168 255 / 7%), transparent 60%),
    linear-gradient(180deg, rgb(255 255 255 / 3%), transparent);
  transition:
    transform 0.4s var(--ease),
    border-color 0.4s var(--ease),
    background 0.4s var(--ease);
}

.article-card.tone-pink {
  --accent: var(--pink);
  background:
    radial-gradient(520px 240px at 88% -10%, rgb(255 121 176 / 7%), transparent 60%),
    linear-gradient(180deg, rgb(255 255 255 / 3%), transparent);
}

.article-card::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--accent), transparent);
  opacity: 0;
  transition: opacity 0.4s var(--ease);
}

.article-card:hover {
  border-color: color-mix(in srgb, var(--accent) 38%, var(--line));
  transform: translateY(-4px);
}

.article-card:hover::before {
  opacity: 1;
}

.card-index {
  padding-top: 3px;
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.16em;
}

.card-kicker {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  color: var(--accent);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.card-kicker .dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--line-strong);
}

.card-main h3 {
  margin-top: 13px;
  font-size: clamp(1.25rem, 2.1vw, 1.6rem);
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.35;
  transition: color 0.2s var(--ease);
}

.article-card:hover .card-main h3 {
  color: var(--accent);
}

.card-summary {
  display: -webkit-box;
  margin-top: 10px;
  overflow: hidden;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.75;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 18px;
}

.card-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--line);
  border-radius: 50%;
  color: var(--dim);
  font-size: 13px;
  transition:
    color 0.3s var(--ease),
    border-color 0.3s var(--ease),
    transform 0.3s var(--ease);
}

.article-card:hover .card-arrow {
  border-color: var(--accent);
  color: var(--accent);
  transform: rotate(45deg);
}

.row-date {
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.1em;
  white-space: nowrap;
}

/* archive row */
.is-row {
  grid-template-columns: 42px minmax(0, 1fr) 92px 38px;
  align-items: center;
  padding: 22px 24px;
  border-radius: 14px;
}

.is-row .card-index {
  padding-top: 0;
}

.is-row .card-main h3 {
  margin-top: 0;
  font-size: clamp(1.05rem, 1.7vw, 1.3rem);
}

.is-row .card-summary {
  margin-top: 6px;
  -webkit-line-clamp: 1;
}

.is-row .card-tags {
  margin-top: 12px;
}

.is-row .card-arrow {
  width: 30px;
  height: 30px;
}

@media (max-width: 720px) {
  .article-card {
    grid-template-columns: minmax(0, 1fr) 34px;
    gap: 16px;
    padding: 22px 20px;
  }

  .card-index {
    position: absolute;
    top: 22px;
    right: 20px;
    padding-top: 0;
  }

  .card-main h3 {
    padding-right: 30px;
    font-size: 1.18rem;
  }

  .card-summary {
    -webkit-line-clamp: 3;
  }

  .is-row {
    grid-template-columns: minmax(0, 1fr) 30px;
    align-items: start;
    padding: 20px;
  }

  .row-date {
    display: none;
  }

  .is-row .card-index {
    display: none;
  }

  .is-row .card-main h3 {
    padding-right: 0;
    font-size: 1.05rem;
  }
}
</style>
