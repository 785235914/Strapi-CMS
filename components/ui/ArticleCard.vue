<script setup lang="ts">
defineProps<{
  title: string
  desc?: string
  href: string
  image?: string
  published?: boolean
  updatedAt?: string
}>()
</script>

<template>
  <NuxtLink :to="href" class="card">
    <div class="cover" :style="image ? `background-image:url('${image}')` : ''"></div>
    <div class="body">
      <h3 class="title">{{ title }}</h3>
      <p class="desc">{{ desc || ' ' }}</p>
      <p class="meta">
        <span class="chip" :class="published ? 'pub' : 'draft'">{{ published ? '已发布' : '草稿' }}</span>
        <span class="time" v-if="updatedAt">更新：{{ new Date(updatedAt).toLocaleString() }}</span>
      </p>
    </div>
  </NuxtLink>
</template>

<style scoped>
.card{
  display:flex; flex-direction:column; border:1px solid var(--c-border);
  border-radius: var(--radius); overflow:hidden; background:#fff;
}
.cover{
  aspect-ratio: 16/9; background: #f1f5f9 url('/ui/home-feature.png') center/cover no-repeat;
}
.body{ padding: 12px; display:flex; flex-direction:column; gap: 6px; }
.title{ font-size: 16px; font-weight: 700; margin:0; }
.desc{ color: var(--c-muted); font-size: 14px; line-height: 1.6; min-height: 44px; }
.meta{ display:flex; align-items:center; gap:8px; color: var(--c-muted); font-size: 12px; margin-top: 4px; }
.chip{ padding: 0 6px; border-radius: 6px; border:1px solid transparent; }
.chip.draft{ background:#fff7ed; border-color:#fdba74; color:#c2410c; }
.chip.pub{ background:#ecfeff; border-color:#67e8f9; color:#0e7490; }
.time{ margin-left: auto; }
</style>