<script setup lang="ts">
defineProps<{
  title?: string
  subtitle?: string
  image?: string
}>()
</script>

<template>
  <section class="hero" :style="image ? `background-image:url('${image}')` : ''">
    <div class="mask"></div>
    <div class="inner container">
      <h1>{{ title || 'Articles' }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
      <!-- 🔽 新增：允许页面把 LOGO、按钮等元素插进横幅 -->
      <slot />
    </div>
  </section>
</template>

<style scoped>
.hero{
  position: relative; min-height: 220px; display:flex; align-items:center;
  background: #0ea5e9; background-size: cover; background-position: center;
}
.mask{
  position:absolute; inset:0;
  background: linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.25));
}
.inner{ position:relative; color:#fff; }
h1{ font-size: clamp(22px, 4vw, 40px); margin: 8px 0; }
p{ opacity: .92; max-width: 720px; }
@media (max-width: 640px){ .hero{ min-height: 160px; } }
</style>