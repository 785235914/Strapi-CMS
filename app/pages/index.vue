<!-- <template>
  <div style="padding:20px">
    <h1>首页</h1>
    <p><NuxtLink to="/article/ZElSS">跳到 /article/ZElSS</NuxtLink></p>
  </div>
</template> -->


<script setup>
import { useRuntimeConfig, useFetch, usePreviewMode, useHead } from 'nuxt/app'


definePageMeta({
  alias: ['/homepage'], // 访问 /homepage 时复用 index.vue
})


/** --------------------
 * 基础配置 & 预览
 * ------------------- */
const config = useRuntimeConfig()
const baseURL = config.public.strapiUrl?.replace(/\/$/, '') || ''
const { enabled } = usePreviewMode()
const status = computed(() => (enabled.value ? 'draft' : 'published'))

const FALLBACK = '/ui/home-logo.jpg' // 你的默认横幅/封面占位图


// 按需修改按钮跳转地址
const HERO_CTA_TO = 'https://www.zeiss.com/corporate/en/home.html'
const BOTTOM_CTA_TO = 'https://www.zeiss.com/corporate/en/home.html'



/** --------------------
 * 工具方法
 * ------------------- */

// 从 slug 里提取数字（支持 module1 / Module 1 / module-01 等）
const getModuleNum = (slug = '') => {
  const m = String(slug).match(/module\s*-?(\d+)/i)
  return m ? parseInt(m[1], 10) : NaN
}

// 固定的本地图片路径
const imgFor = (num) => `/ui/module${num}.png`

// /** 本地静态图片映射：/public/ui/module1.png ~ module6.png */
const moduleImages = Array.from({ length: 6 }, (_, i) => `/ui/module${i + 1}.png`)



// 规整为数组
const modules = computed(() => (modulesRes.value?.data ?? []).map(normalize))

// const news = computed(() => (newsRes.value?.data ?? []).map(normalize))
const news = computed(() => {
  return (newsRes.value?.data ?? [])
    .map(normalize)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
})


// 按 slug 里的数字升序，只取 1~6，再截断到 6 个
const modulesSorted = computed(() =>
  (modules.value || [])
    .map(m => ({ ...m, _num: getModuleNum(m.slug) }))
    .filter(m => Number.isFinite(m._num) && m._num >= 1 && m._num <= 6)
    .sort((a, b) => a._num - b._num)
    .slice(0, 6)
)

// /** 静态图片映射 */
const modulesWithImage = computed(() =>
  modulesSorted.value.map(m => ({
    ...m,
    localImg: imgFor(m._num)||moduleImages[i] || FALLBACK,
    // /** 为每条模块附加 localImg（优先本地图 → 其次后端媒体 → 最后 FALLBACK） */
    // localImg: imgFor(m._num) || m.mediaUrl || FALLBACK,
  }))
)


// /** 本地静态图片映射：/public/ui/module1.png ~ module6.png */
// const moduleImages = Array.from({ length: 6 }, (_, i) => `/ui/module${i + 1}.png`)

// /** 为每条模块附加 localImg（优先本地图 → 其次后端媒体 → 最后 FALLBACK） */
// const modulesWithImage = computed(() =>
//   (modules.value || []).slice(0, 6).map((m, i) => ({
//     ...m,
//     // localImg: moduleImages[i] || m.mediaUrl || FALLBACK,
//     localImg:  m.mediaUrl || moduleImages[i] || FALLBACK,
//   }))
// )



/** --------------------
 * 工具方法：拼 URL & 媒体取值
 * ------------------- */
const buildURL = (path, params = {}) => {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    qs.set(k, String(v))
  }
  return `${baseURL}${path}?${qs.toString()}`
}

// 兼容 media/cover 两种字段，兼容 v4/v5 的 data/attributes 套壳
const toAbsolute = (raw) => {
  if (!raw) return ''
  return raw.startsWith('http') ? raw : `${baseURL}${raw}`
}

const extractMedia = (entity) => {
  const a = entity?.attributes ?? entity
  const raw =
    a?.media?.[0]?.url ||
    a?.media?.data?.url ||
    a?.media?.data?.attributes?.url ||
    a?.cover?.url ||
    a?.cover?.data?.url ||
    a?.cover?.data?.attributes?.url
  return toAbsolute(raw)
}

const extractLogo = (entity) => {
  const a = entity?.attributes ?? entity
  const raw =
    a?.logo?.[0]?.url ||
    a?.logo?.data?.url ||
    a?.logo?.data?.attributes?.url 
  return toAbsolute(raw)
}

