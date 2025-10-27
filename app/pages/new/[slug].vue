<!-- <script setup >
// import { buildStrapiGetURL, mediaURL } from '~/utils/strapi'
// import { usePreview } from '~/composables/usePreview'

import { useRoute } from 'vue-router'
import { buildStrapiGetURL, useFetch, usePreview,mediaURL } from 'nuxt/app'

const route = useRoute()
const { enabled } = usePreview()

const { data, error } = await useFetch(() =>
  buildStrapiGetURL('/api/news', {
    'filters[slug][$eq]': String(route.params.slug),
    'populate': 'media',
  }, enabled.value)
)
const item = computed(() => data.value?.data?.[0])
</script>

<template>
  <div class="page" v-if="item">
    <img v-if="item.media" :src="mediaURL(item.media)" class="media" />
    <h1>{{ item.title }}</h1>
    <p v-if="item.subtitle" class="sub">{{ item.subtitle }}</p>
    <div v-if="item.content" v-html="item.content" class="prose"></div>
  </div>
  <div v-else>
    <p>未找到新闻</p>
  </div>
</template>

<style scoped>
.page { padding: 24px 16px; }
.media { width: 100%; height: 300px; object-fit: media; border-radius: 8px; margin-bottom: 16px; }
.sub { color: #777; margin: 6px 0 12px; }
.prose { line-height: 1.8; color: #333; }
</style> -->

<!-- ---------------------------------------------------------------------------- -->

<script setup>
import { useRoute } from 'vue-router'
import { useRuntimeConfig, useFetch, usePreviewMode, useHead } from 'nuxt/app'

const route = useRoute()
const config = useRuntimeConfig()
const slug = decodeURIComponent(String(route.params.slug ?? ''))

const { enabled } = usePreviewMode()
const status = computed(() => (enabled.value ? 'draft' : 'published'))

const { data, error, pending } = await useFetch(() => {
  const baseUrl = config.public.strapiUrl.replace(/\/$/, '')
  const url = `${baseUrl}/api/news`          // <<== 注意：你的集合类型名称
  const params = new URLSearchParams({
    'filters[slug][$eq]': slug,
    'populate': 'media', 
    'populate': 'contentMedia',                     
    'status': status.value,                   // v5
    'sort': 'updatedAt:desc'
  })
  return `${url}?${params.toString()}`
}, {
  key: () => `news-${slug}-${status.value}`,
})

// 取第一条
const item = computed(() => data.value?.data?.[0] ?? null)
console.log('item:', item.value)
console.log('news item:', item.value)

const FALLBACK_HERO = '/ui/home-logo.jpg'

const mediaUrl = computed(() => {
  const raw = item.value?.media?.[0]?.url
  if (!raw) return FALLBACK_HERO
  return raw.startsWith('http')
    ? raw
    : `${config.public.strapiUrl.replace(/\/$/, '')}${raw}`
})

// const mediaUrl = computed(() => {
//   const raw =
//     item.value?.media?.url ||
//     item.value?.media?.data?.url ||
//     item.value?.media?.data?.attributes?.url
//   if (!raw) return FALLBACK_HERO
//   return raw.startsWith('http')
//     ? raw
//     : `${config.public.strapiUrl.replace(/\/$/, '')}${raw}`
// })

useHead(() => {
  const title = item.value?.title ?? (pending.value ? '加载中…' : '未找到内容')
  const desc = item.value?.description ?? ''
  const img = mediaUrl.value
  return {
    title,
    meta: [
      { name: 'description', content: desc },
      { property: 'og:title', content: title },
      { property: 'og:description', content: desc },
      { property: 'og:image', content: img },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }
})
</script>

<template>
  <div class="page">
    <section class="hero" :style="`background-image:url('${mediaUrl}')`">
      <div class="mask"></div>
      <div class="hero-inner container">
        <h1 class="title">
          {{ item?.title || (pending ? '加载中…' : '未找到内容') }}
        </h1>
        <p class="subtitle" v-if="item?.subtitle">
          {{ item.subtitle }}
        </p>
        <span class="badge" :class="{ draft: !!enabled }" v-if="item">
          {{ enabled ? '预览：草稿' : '发布：正式' }}
        </span>
      </div>
    </section>

    <div class="container body">
      <div v-if="pending" class="state">内容加载中…</div>

      <div v-else-if="item" class="content">
        <div class="meta">
          <span class="slug">Slug：{{ item.slug }}</span>
          <span class="dot" />
          <span class="time">更新：{{ new Date(item.updatedAt).toLocaleString() }}</span>
        </div>

        <p class="desc" v-if="item.description">{{ item.description }}</p>
        <p class="desc" v-if="item.news">{{ item.news }}</p>
        <!-- 渲染 HTML（建议确保后端已做 XSS 清理） -->
        <div class="desc" v-if="item.markdown" v-html="item.markdown" />
      </div>

      <div v-else class="state">
        <p>未找到内容</p>
        <pre v-if="error" class="err">{{ error }}</pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 复用与 article 一致的视觉体系 */
:root {
  --c-primary: #0ea5e9;
  --c-muted: #64748b;
  --c-text: #0f172a;
  --c-border: #e5e7eb;
  --radius: 12px;
  --gap: 12px;
  --container: 980px;
}
.container { max-width: var(--container); margin: 0 auto; padding: 16px; }
@media (max-width: 640px) { .container { padding: 12px; } }
.page { color: var(--c-text); background: #fff; }

.hero {
  position: relative; background-size: media; background-position: center;
  min-height: 260px; display: flex; align-items: flex-end;
}
@media (max-width: 640px) { .hero { min-height: 200px; } }
.mask { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.15) 0%, rgba(0,0,0,.35) 60%); }
.hero-inner { position: relative; z-index: 1; color: #fff; padding-bottom: 18px; }
.title { margin: 6px 0; font-size: clamp(22px, 4vw, 36px); font-weight: 800; line-height: 1.2; }
.subtitle { margin: 4px 0 8px; opacity: .95; max-width: 760px; }
.badge { display: inline-block; margin-top: 6px; color: #B45309; background: #FEF3C7; border: 1px solid #F59E0B; padding: 2px 8px; border-radius: 6px; font-size: 12px; }
.badge.draft { color: #c2410c; background: #fff7ed; border-color: #fdba74; }

.body { padding-top: 14px; padding-bottom: 24px; }
.state { color: #666; padding: 12px 0; }
.err { color: #b91c1c; white-space: pre-wrap; }

.content { display: grid; gap: 14px; }
.meta { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; color: var(--c-muted); font-size: 13px; }
.meta .dot { width: 4px; height: 4px; background: #cbd5e1; border-radius: 50%; display: inline-block; }
.desc { color: #334155; line-height: 1.85; font-size: 16px; }
</style>