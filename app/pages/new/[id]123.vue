<script setup lang="ts">
type NewsItem = {
    id: number
    attributes: {
        title: string
        content: string
        viewCount: number
    }
}
type StrapiSingle<T> = { data: T }

// 路由 & 配置
const route = useRoute()
const config = useRuntimeConfig()
const id = Number(route.params.id)

// 1) 拉详情（显式声明返回类型）
const { data: article, refresh } = await useAsyncData<StrapiSingle<NewsItem>>(
    `news-${id}`,
    () =>
        $fetch(`${config.public.STRAPI_URL}/api/news/${id}`, {
            params: {
                'fields[0]': 'title',
                'fields[1]': 'content',
                'fields[2]': 'viewCount',
            },
        })
)

// 2) 初始化计数
const count = ref<number>(article.value?.data?.attributes?.viewCount ?? 0)

// 3) 只计一次
const onceKey = computed(() => `viewed:news:${id}`)

// 4) 可见后计数
onMounted(() => {
    if (!id) return
    if (process.client) {
        if (localStorage.getItem(onceKey.value)) return

        count.value = Math.max(0, (count.value || 0) + 1)
        localStorage.setItem(onceKey.value, '1')

        // `${config.public.STRAPI_URL}/api/metrics/api::news.news/${id}/view`,

        $fetch<{ ok: boolean; data?: { id: number; viewCount: number } }>(
            `${config.public.strapiUrl}/api/metrics/api::new.new/${id}/view`,
            {
                method: 'POST'
                // headers: { 'User-Agent': navigator.userAgent }
            }
        )
            .then((res) => {
                if (res?.ok && typeof res.data?.viewCount === 'number') {
                    count.value = res.data.viewCount
                }
                // 可选：setTimeout(() => refresh(), 300)
            })
            .catch(() => {
                count.value = Math.max(0, (count.value || 1) - 1)
                localStorage.removeItem(onceKey.value)
            })
    }
})
</script>

<template>
    <article v-if="article?.data">
        <h1>{{ article.data.attributes.title }}</h1>
        <p class="muted">浏览量：{{ count }}</p>
        <div v-html="article.data.attributes.content"></div>
    </article>
</template>

<style scoped>
.muted {
    color: #666;
    font-size: 0.9rem;
}
</style>


<!-- <script setup>
const route = useRoute()
const config = useRuntimeConfig()
const id = Number(route.params.id)

// 1) 拉取新闻详情（包含 viewCount 字段）
const { data: article, refresh } = await useAsyncData(`news-${id}`, () =>
  $fetch(`${config.public.STRAPI_URL}/api/news/${id}`, {
    params: {
      'fields[0]': 'title',
      'fields[1]': 'content',
      'fields[2]': 'viewCount',
    }
  })
)

// 2) 本地显示的计数（初始化为后端返回值）
const count = ref((article.value && article.value.data && article.value.data.attributes && article.value.data.attributes.viewCount) || 0)

// 3) 只计一次的 key（基于当前内容）
const onceKey = computed(() => `viewed:news:${id}`)

// 4) 页面可见后再计数（避免 SSR 和爬虫）
onMounted(() => {
  if (!id) return

  if (process.client) {
    if (localStorage.getItem(onceKey.value)) return
    // 乐观 +1
    count.value = Math.max(0, (count.value || 0) + 1)
    localStorage.setItem(onceKey.value, '1')

    // 调用 Strapi 计数
    $fetch(`${config.public.STRAPI_URL}/api/metrics/api::news.news/${id}/view`, {
      method: 'POST',
      headers: {
        // 不是必须，加上更贴近真实浏览器 UA
        'User-Agent': navigator.userAgent
      }
    })
      .then((res) => {
        if (res && res.ok && res.data && typeof res.data.viewCount === 'number') {
          count.value = res.data.viewCount
        }
        // 可选：轻度对齐后端值
        // setTimeout(() => refresh(), 300)
      })
      .catch(() => {
        // 回滚乐观 +1（可选）
        count.value = Math.max(0, (count.value || 1) - 1)
        localStorage.removeItem(onceKey.value)
      })
  }
})
</script>

<template>
  <article v-if="article?.data">
    <h1>{{ article.data.attributes.title }}</h1>
    <p class="muted">浏览量：{{ count }}</p>
    <div v-html="article.data.attributes.content"></div>
  </article>
</template>

<style scoped>
.muted { color: #666; font-size: 0.9rem; }
</style> -->