// 统一把接口项规整成前端友好的结构
const normalize = (item) => {
  const a = item?.attributes ?? item ?? {}
  return {
    id: item?.id ?? a?.id ?? String(Math.random()),
    title: a?.title ?? '',
    subtitle: a?.subtitle ?? '',        // 子标题
    slug: a?.slug ?? '',
    description: a?.description ?? '',  // 内容源
    updatedAt: a?.updatedAt ?? '',
    mediaUrl: extractMedia(a) || '',    // 封面提取逻辑
    logoUrl: extractLogo(a) || '',    // Logo提取逻辑
  }
}

/** Unicode 安全字符截断（中文/Emoji 友好），默认 20 个字符 */
const truncateText = (s = '', limit = 20) => {
  const arr = Array.from(String(s))
  return arr.length > limit ? arr.slice(0, limit).join('') + '……' : arr.join('')
}

/** 仅对纯文本做截断：按照业务要求，取 description 截断为 20 个字符 */
const newsExcerpt = (n) => truncateText(n?.description || '', 50)

/** --------------------
 * 数据获取：Modules(6) & News(3)
 * ------------------- */
const {
  data: modulesRes,
  pending: modulesPending,
  error: modulesError,
} = await useFetch(() =>
  buildURL('/api/modules', {
    'populate': 'media',
    'sort': 'updatedAt:desc',
    'pagination[pageSize]': 6,
    'status': status.value, // 若某 CT 未启用 D&P，可临时删掉这行
  }),
  { key: () => `home-modules-${status.value}` }
)

const {
  data: newsRes,
  pending: newsPending,
  error: newsError,
} = await useFetch(() =>
  buildURL('/api/news', {
    'populate': 'media',
    'sort': 'updatedAt:desc',
    'pagination[pageSize]': 6,
    'status': status.value,
  }),
  { key: () => `home-news-${status.value}` }
)


/** --------------------
 * 顶部 Hero（可换成从单类型 Homepage 取）
 * ------------------- */
const pageTitle = ref('Legal 8 Compliance at ZElSS')
const pageIntro = ref('-ls an integral part ot our corporate culture')
const heroImage = ref(FALLBACK)

// SEO
useHead({
  title: pageTitle.value,
  meta: [{ name: 'description', content: pageIntro.value }],
})
</script>

<template>
  <div class="home">
    <!-- 顶部横幅 -->
    <section class="hero" :style="`background-image:url('${heroImage}')`">
      <div class="mask"></div>
      <div class="container hero-inner">
        <h1 class="title">{{ pageTitle }}</h1>
        <p class="subtitle" v-if="pageIntro">{{ pageIntro }}</p>

        <!-- 新增：子标题下的主按钮 -->
        <div class="hero-actions">
          <NuxtLink class="btn btn-primary btn-lg" :to="HERO_CTA_TO" aria-label="More about us">
            More about us →
          </NuxtLink>
        </div>

      </div>
    </section>

    <!-- 模块：6 个 Logo（两行三列，上图下阴影块） -->
    <section class="container section">
      <div class="sec-title">
        <h2>Project Entrance</h2>
      </div>

      <div v-if="modulesPending" class="state">模块加载中…</div>
      <div v-else-if="modulesError" class="state err">模块加载失败</div>

      <div v-else class="grid-mod grid-mod--logos">
        <NuxtLink v-for="m in modulesWithImage" :key="m.id" class="card card--elevated card--logo"
          :to="`/module/${m.slug}`" :title="m.title">
          <!-- 阴影块（在下层，扩大面积与内边距） -->
          <!-- <div class="card-shadow"></div> -->

          <!-- 上层图片（悬浮感） -->
          <img v-if="m.localImg" :src="m.localImg" class="card-img" />

          <!-- 文本（在上层，绝不会被阴影覆盖） -->
          <div class="card-body card-body--center">
            <h3 class="h3 logo-title">{{ m.title }}</h3>
          </div>
        </NuxtLink>
      </div>
    </section>


    <!-- 新闻：3 条卡片（纵向平铺：封面→标题/副标题→摘要(20字)→Details） -->
    <section class="container section">
      <div class="sec-title">
        <h2>Last News</h2>
      </div>

      <div v-if="newsPending" class="state">新闻加载中…</div>
      <div v-else-if="newsError" class="state err">新闻加载失败</div>


      <div v-else class="list-news list-news--vertical">
        <!-- <NuxtLink v-for="n in news" :key="n.id" class="card card--elevated card--logo" :to="`/new/${n.slug}`"
          :title="n.title"> -->

        <article v-for="n in news" :key="n.id" class="news-card card--elevated">
          <!-- 阴影块（在下层，扩大面积与内边距） -->
          <div class="card-shadow"></div>

          <!-- 上层封面图 -->
          <NuxtLink class="news-cover-wrap" :to="`/new/${n.slug}`">
            <img :src="n.mediaUrl || FALLBACK" class="news-thumb" alt>
          </NuxtLink>

          <!-- 文本内容：标题（大、粗）、副标题（次级）、摘要（20字） -->
          <div class="news-card-body">
            <h3 class="h2 news-title">
              <NuxtLink :to="`/new/${n.slug}`">{{ n.title }}</NuxtLink>
            </h3>

            <p class="h4 news-subtitle" v-if="n.subtitle || n.description">
              {{ n.subtitle || n.description }}
            </p>

            <p class="news-excerpt" v-if="newsExcerpt(n)">
              {{ newsExcerpt(n) }}
            </p>

            <NuxtLink class="btn-detail" :to="`/new/${n.slug}`">Details →</NuxtLink>
          </div>
        </article>
        <!-- </NuxtLink> -->
      </div>
    </section>
    <section class="container page-footer-cta">
      <NuxtLink class="btn btn-primary btn-md" :to="BOTTOM_CTA_TO" aria-label="View more">
        View more →
      </NuxtLink>
    </section>

  </div>
