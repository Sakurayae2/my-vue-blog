<script setup lang="ts">
import BlogFooter from './components/BlogFooter.vue'
import BlogHeader from './components/BlogHeader.vue'

function skipToMain() {
  const main = document.getElementById('main')
  main?.focus()
  main?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="site-shell">
    <a class="skip-link" href="#main" @click.prevent="skipToMain">跳到正文</a>

    <div class="bg-grid" aria-hidden="true" />
    <div class="bg-glow" aria-hidden="true" />
    <div class="grain" aria-hidden="true" />

    <BlogHeader />

    <main id="main" class="site-main" tabindex="-1">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <BlogFooter />
  </div>
</template>
