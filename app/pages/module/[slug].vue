<!-- <script setup>
// import { buildStrapiGetURL, mediaURL } from '~/utils/strapi'
// import { usePreview } from '~/composables/usePreview'

import { useRoute } from 'vue-router'
import { buildStrapiGetURL, useFetch, usePreview,mediaURL } from 'nuxt/app'

const route = useRoute()
const { enabled } = usePreview()

const { data, error } = await useFetch(() =>
  buildStrapiGetURL('/api/modules', {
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
    <p v-if="item.description">{{ item.description }}</p>
  </div>
  <div v-else>
    <p>未找到模块</p>
  </div>
</template> -->


<!-- <style scoped>
.page { padding: 24px 16px; }
.media { width: 100%; height: 300px; object-fit: media; border-radius: 8px; margin-bottom: 16px; }
</style> -->

<script setup>
import { useRoute } from 'vue-router'
import { useRuntimeConfig, useFetch, usePreviewMode, useHead } from 'nuxt/app'

// ------- 路由 & 运行时配置 -------
const route = useRoute()
const config = useRuntimeConfig()
const slug = decodeURIComponent(String(route.params.slug ?? ''))

// ------- 预览模式（Open Preview）-------
const { enabled } = usePreviewMode()
// Strapi v5：status = 'draft' | 'published'
// 若为 Strapi v4，请改用 publicationState = 'preview' | 'live'
const status = computed(() => (enabled.value ? 'draft' : 'published'))

// ------- 拉取模块数据（按 slug 匹配，取最近一条）-------
const { data, error, pending } = await useFetch(() => {
  const baseUrl = config.public.strapiUrl.replace(/\/$/, '')
  const url = `${baseUrl}/api/modules`
  const params = new URLSearchParams({
    'filters[slug][$eq]': slug,
    'populate': 'media',
    'status': status.value,         // v5
    'sort': 'updatedAt:desc'
  })
  return `${url}?${params.toString()}`
}, {
  key: () => `module-${slug}-${status.value}`,
})

// 取第一条
const item = computed(() => data.value?.data?.[0] ?? null)

// ------- 封面 url，带回退 -------
const FALLBACK_HERO = '/ui/home-logo.jpg'
const mediaUrl = computed(() => {
  const raw =
    item.value?.media?.[0]?.url ||
    item.value?.media?.data?.url ||
    item.value?.media?.data?.attributes?.url
  if (!raw) return FALLBACK_HERO
  return raw.startsWith('http')
    ? raw
    : `${config.public.strapiUrl.replace(/\/$/, '')}${raw}`
})

// ------- 基本 SEO / OG（可选）-------
useHead(() => {
  const title = item.value?.title ?? (pending.value ? '加载中…' : '未找到模块')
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
    <!-- 顶部横幅 -->
    <section class="hero" :style="`background-image:url('${mediaUrl}')`">
      <div class="mask"></div>
      <div class="hero-inner container">
        <h1 class="title">
          {{ item?.title || (pending ? '加载中…' : '未找到模块') }}
        </h1>
        <p class="subtitle" v-if="item?.subtitle">
          {{ item.subtitle }}
        </p>
        <!-- <span
          class="badge"
          :class="{ draft: !!enabled }"
          v-if="item"
        >
          {{ enabled ? '预览：草稿' : '发布：正式' }}
        </span> -->
      </div>
    </section>

    <!-- 正文 -->
    <div class="container body">
      <div v-if="pending" class="state">内容加载中…</div>

      <div v-else-if="item" class="content">
        <div class="meta">
          <span class="slug">Slug：{{ item.slug }}</span>
          <span class="dot" />
          <span class="time">更新：{{ new Date(item.updatedAt).toLocaleString() }}</span>
        </div>
        
        <p class="desc" v-if="item.description">
          {{ item.description }}
        </p>
        <p class="desc" v-if="item.news">
          {{ item.news }}
        </p>

        <div class="media-block" v-if="mediaUrl">
          <img :src="mediaUrl" class="media" alt="模块配图" />
        </div>

        <!-- 若 markdown 已由后端渲染为 HTML（注意安全 & 消毒） -->
        <div class="desc" v-if="item.markdown" v-html="item.markdown" />
      </div>

      <div v-else class="state">
        <p>未找到模块</p>
        <pre v-if="error" class="err">{{ error }}</pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 与 article 保持一致的样式，适配 PC/移动端 */

:root {
  --c-primary: #0ea5e9;
  --c-muted: #64748b;
  --c-text: #0f172a;
  --c-border: #e5e7eb;
  --radius: 12px;
  --gap: 12px;
  --container: 980px;
}

.container {
  max-width: var(--container);
  margin: 0 auto;
  padding: 16px;
}

@media (max-width: 640px) {
  .container { padding: 12px; }
}

.page { color: var(--c-text); background: #fff; }

/* 顶部横幅 */
.hero {
  position: relative;
  background-size: media;
  background-position: center;
  min-height: 260px;
  display: flex;
  align-items: flex-end;
}
@media (max-width: 640px) { .hero { min-height: 200px; } }

.mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,.15) 0%, rgba(0,0,0,.35) 60%);
}
.hero-inner { position: relative; z-index: 1; color: #fff; padding-bottom: 18px; }
.title { margin: 6px 0; font-size: clamp(22px, 4vw, 36px); font-weight: 800; line-height: 1.2; }
.subtitle { margin: 4px 0 8px; opacity: .95; max-width: 760px; }
.badge {
  display: inline-block; margin-top: 6px; color: #B45309;
  background: #FEF3C7; border: 1px solid #F59E0B; padding: 2px 8px; border-radius: 6px; font-size: 12px;
}
.badge.draft { color: #c2410c; background: #fff7ed; border-color: #fdba74; }

.body { padding-top: 14px; padding-bottom: 24px; }
.state { color: #666; padding: 12px 0; }
.err { color: #b91c1c; white-space: pre-wrap; }

.content { display: grid; gap: 14px; }
.meta {
  display: flex; align-items: center; flex-wrap: wrap; gap: 8px;
  color: var(--c-muted); font-size: 13px;
}
.meta .dot { width: 4px; height: 4px; background: #cbd5e1; border-radius: 50%; display: inline-block; }
.desc { color: #334155; line-height: 1.85; font-size: 16px; }

.media-block {
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 8px 0 16px;
}

.media {
  display: block;
  max-width: clamp(260px, 88vw, 880px);
  width: 100%;
  height: auto;
  border-radius: 14px;
  box-shadow: 0 12px 40px -28px rgba(15, 23, 42, 0.55);
  background: #f8fafc;
}

@media (max-width: 640px) {
  .media-block { padding: 4px 0 12px; }
  .media {
    max-width: 100%;
    border-radius: 10px;
    box-shadow: 0 10px 28px -20px rgba(15, 23, 42, 0.35);
  }
}
</style>