</template>


<style scoped>
/* 复制上面 home.css 的内容到这里即可 */
:root {
  --c-primary: #0ea5e9;
  --c-muted: #64748b;
  --c-text: #0f172a;
  --c-border: #e5e7eb;
  --radius: 12px;
  --gap: 12px;
  --container: 1160px;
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

.home {
  color: var(--c-text);
  background: #fff;
}

/* 顶部 Hero */
.hero {
  position: relative;
  background-size: cover;
  background-position: center;
  min-height: 300px;
  display: flex;
  align-items: flex-end;
}

@media (max-width: 640px) {
  .hero {
    min-height: 220px;
  }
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
  padding-bottom: 20px;
}

.title {
  font-size: clamp(24px, 4vw, 40px);
  font-weight: 800;
  margin: 6px 0;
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

.badge.draft {
  color: #c2410c;
  background: #fff7ed;
  border-color: #fdba74;
}

/* Section 标题行 */
.section {
  padding: 24px 0;
}

.sec-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.sec-title h2 {
  font-size: 20px;
  font-weight: 700;
}

.more {
  font-size: 14px;
  color: var(--c-primary);
  text-decoration: none;
}

.more:hover {
  text-decoration: underline;
}

/* Modules 网格 */
.grid-mod {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(3, 1fr);
}

@media (max-width: 1024px) {
  .grid-mod {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .grid-mod {
    grid-template-columns: 1fr;
  }
}

.card {
  display: block;
  text-decoration: none;
  color: inherit;
  border: 1px solid var(--c-border);
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  transition: box-shadow .2s ease, transform .2s ease;
}

.card:hover {
  box-shadow: 0 10px 24px rgba(0, 0, 0, .06);
  transform: translateY(-2px);
}

.thumb {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
}



.card-title {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 6px;
}

.card-desc {
  font-size: 14px;
  color: #475569;
}

/* News 列表 */
.list-news {
  display: grid;
  gap: 12px;
}

.news-item {
  display: grid;
  gap: 12px;
  grid-template-columns: 120px 1fr;
  text-decoration: none;
  color: inherit;
  border-bottom: 1px dashed var(--c-border);
  padding-bottom: 12px;
}

@media (max-width: 640px) {
  .news-item {
    grid-template-columns: 96px 1fr;
  }
}

.news-thumb {
  width: 100%;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.news-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.news-title {
  font-size: 15px;
  font-weight: 700;
}

.news-desc {
  font-size: 13px;
  color: #475569;
  line-height: 1.6;
}

.news-time {
  font-size: 12px;
  color: #64748b;
}

/* 状态与错误 */
.state {
  color: #666;
  padding: 12px 0;
}

.err {
  color: #b91c1c;
  white-space: pre-wrap;
}


/* —— Logo 栅格 —— */

/* 固定为 3 列：无论 PC / 移动均为 3 列；如需 PC 上更多列，可在更大断点覆盖 */
.grid-mod--logos {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

/* 卡片为可点击区域，保证触控友好 */
.card--logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: inherit;
  background: #f8f8f8;
  border: 1px solid var(--c-border);
  border-radius: 12px;
  padding: 12px;
  min-height: 120px;
  /* 足够的触控面积 */
  transition: box-shadow .2s ease, transform .2s ease;
}

.card--logo:hover {
  box-shadow: 0 8px 20px rgba(0, 0, 0, .06);
  transform: translateY(-1px);
}

/* 固定 Logo 尺寸（移动优先） */
.logo-thumb {
  width: 72px;
  height: 72px;
  object-fit: contain;
  /* 不裁切 Logo，完整展示 */
  display: block;
}

/* 标题：居中、两行截断 */
.logo-title {
  margin-top: 6px;
  font-size: 14px;
  line-height: 1.3;
  text-align: center;
  color: #0f172a;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  /* 最多两行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 大屏可以适当放大 Logo，卡片空间更充裕 */
@media (min-width: 768px) {
  .card--logo {
    min-height: 140px;
    padding: 16px;
  }

  .logo-thumb {
    width: 84px;
    height: 84px;
  }

}

/* 更小屏时适度缩小间距，三列依旧成立 */
@media (max-width: 360px) {
  .grid-mod--logos {
    gap: 10px;
  }

  .card--logo {
    padding: 10px;
    min-height: 112px;
  }

  .logo-thumb {
    width: 64px;
    height: 64px;
  }
}


.card-img {
  width: 64px;
  /* 缩小一点，适合手机 */
  height: 64px;
  object-fit: contain;
  /* 保持完整 Logo，不裁切 */
  display: block;
  margin: 0 auto;
  /* 居中 */
}

/* 平板或桌面稍微放大 */
@media (min-width: 768px) {
  .card-img {
    width: 80px;
    height: 80px;
  }
}

/* ------------- */

/* —— 通用标题层级（仅本页） —— */
.h2 {
  font-size: 18px;
  font-weight: 800;
  line-height: 1.3;
}

.h3 {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.35;
}

.h4 {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.45;
  color: #64748b;
}

@media (min-width: 768px) {
  .h2 {
    font-size: 20px;
  }

  .h3 {
    font-size: 16px;
  }

  .h4 {
    font-size: 14px;
  }
}

/* —— 通用“上图下阴影块”卡片骨架 —— */
.card--elevated {
  position: relative;
  display: block;
  color: inherit;
  text-decoration: none;
  isolation: isolate;
  /* 建新 stacking context，避免外部影响 z-index */
}

/* 阴影的方块（在下层） */
.card-shadow {
  position: absolute;
  z-index: 0;
  inset: 48px 10px 10px 10px;
  background: #f0eeee;
  border: 1px solid var(--c-border);
  border-radius: 16px;
  box-shadow:
    0 8px 20px rgba(15, 23, 42, 0.06),
    0 2px 6px rgba(15, 23, 42, 0.04);
}

/* 上层图片（悬浮在阴影块上方） */
/* .card-img {
  position: relative;
  z-index: 2;
  display: block;
  margin-left: auto;
  margin-right: auto;
  transform: translateY(8px);
} */

/* 卡片正文区（在图片下方，置于阴影块上层） */
.card-body {
  position: relative;
  z-index: 2;
  /* padding: 12px 14px 14px; */
}



.news-card-body{
  position: relative;
  z-index: 2;
  padding: 12px 14px 14px;
}

.card-body--center {
  text-align: center;
}

/* —— 模块区（Logo 栅格） —— */

/* 手机端与桌面都 3 列（若想 PC 更多列，可在更大断点覆盖） */
.grid-mod--logos {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.card--logo {
  min-height: 160px;
  /* 留足触控面积 */
}

/* Logo 图片尺寸（略小一号，手机友好） */
.card-img--logo {
  width: 68px;
  height: 68px;
  object-fit: contain;
  border-radius: 12px;
  /* 如果 logo 是方图，这样更柔和 */
}


/* 大屏略放大 Logo 卡片 */
@media (min-width: 768px) {
  .card--logo {
    min-height: 180px;
  }

  .card-img--logo {
    width: 80px;
    height: 80px;
  }
}

/* —— 新闻卡片（纵向平铺） —— */

.list-news--vertical {
  display: grid;
  gap: 16px;
}

/* 整个新闻卡片也采用上图下阴影块样式 */
.news-card {
  border-radius: 16px;
  overflow: visible;
  /* 图片悬浮需要不裁切 */
}

/* 封面外层，用于留白与悬浮 */
.news-cover-wrap {
  position: relative;
  z-index: 2;
  display: block;
  margin: 0 12px;
  transform: translateY(14px);
  /* 进一步“悬浮” */
}

/* 封面图：全宽、固定比例 */
.news-cover {
  width: 100%;
  aspect-ratio: 16 / 9;
  /* 可改 4/3 等 */
  object-fit: cover;
  border-radius: 14px;
  display: block;
}

/* 文本区沿用通用 card-body */
.news-title {
  margin: 10px;
}

.news-title a {
  color: inherit;
  text-decoration: none;
}

.news-title a:hover {
  text-decoration: underline;
}

.news-subtitle {
  margin: 10px;
}

.news-excerpt {
  font-size: 14px;
  color: #475569;
  line-height: 1.7;
  margin: 10px;
}

/* Details 按钮（主色链接按钮样式） */
.btn-detail {
  display: inline-block;
  color: #0ea5e9;
  font-weight: 700;
  text-decoration: none;
  margin: 10px;
}

.btn-detail:hover {
  text-decoration: underline;
}

/* ------------------- */

/* —— Hero 子标题下按钮的外边距 —— */
.hero-actions {
  margin-top: 12px;
}

/* —— 页面底部左侧 CTA 区 —— */
.page-footer-cta {
  padding: 24px 16px 40px;      /* 底部多留些呼吸空间 */
  display: flex;
  justify-content: flex-start;  /* 左对齐 */
}

/* —— 通用按钮体系（蓝底白字） —— */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  border-radius: 10px;
  padding: 10px 16px;
  font-weight: 700;
  line-height: 1;
  text-decoration: none;
  transition: background-color .2s ease, box-shadow .2s ease, transform .1s ease;
  border: 1px solid transparent;
}

.btn:active { transform: translateY(1px); }

.btn-primary {
  background: var(--c-primary, #0ea5e9); /* 你的主题主色 */
  color: #fff;
  border-color: rgba(14, 165, 233, .2);
}

.btn-primary:hover {
  /* 略微加深：你也可以自定义深一档的主色变量 */
  background: #0284c7;
}

.btn-primary:focus-visible {
  outline: none;
  box-shadow:
    0 0 0 3px rgba(255,255,255, .9),
    0 0 0 6px rgba(2,132,199, .5);
}

/* 尺寸 */
.btn-lg { padding: 12px 20px; font-size: 16px; border-radius: 12px; }
.btn-md { padding: 10px 16px; font-size: 15px; }

/* 小屏微调：让按钮更易点 */
@media (max-width: 640px) {
  .btn-lg { padding: 13px 22px; font-size: 16px; }
  .btn-md { padding: 11px 18px; font-size: 15px; }
}


.hero-actions .btn-primary {
  box-shadow: 0 8px 20px rgba(2,132,199,.25);
}
.hero-actions .btn-primary:hover {
  box-shadow: 0 10px 24px rgba(2,132,199,.30);
}

/* --------- */

/* 让卡片正文有足够空间承载 2 行标题 */
.card--logo {
  /* 如果你已有 min-height，可适度加大一些 */
  min-height: 200px;
}

/* Logo 标题：允许换行、最多 2 行、省略号、置中 */
.logo-title {
  margin-top: 8px;
  text-align: center;

  /* ● 文字换行&截断策略（跨语言更友好） */
  overflow: hidden;
  display: -webkit-box;              /* 必须 */
  -webkit-box-orient: vertical;      /* 必须 */
  -webkit-line-clamp: 3;             /* 最多 2 行（可改 3） */
  line-clamp: 2;                     /* 现代浏览器的非私有语法，做兼容 */
  text-overflow: ellipsis;
  white-space: normal;

  /* ● 断词与换行优化（中文/英文/长单词） */
  word-break: break-word;            /* 优先：更友好的断词 */
  overflow-wrap: anywhere;           /* 防止超长单词/URL撑破 */
  hyphens: auto;                     /* 需要浏览器支持，给英文更自然的连字符 */

  /* ● 流式字号（随屏宽变化，给移动端留余地） */
  font-size: clamp(12px, 2.8vw, 16px);
  line-height: 1.35;
}

/* 辅助：让按钮/副标题等也能更舒服地在移动端显示 */
@media (max-width: 640px) {
  .card-img--logo {
    width: 72px; height: 72px;      /* 给标题留更多空间 */
  }
  .card--logo {
    min-height: 190px;              /* 低端机/小屏再略收窄 */
  }
}

/* 进一步美化：让标题视觉上尽量“平衡”分行（新属性，支持度逐步提高） */
.logo-title {
  text-wrap: balance;                /* 支持的浏览器会更优雅换行 */
}
/* 兼容更老浏览器时自动降级，不会报错 */


.card--logo {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 1rem;
  overflow: hidden;
}


/* .card-shadow {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.1); 
  z-index: 0;
  border-radius: 8px;
} */

.card-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.card-img {
  max-width: 80px;
  margin-bottom: 0.5rem;
}

.card-body--center {
  display: flex;
  justify-content: center;
  align-items: center;
}

</style>