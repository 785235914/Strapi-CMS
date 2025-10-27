<!-- <script setup lang="ts">
type Article = {
  id: number
  documentId: string
  title: string
  description?: string
  slug: string
  updatedAt: string
  publishedAt: string | null
  cover?: any
}

const config = useRuntimeConfig()
const { enabled } = usePreviewMode()
const status = computed(() => (enabled.value ? 'draft' : 'published'))

const { data: response, pending, error } = await useFetch<{ data: Article[] }>(() => {
  const baseUrl = config.public.strapiUrl.replace(/\/$/, '')
  const url = `${baseUrl}/api/articles`
  const qs = new URLSearchParams()
  qs.set('status', status.value)
  qs.set('sort', 'updatedAt:desc')
  qs.set('pagination[pageSize]', '50')
  qs.set('populate', 'cover')                // 关键：取封面
  return `${url}?${qs.toString()}`
}, { key: () => `articles-${status.value}` })

const items = computed<Article[]>(() => response.value?.data ?? [])

const fallbackCover = '/ui/index-logo.png'
function coverImage(a: Article) {
  const raw = a?.cover?.url || a?.cover?.data?.url || a?.cover?.data?.attributes?.url
  if (!raw) return fallbackCover
  return raw.startsWith('http') ? raw : `${config.public.strapiUrl.replace(/\/$/, '')}${raw}`
}
</script>

<template>
  <section class="list container">
    <header class="list-header">
      <h1>文章列表</h1>
      <span v-if="enabled" class="preview-badge">【预览模式】</span>
    </header>

    <div v-if="pending" class="state">加载中…</div>
    <div v-else-if="error" class="state error">加载失败：{{ (error as any)?.message }}</div>

    <ul v-else class="grid">
      <li v-for="a in items" :key="a.documentId">
        `/article/${a.slug}`
        <UiArticleCard
  :title="a.title"
  :desc="a.description"
  :href="`/article/${a.slug}`"
  :image="coverImage(a)"
  :published="!!a.publishedAt"
  :updatedAt="a.updatedAt"
/>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.container { max-width: 980px; margin: 0 auto; padding: 16px; }
.list-header { display:flex; align-items:center; gap:12px; margin: 12px 0; }
.preview-badge { color:#B45309; background:#FEF3C7; border:1px solid #F59E0B; padding:2px 8px; border-radius:6px; font-size:12px; }
.state { color:#666; padding:12px 0; }
.state.error { color:#B91C1C; }
.grid{ list-style:none; padding:0; margin:0; display:grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
@media (max-width: 1024px){ .grid{ grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px){ .grid{ grid-template-columns: 1fr; padding: 12px; } }
</style> -->
