<!-- 

<script setup>
import { useRoute } from 'vue-router'
import { useRuntimeConfig, useFetch, usePreviewMode } from 'nuxt/app'
console.log(`input [slug].vue 1111`);

const route = useRoute()
const config = useRuntimeConfig()
const { enabled } = usePreviewMode()

const slug = route.params.slug

const { data, error } = await useFetch(() => {
  const baseUrl = config.public.strapiUrl.replace(/\/$/, '')
  const url = `${baseUrl}/api/articles`
  const params = new URLSearchParams({
    'filters[slug][$eq]': slug,
    'populate': '*',
    'status': enabled.value ? 'draft' : 'published'
  })
  return `${url}?${params.toString()}`
})
</script>

<template>
  <div style="padding:20px">
    <h1>文章预览</h1>

    <div v-if="data && data.data && data.data.length">
      <h2>{{ data.data[0].title }}</h2>
      <p style="color:#888">Slug: {{ data.data[0].slug }}</p>
      <p>{{ data.data[0].description }}</p>
      <p v-if="enabled" style="color:#d97706">【预览模式 / 显示草稿】</p>
    </div>

    <div v-else>
      <p>未找到文章</p>
      <pre v-if="error" style="color:#c00; white-space:pre-wrap">{{ error }}</pre>
    </div>
  </div>
</template> -->


<script setup>
import { useRoute } from 'vue-router'
import { useRuntimeConfig, useFetch, usePreviewMode } from 'nuxt/app'

console.log('[slug].vue loaded')

const route = useRoute()
const config = useRuntimeConfig()
const { enabled } = usePreviewMode()

const slug = route.params.slug

// 预览模式：draft；正常：published（Strapi v5）
const status = computed(() => (enabled.value ? 'draft' : 'published'))

// 拉取文章：按 slug 匹配 + 取封面 cover（单图媒体字段）
const { data, error, pending } = await useFetch(() => {
  const baseUrl = config.public.strapiUrl.replace(/\/$/, '')
  const url = `${baseUrl}/api/articles`
  const params = new URLSearchParams({
    'filters[slug][$eq]': String(slug),
    'populate': 'cover',              // 仅取封面即可，性能更好
    'status': status.value,           // v5：draft / published
    'sort': 'updatedAt:desc'          // 如 slug 重复，取最近一条
  })
  return `${url}?${params.toString()}`
}, { key: () => `article-${slug}-${status.value}` })

// 取第一条文章
const article = computed(() => data.value?.data?.[0] ?? null)

// 封面 URL：有 cover 就用 cover；否则回退到本地图片
const FALLBACK_HERO = '/ui/honme-logo.jpg'   // 没封面时的回退图
const OVERLAY_LOGO = '/ui/index-logo.png'   // 叠加在横幅上的 LOGO

const coverUrl = computed(() => {
  const raw =
    article.value?.cover?.url ||
    article.value?.cover?.data?.url ||
    article.value?.cover?.data?.attributes?.url

  if (!raw) return FALLBACK_HERO
  return raw.startsWith('http')
    ? raw
    : `${config.public.strapiUrl.replace(/\/$/, '')}${raw}`
})
</script>

<template>
  <div class="page">
    <!-- 顶部横幅：背景图 + 渐变遮罩 + 叠加 LOGO + 标题 -->
    <section class="hero" :style="`background-image:url('${coverUrl}')`">
      <div class="mask"></div>
      <div class="hero-inner container">
        <h1 class="title">
          {{ article?.title || (pending ? '加载中…' : '未找到文章') }}
        </h1>
        <p class="subtitle" v-if="article?.description">
          {{ article.description }}
        </p>
      </div>
    </section>

    <!-- 正文区 -->
    <div class="container body">
      <div v-if="pending" class="state">内容加载中…</div>

      <div v-else-if="article" class="content">
        <div class="meta">
          <span class="slug">Slug：{{ article.slug }}</span>
          <span class="dot" />
          <span class="time">更新：{{ new Date(article.updatedAt).toLocaleString() }}</span>
          <span class="dot" />
          <!-- <span class="pub" :class="{ draft: !article.status }">
            {{ article.status ? '已发布' : '草稿' }}
          </span> -->
          <!-- <span class="pub" :class="{ draft: !article.publishedAt }">
            {{ article.publishedAt ? '已发布' : '草稿' }}
          </span> -->
        </div>

        <!-- 如果需要更丰富内容，这里可以替换为富文本/模块化组件 -->
        <p class="desc" v-if="article.description">
          {{ article.description }}
        </p>
      </div>

      <div v-else class="state">
        <p>未找到文章</p>
        <pre v-if="error" class="err">{{ error }}</pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 容器与主题变量（配合首页视觉） */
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
  .container {
    padding: 12px;
  }
}

.page {
  color: var(--c-text);
  background: #fff;
}

/* 顶部横幅（背景图 + 渐变） */
.hero {
  position: relative;
  background-size: cover;
  background-position: center;
  min-height: 260px;
  display: flex;
  align-items: flex-end;
}

.mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, .15) 0%, rgba(0, 0, 0, .35) 60%);
}

.hero-inner {
  position: relative;
  z-index: 1;
  color: #fff;
  padding-bottom: 18px;
}

.overlay-logo {
  width: clamp(90px, 12vw, 140px);
  height: auto;
  display: block;
  margin-bottom: 8px;
  filter: drop-shadow(0 6px 12px rgba(0, 0, 0, .25));
}

.title {
  margin: 6px 0;
  font-size: clamp(22px, 4vw, 36px);
  font-weight: 800;
  line-height: 1.2;
}

.subtitle {
  margin: 4px 0 8px;
  opacity: .95;
  max-width: 760px;
}

.badge {
  display: inline-block;
  margin-top: 6px;
  color: #B45309;
  background: #FEF3C7;
  border: 1px solid #F59E0B;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
}

/* 正文区 */
.body {
  padding-top: 14px;
  padding-bottom: 24px;
}

.state {
  color: #666;
  padding: 12px 0;
}

.err {
  color: #b91c1c;
  white-space: pre-wrap;
}

.content {
  display: grid;
  gap: 14px;
}

.meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--c-muted);
  font-size: 13px;
}

.meta .dot {
  width: 4px;
  height: 4px;
  background: #cbd5e1;
  border-radius: 50%;
  display: inline-block;
}

.meta .pub {
  padding: 0 6px;
  border-radius: 6px;
  border: 1px solid #99f6e4;
  background: #ecfeff;
  color: #0e7490;
}

.meta .pub.draft {
  border-color: #fdba74;
  background: #fff7ed;
  color: #c2410c;
}

.desc {
  color: #334155;
  line-height: 1.85;
  font-size: 16px;
}

/* 移动端 */
@media (max-width: 640px) {
  .hero {
    min-height: 200px;
  }

  .overlay-logo {
    width: clamp(72px, 16vw, 120px);
  }
}
</style>

