<!-- <script setup>
// import { buildStrapiGetURL, mediaURL } from '~/utils/strapi'
// import { usePreview } from '~/composables/usePreview'

import { useRoute } from 'vue-router'
import { buildStrapiGetURL, useFetch, usePreview,mediaURL } from 'nuxt/app'

const { data: modulesRes } = await useFetch(() =>
  buildStrapiGetURL('/api/modules', {
    'pagination[pageSize]': 6,
    'sort': 'createdAt:asc',
    'populate': 'media',
  }, enabled.value)
)

// Last News 取 3 条
const { data: newsRes } = await useFetch(() =>
  buildStrapiGetURL('/api/news', {
    'pagination[pageSize]': 3,
    'sort': 'publishedAt:desc',
    'populate': 'media',
  }, enabled.value)
)


const { enabled } = usePreview()
const modules = computed(() => modulesRes.value?.data || [])
const news = computed(() => newsRes.value?.data || [])
</script>

<template>
  <div class="home">
    <header class="hero">
      <div class="hero__top">
        <img src="/public/ui/zeiss-logo.png" alt="Logo" class="hero__logo" />
        <h1 class="hero__title">Company Title / Slogan</h1>
      </div>
      <div class="hero__bg">
        <img src="/public/ui/home-logo.jpg" alt="Hero Background" />
      </div>
    </header>

    <section class="modules">
      <h2 class="section-title">Modules</h2>
      <div class="modules__grid">
        <article v-for="m in modules" :key="m.id" class="module-card">
          <NuxtLink :to="`/modules/${m.slug}`">
            <div class="module-card__image" v-if="m.media">
              mediaURL(m.media)
            </div>
            <h3 class="module-card__title">{{ m.title }}</h3>
            <p class="module-card__desc" v-if="m.description">{{ m.description }}</p>
          </NuxtLink>
        </article>
      </div>
    </section>

    <section class="news">
      <h2 class="section-title">Last News</h2>
      <div class="news__list">
        <article v-for="n in news" :key="n.id" class="news-item">
          <NuxtLink :to="`/news/${n.slug}`" class="news-item__image" v-if="n.media">
            mediaURL(n.media)
          </NuxtLink>
          <div class="news-item__content">
            <h3 class="news-item__headline">
              <NuxtLink :to="`/news/${n.slug}`">{{ n.title }}</NuxtLink>
            </h3>
            <p class="news-item__subtitle" v-if="n.subtitle">{{ n.subtitle }}</p>
            <details class="news-item__details">
              <summary>More details</summary>
              <div class="news-item__excerpt" v-if="n.description">{{ n.description }}</div>
            </details>
          </div>
        </article>
      </div>
    </section>

    <div class="cta">
      <NuxtLink class="cta__btn" to="/about">View more / About us</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.home { position: relative; }

.hero { position: relative; }
.hero__top { display: flex; align-items: center; gap: 16px; padding: 24px 16px; }
.hero__logo { height: 40px; object-fit: contain; }
.hero__title { font-size: 28px; font-weight: 700; }
.hero__bg img { width: 100%; height: 360px; object-fit: cover; border-radius: 8px; }

.section-title { font-size: 22px; font-weight: 700; margin: 24px 16px 12px; }

.modules { padding: 0 16px 24px; }
.modules__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
@media (max-width: 900px) { .modules__grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .modules__grid { grid-template-columns: 1fr; } }
.module-card { border: 1px solid #eee; border-radius: 8px; overflow: hidden; background: #fff; transition: box-shadow .2s; }
.module-card:hover { box-shadow: 0 6px 20px rgba(0,0,0,.08); }
.module-card__image img { width: 100%; height: 160px; object-fit: cover; display: block; }
.module-card__title { font-size: 18px; margin: 12px; font-weight: 600; }
.module-card__desc { margin: 0 12px 12px; color: #666; font-size: 14px; }

.news { padding: 0 16px 80px; }
.news__list { display: flex; flex-direction: column; gap: 16px; }
.news-item { display: grid; grid-template-columns: 160px 1fr; gap: 12px; align-items: start; }
@media (max-width: 600px) { .news-item { grid-template-columns: 1fr; } }
.news-item__image img { width: 100%; height: 120px; object-fit: cover; border-radius: 6px; }
.news-item__headline { font-size: 18px; margin: 0; }
.news-item__subtitle { color: #888; margin: 4px 0 8px; }
.news-item__details summary { color: #146ef5; cursor: pointer; margin: 8px 0; }

.cta { position: fixed; left: 16px; bottom: 16px; }
.cta__btn { display: inline-block; background: #111; color: #fff; padding: 10px 14px; border-radius: 20px; text-decoration: none; font-weight: 600; }
</style> -->