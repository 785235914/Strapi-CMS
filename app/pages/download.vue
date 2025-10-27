<!-- --------------------------------------------------------------------------- -->

<!-- 
 * pages/download.vue
 * 4 个区域：
 * 1) 顶部 Hero
 * 2) 搜索区（轻量本地过滤）
 * 3) DownFiles：默认最新 6 个，点击箭头展开所有
 * 4) 固定浅灰说明区（Speak Up + 邮箱 + 二维码） 
 -->

<!-- ----------------------------------------------简单可用 -->

<!-- <script setup>
/**
 * app/pages/download.vue
 * 需求精简版：
 * - 固定取 slug=downloadNews 的 news
 * - 只使用其 media[0] 作为下载文件
 * - 移除无关的 carousel/modules 片段，避免 SSR 报错
 */

import { ref, computed } from 'vue'
import { useRuntimeConfig, useFetch, usePreviewMode, useHead } from 'nuxt/app'
import '@/assets/css/download.css'

definePageMeta({
  alias: ['/downloads'],
})

/** 基础配置 & 预览 */
const config = useRuntimeConfig()
const baseURL = config.public.strapiUrl?.replace(/\/$/, '') || ''
const { enabled } = usePreviewMode()

/** 静态资源（放 app/public/ui/ 下） */
const FALLBACK = '/ui/home-logo.jpg'
const HERO_IMG = '/ui/dowloadIndex-logo.png'  // 你自定义的下载页横幅
const QRCODE_IMG = '/ui/qrcode.png'

/** 小工具 */
const buildURL = (path, params = {}) => {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    qs.set(k, String(v))
  }
  const query = qs.toString()
  return `${baseURL}${path}${query ? `?${query}` : ''}`
}
const toAbsolute = (raw) => {
  if (!raw) return ''
  return String(raw).startsWith('http') ? raw : `${baseURL}${raw}`
}
const isImage = (f) => String(f?.mime || '').startsWith('image/')
const extUpper = (ext) => (String(ext || '').replace('.', '').toUpperCase() || 'FILE')
const truncate = (s = '', n = 140) => {
  const arr = Array.from(String(s || ''))
  return arr.length > n ? arr.slice(0, n).join('') + '…' : arr.join('')
}
const formatFileSize = (size) => {
  if (size === null || size === undefined || isNaN(Number(size))) return 'N/A'
  const n = Number(size)
  return `${n.toFixed(2).replace(/\.00$/, '')} MB`
}

/** 统一提取“第一个媒体”：
 * 兼容两种结构：
 * - 扁平：item.media = [file1, file2, ...]
 * - 套壳：item.attributes.media.data = [ { attributes: file1 }, ... ]
 */
const extractFirstMedia = (item) => {
  if (!item) return null
  const a = item?.attributes ?? item
  // 扁平优先
  let arr = Array.isArray(a?.media) ? a.media : null
  // 若扁平不存在，兼容套壳
  if (!arr && a?.media?.data) {
    arr = Array.isArray(a.media.data) ? a.media.data.map(x => x?.attributes ?? x).filter(Boolean) : []
  }
  if (!arr || arr.length === 0) return null
  const m = arr[0] || null
  const file = m?.attributes ?? m
  if (!file) return null
  return {
    id: file.id ?? Math.random().toString(36).slice(2, 10),
    name: file.name ?? 'Download file',
    url: toAbsolute(file.url ?? ''),
    ext: file.ext ?? '',
    mime: file.mime ?? '',
    size: file.size ?? null,
    updatedAt: file.updatedAt ?? '',
    previewUrl: file.previewUrl ? toAbsolute(file.previewUrl) : '',
    alternativeText: file.alternativeText ?? '',
    caption: file.caption ?? '',
    width: file.width ?? null,
    height: file.height ?? null,
  }
}

/** 固定 slug=downloadNews */
const DOWNLOAD_SLUG = 'downloadNews'

/** 用 Strapi v4/v5 标准的 publicationState 切换草稿/线上（推荐） */
const publicationState = computed(() => (enabled.value ? 'preview' : 'live'))

/** 取数据：只要 downloadNews 这一条 */
const {
  data: res,
  pending,
  error,
} = await useFetch(() =>
  buildURL('/api/news', {
    'filters[slug][$eq]': DOWNLOAD_SLUG,
    'populate': 'media',
    'publicationState': publicationState.value, // 如果你的后端使用自定义 status，可以另外加 'status'
    'pagination[pageSize]': 1,
  }),
  { key: () => `download-${DOWNLOAD_SLUG}-${publicationState.value}` }
)

/** 整形：拿第一条 news（理论上就 1 条） */
const entry = computed(() => res.value?.data?.[0] ?? null)

/** 只取第一个媒体作为下载文件 */
const file1 = computed(() => extractFirstMedia(entry.value))

/** SEO */
const pageTitle = computed(() => entry.value?.title || 'Downloads')
const pageIntro = computed(() => truncate(entry.value?.description, 200))
useHead({
  title: pageTitle.value,
  meta: [{ name: 'description', content: pageIntro.value }],
})
</script>

<template>
  <div class="download-page">
    <section class="hero" :style="`background-image:url('${HERO_IMG}')`">
      <div class="mask"></div>

    </section>
    </div>

    
    <section class="container section search-bar">
      <div class="sec-title"><h2>资料查询下载</h2></div>
      <div class="search-row">
        <input class="input" type="search" placeholder="Search…" disabled />
        <button class="btn btn-primary btn-md" disabled>Search</button>
      </div>
    </section>
   

    <section class="container section">
      <div class="sec-title">
        <h2>DownFiles</h2>
      </div>

      <div v-if="pending" class="state">加载中…</div>
      <div v-else-if="error" class="state err">获取下载数据失败</div>

      <div v-else-if="!entry || !file1" class="state">暂无可下载文件</div>

      <div v-else class="downfiles">
        <article class="down-item card--elevated">
          <div class="card-shadow"></div>

          <div class="thumb-wrap">
            <img
              v-if="isImage(file1)"
              :src="file1.previewUrl || file1.url || FALLBACK"
              class="thumb"
              :alt="file1.name"
            />
            <span class="ext">{{ extUpper(file1.ext) }}</span>
          </div>

          <div class="body">
            <h3 class="h3 name" :title="file1.name">{{ file1.name }}</h3>
            <p class="desc" v-if="entry.subtitle || file1.caption || file1.alternativeText">
              {{ entry.subtitle || file1.caption || file1.alternativeText }}
            </p>

            <div class="meta-row">
              <div class="filesize">File Size: {{ formatFileSize(file1.size) }}</div>
              <a  
                class="btn btn-primary btn-md btn-download"
                :href="file1.url"
                target="_blank"
              >Download</a>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="speakup">
      <div class="container speakup-inner">
        <div class="text">
          <h3 class="h2">Speak Up</h3>
          <ol class="list">
            <li>
              Contact compliance when you have concerns in the following ways.<br />
              Email to <a href="mailto:compliance.cn@zeiss.com">compliance.cn@zeiss.com</a>
            </li>
            <li>
              Scan QR Code to visit ZElSS China's WeChat Official Account and leave a message to Compliance
            </li>
          </ol>
        </div>
        <div class="qrcode">
          <RCODE_IMG />
        </div>
      </div>
    </section>
</template> -->

<!-- ----------------------------------------------简单可用 -->

<script setup>
/**
 * pages/download.vue
 * Section2 + Section3（联动）：
 * - Section 2 根据 title 分组并以轮播显示主标题
 * - Section 3 展示当前主标题下的 subtitle 折叠列表
 *
 * 数据源：Strapi /api/news?filters[slug][$startsWith]=downloadNews&populate=media
 * 预览：usePreviewMode() → publicationState=preview|live，保证 Open Preview 正常
 */

import { ref, computed, watch } from 'vue'
import { useFetch, useRuntimeConfig, usePreviewMode, useHead } from 'nuxt/app'
// （延后）数据加载后再调试打印，避免提前引用未初始化的变量


/** 预览/发布状态（Strapi v4/v5 推荐） */
const { enabled } = usePreviewMode()
const publicationState = computed(() => (enabled.value ? 'preview' : 'live'))

const HERO_IMG = '/ui/dowloadIndex-logo.png'  // 你自定义的下载页横幅

/** 基础配置与工具 */
const config = useRuntimeConfig()
const baseURL = config.public.strapiUrl?.replace(/\/$/, '') || ''

const buildURL = (path, params = {}) => {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    qs.set(k, String(v))
  }
  return `${baseURL}${path}?${qs.toString()}`
}
const toAbsolute = (raw) =>
  raw && String(raw).startsWith('http') ? raw : raw ? `${baseURL}${raw}` : ''

/** 从条目提取“第一个媒体”（media[0]），兼容扁平/套壳 */
const extractFirstMedia = (item) => {
  if (!item) return null
  const a = item.attributes ?? item
  // 扁平：a.media 为数组；套壳：a.media.data 为数组
  let arr = Array.isArray(a?.media) ? a.media : null
  if (!arr && a?.media?.data) {
    arr = Array.isArray(a.media.data)
      ? a.media.data.map((x) => x?.attributes ?? x).filter(Boolean)
      : []
  }
  if (!arr || !arr.length) return null
  const f = (arr[0]?.attributes ?? arr[0]) || null
  if (!f) return null
  return {
    id: f.id ?? Math.random().toString(36).slice(2, 10),
    name: f.name ?? 'Download file',
    url: toAbsolute(f.url ?? ''),
    ext: f.ext ?? '',
    mime: f.mime ?? '',
    size: f.size ?? null,           // 通常为 MB（小数）
    updatedAt: f.updatedAt ?? '',
    previewUrl: f.previewUrl ? toAbsolute(f.previewUrl) : '',
    alternativeText: f.alternativeText ?? '',
    caption: f.caption ?? '',
  }
}

/** 工具函数 */
const formatFileSize = (size) => {
  const n = Number(size)
  return isFinite(n) ? `${n.toFixed(2).replace(/\.00$/, '')} MB` : 'N/A'
}
const clamp = (s = '', n = 500) => {
  const arr = Array.from(String(s))
  return arr.length > n ? arr.slice(0, n).join('') + '…' : arr.join('')
}

/** 浏览量相关：允许后端字段 view_count / viewCount / views 等 */
const viewCountOverrides = ref({})
const resolveViewCount = (input) => {
  if (!input) return 0
  const candidate = input?.attributes ?? input?.data?.attributes ?? input
  const raw = candidate?.view_count
    ?? candidate?.viewCount
    ?? candidate?.viewcount
    ?? candidate?.views
    ?? candidate?.metrics?.view_count
    ?? candidate?.metrics?.viewCount
    ?? candidate?.metrics?.views
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
}

/** 拉取 slug 以 downloadNews 开头的条目（支持 downloadNews1..6；若无数字则回退 downloadNews） */
const { data: newsRes, pending, error } = await useFetch(() =>
  buildURL('/api/news', {
    'filters[slug][$startsWith]': 'downloadNews',
    'populate': 'media',
    'publicationState': publicationState.value, // 预览/线上
    'pagination[pageSize]': 100,
  }), { key: () => `downloads-${publicationState.value}` }
)







/** 规整成下载行（按 downloadNews1..6 的数字顺序）；每条只用 media[0] */
const downloads = computed(() => {
  const items = newsRes.value?.data ?? []
  const flat = items.map((raw) => (raw?.attributes ? { id: raw.id, ...raw.attributes } : raw))

  // 优先匹配带数字的：downloadNews1..6；如没有，再退回纯 downloadNews
  const nums = flat.filter((x) => /^downloadNews\d+$/i.test(String(x?.slug || '')))
  const base = nums.length ? nums : flat.filter((x) => /^downloadNews$/i.test(String(x?.slug || '')))

  const rows = base.map((x) => {
    const baseViewCount = resolveViewCount(x)
    return {
      id: x.id,
      slug: x.slug,
      title: x.title || 'Compliance Policy Gateway',
      subtitle: x.subtitle || '',
      description: x.description || '',
      baseViewCount,
      viewCount: viewCountOverrides.value[x.id] ?? baseViewCount,
      file: extractFirstMedia(x),
    }
  })

  // 按 slug 里的数字升序（downloadNews1 → 6），downloadNews(无数字) 视为 0
  const numOf = (s = '') => {
    const m = String(s).match(/^downloadNews(\d+)$/i)
    return m ? parseInt(m[1], 10) : 0
  }
  rows.sort((a, b) => numOf(a.slug) - numOf(b.slug))

  return rows
})



/** 浏览量计数逻辑（首次展开时触发） */
// const NEWS_UID = 'api::news.news'
const NEWS_UID = 'api::new.new'

const viewedKey = (id) => `viewed:news:${id}`
const metricsURL = (id) => `${baseURL}/api/metrics/${encodeURIComponent(NEWS_UID)}/${id}/view`
async function recordView(row) {
  if (!row || !row.id || typeof window === 'undefined') return
  const key = viewedKey(row.id)
  let alreadyViewed = false
  try { alreadyViewed = Boolean(localStorage.getItem(key)) } catch (e) { /* ignore */ }
  if (alreadyViewed) return

  const current = viewCountOverrides.value[row.id] ?? row.viewCount ?? row.baseViewCount ?? 0
  const optimistic = current + 1
  viewCountOverrides.value = { ...viewCountOverrides.value, [row.id]: optimistic }

  try {
    const res = await fetch(metricsURL(row.id), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    })
    if (!res.ok) throw new Error(`metrics failed ${res.status}`)

    let payload = null
    try { payload = await res.json() } catch (e) { payload = null }
    const dataNode = payload?.data ?? payload
    const serverCount = resolveViewCount(dataNode)
    if (Number.isFinite(serverCount)) {
      viewCountOverrides.value = { ...viewCountOverrides.value, [row.id]: serverCount }
    }
    try { localStorage.setItem(key, '1') } catch (e) { /* ignore */ }
  } catch (err) {
    console.warn('[metrics view] failed', err)
    viewCountOverrides.value = { ...viewCountOverrides.value, [row.id]: current }
  }
}

/** 折叠状态（Accordion）：展开时首次记录浏览量 */
const openSlug = ref(null)
const toggleRow = (slug) => {
  const willOpen = openSlug.value !== slug
  openSlug.value = willOpen ? slug : null
  if (willOpen) {
    const row = visibleRows.value.find(r => r.slug === slug)
    recordView(row)
  }
}

/** 跳转至 Section 3（平滑滚动） */
const sec3Ref = ref(null)
const scrollToSec3 = () => {
  if (sec3Ref.value && sec3Ref.value.scrollIntoView) {
    sec3Ref.value.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// ✅ 新增：轮播分组需要的封面占位（按你项目已有占位图调整）
const FALLBACK_COVER = '/ui/home-logo.jpg'

// ✅ 新增：按 title 分组（每个分组 = 一个主标题 + 该标题下的所有条目）
const groups = computed(() => {
  const map = new Map()
  for (const row of downloads.value || []) {
    const t = row.title || 'Untitled'
    if (!map.has(t)) map.set(t, { title: t, items: [], cover: null })
    map.get(t).items.push(row)
  }
  const arr = Array.from(map.values()).map(g => {
    const firstWithImg = g.items.find(it => it.file && (it.file.previewUrl || it.file.url))
    g.cover = firstWithImg?.file?.previewUrl || firstWithImg?.file?.url || FALLBACK_COVER
    return g
  })
  return arr
})

// ✅ 新增：轮播当前分组索引 / 选中分组 / 当前分组标题
const currentGroupIndex = ref(0)
const currentGroup = computed(() => groups.value?.[currentGroupIndex.value] || null)
const fallbackTitle = computed(() => downloads.value?.[0]?.title || 'Compliance Policy Gateway')
const currentGroupTitle = computed(() => currentGroup.value?.title || fallbackTitle.value)
const slideDirection = ref('next')
// 恢复左右滑动动画，根据方向切换不同过渡类
const transitionName = computed(() => (slideDirection.value === 'next' ? 'slide-forward' : 'slide-backward'))

// ✅ 新增：Section3 可见数据 = 当前分组下的条目
const visibleRows = computed(() => {
  const t = currentGroupTitle.value
  return (downloads.value || []).filter(r => r.title === t)
})

// ✅ 新增：轮播控制与点击行为
function goPrev() {
  const total = groups.value.length
  if (!total) return
  slideDirection.value = 'prev'
  currentGroupIndex.value = (currentGroupIndex.value - 1 + total) % total
  openSlug.value = null
}
function goNext() {
  const total = groups.value.length
  if (!total) return
  slideDirection.value = 'next'
  currentGroupIndex.value = (currentGroupIndex.value + 1) % total
  openSlug.value = null
}
const inferDirection = (targetIndex) => {
  const total = groups.value.length
  if (!total) return 'next'
  const current = currentGroupIndex.value
  if (targetIndex === current) return slideDirection.value
  if ((current + 1) % total === targetIndex) return 'next'
  if ((current - 1 + total) % total === targetIndex) return 'prev'
  return targetIndex > current ? 'next' : 'prev'
}
function goToGroup(i) {
  if (i >= 0 && i < groups.value.length) {
    slideDirection.value = inferDirection(i)
    currentGroupIndex.value = i
    openSlug.value = null
  }
}
function revealDetails() {
  openSlug.value = visibleRows.value?.[0]?.slug || null
  scrollToSec3()
}

function onSlideClick() {
  revealDetails()
}

function onMoreClick(event) {
  event.stopPropagation()
  revealDetails()
}

watch(currentGroupIndex, () => {
  openSlug.value = null
})

/** SEO（可选） */
useHead(() => ({
  title: currentGroupTitle.value,
  meta: [{ name: 'description', content: 'Compliance Downloads' }],
}))



</script>

<template>
  <div class="download-page">

    <!-- ========= Section 2：HERO_IMG ========= -->
    <section class="hero" :style="`background-image:url('${HERO_IMG}')`">
      <div class="mask"></div>
    </section>

    <!-- ========= Section 2：主标题（与 Section3 联动） ========= -->
    <section id="sec2" class="container section section2">
      <div class="carousel" v-if="currentGroup">
        <button class="nav prev" type="button" @click.stop="goPrev" aria-label="Previous">
          ‹
        </button>

        <div class="slide-frame">
          <Transition :name="transitionName">
            <div class="slide" :key="currentGroup?.title || 'slide'" @click="onSlideClick">
              <img :src="currentGroup.cover" class="slide-img" alt="" />
              <div class="slide-caption">
                <h2 class="slide-title">{{ currentGroupTitle }}</h2>
                <button class="btn btn-primary btn-md" type="button" @click="onMoreClick">More</button>
              </div>
            </div>
          </Transition>
        </div>

        <button class="nav next" type="button" @click.stop="goNext" aria-label="Next">
          ›
        </button>
      </div>

      <div class="dots" v-if="groups.length > 1">
        <button v-for="(grp, idx) in groups" :key="grp.title" class="dot" :class="{ active: idx === currentGroupIndex }"
          type="button" @click="goToGroup(idx)" :aria-label="`Go to ${grp.title}`"></button>
      </div>
    </section>

    <!-- ========= Section 3：下拉折叠列表（Accordion） ========= -->
    <section id="sec3" ref="sec3Ref" class="container section section3">
      <div class="sec-title">

        <h3>{{ currentGroupTitle }}</h3>
        <div class="meta" v-if="visibleRows && visibleRows.length">共 {{ visibleRows.length }} 条</div>

      </div>



      <div v-if="pending" class="state">加载中…</div>
      <div v-else-if="error" class="state err">获取下载数据失败</div>
      <div v-else-if="!visibleRows || visibleRows.length === 0" class="state">暂无可下载文件</div>

      <div v-else class="accordion">
        <!-- 每行：subtitle；点击展开块状详情（description + 左文件大小 / 右下载按钮） -->
        <div v-for="row in visibleRows" :key="row.id" class="acc-item" :class="{ open: openSlug === row.slug }">
          <button class="acc-head" @click="toggleRow(row.slug)" :aria-expanded="openSlug === row.slug">
            <span class="acc-title">{{ row.subtitle || '(未命名子标题)' }}</span>
            <svg class="chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
              stroke-width="2">
              <path d="M6 9l6 6l6-6" />
            </svg>
          </button>

          <div class="acc-body" v-show="openSlug === row.slug">
            <div class="acc-card card--elevated">
              <div class="card-shadow"></div>

              <div class="acc-content">
                <div v-if="row.file && (row.file.previewUrl || row.file.url)" class="acc-cover">
                  <img :src="row.file.previewUrl || row.file.url"
                    :alt="row.file.alternativeText || row.subtitle || '封面'" />
                </div>
                <p class="acc-desc">{{ clamp(row.description, 500) }}</p>

                <div class="acc-footer">
                  <div class="metrics">
                    <div class="filesize">File Size: <strong>{{ formatFileSize(row.file?.size) }}</strong></div>
                    <div class="viewcount" v-if="row.viewCount !== undefined">Views: <strong>{{ row.viewCount
                    }}</strong></div>
                  </div>

                  <a v-if="row.file && row.file.url" class="btn btn-primary btn-md btn-download" :href="row.file.url"
                    target="_blank" rel="noopener">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"
                      class="icon-download" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download
                  </a>
                  <span v-else class="no-file">暂无文件</span>
                </div>
              </div>
            </div>
          </div>
        </div><!-- /acc-item -->
      </div><!-- /accordion -->
    </section>

    <!-- ========= Section 4： speakup ========= -->
    <section class="speakup">
      <div class="container speakup-inner">
        <div class="text">
          <h3 class="h2">Speak Up</h3>
          <ol class="list">
            <li>
              Contact compliance when you have concerns in the following ways.<br />
              Email to <a href="mailto:compliance.cn@zeiss.com">compliance.cn@zeiss.com</a>
            </li>
            <li>
              Scan QR Code to visit ZElSS China's WeChat Official Account and leave a message to Compliance
            </li>
          </ol>
        </div>
        <div class="qrcode">
          <img src="/ui/qrcode.png" alt="Speak Up QR Code" />
        </div>
      </div>
    </section>


  </div>
</template>





<style scoped>
/* --------------------------------------------简单可用 */

.download-page {
  background: #fff;
  color: #0f172a;
}

.hero {
  background-size: cover;
  background-position: center;
  min-height: 300px;
}

.carousel {
  position: relative;
  overflow: hidden;
  margin: 40px auto;
  max-width: 960px;
}

.carousel-track {
  display: flex;
  transition: transform 0.5s ease;
}

.carousel-item {
  min-width: 100%;
  padding: 20px;
  box-sizing: border-box;
  text-align: center;
}

.module-img {
  max-width: 200px;
  margin-bottom: 12px;
}

.module-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 8px;
}

.more-button {
  display: inline-block;
  background-color: #0ea5e9;
  color: white;
  padding: 8px 16px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 500;
}

.more-button:hover {
  background-color: #0284c7;
}

.carousel-controls {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 16px;
}

.carousel-controls button {
  background: #e5e7eb;
  border: none;
  padding: 8px 12px;
  font-size: 18px;
  border-radius: 6px;
  cursor: pointer;
}

.progress-bar {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}

.progress-dot {
  width: 12px;
  height: 12px;
  background: #e5e7eb;
  border-radius: 50%;
  transition: background 0.3s;
}

.progress-dot.active {
  background: #0ea5e9;
}



/* ===== Section 2 ===== */
.section2 .s2-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.section2 .s2-title {
  font-size: clamp(18px, 3.6vw, 24px);
  font-weight: 900;
  color: #0f172a;
}

.section2 .s2-cta {
  white-space: nowrap;
}

/* ===== Section 3（Accordion）===== */
.section3 .accordion {
  display: grid;
  gap: 10px;
}

.acc-item {
  border: 1px solid var(--c-border);
  border-radius: 12px;
  background: #fff;
  overflow: hidden;
}

.acc-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  background: #f8fafc;
  cursor: pointer;
  border: none;
  outline: none;
}

.acc-head:hover {
  background: #f1f5f9;
}

.acc-title {
  font-size: 15px;
  font-weight: 800;
  color: #0f172a;
  text-align: left;
}

.acc-item .chev {
  transition: transform .15s ease;
}

.acc-item.open .chev {
  transform: rotate(180deg);
}

.acc-body {
  padding: 12px;
}

.acc-card {
  position: relative;
  border-radius: 14px;
  overflow: visible;
}

.acc-card .card-shadow {
  position: absolute;
  z-index: 0;
  inset: 10px 8px 8px 8px;
  background: #f6f6f6;
  border: 1px solid var(--c-border);
  border-radius: 14px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, .06), 0 2px 6px rgba(15, 23, 42, .04);
}

.acc-content {
  position: relative;
  z-index: 1;
  padding: 12px;
}

.acc-cover {
  position: relative;
  width: 100%;
  margin: 4px 0 14px;
  display: flex;
  justify-content: center;
}

.acc-cover img {
  display: block;
  max-width: clamp(240px, 70%, 520px);
  width: 100%;
  height: auto;
  border-radius: 12px;
  object-fit: contain;
  background: #f8fafc;
  box-shadow: 0 6px 24px -12px rgba(15, 23, 42, .25);
}

.acc-desc {
  font-size: 14px;
  color: #334155;
  line-height: 1.7;
  white-space: pre-wrap;
  /* 兼容你返回文本中的 \n */
  margin: 4px 0 10px;
}

/* 底部左右布局 */
.acc-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
}

.metrics {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.metrics .filesize {
  font-size: 13px;
  color: #0f172a;
}

.metrics .viewcount {
  font-size: 12px;
  color: #475569;
}

.no-file {
  font-size: 13px;
  color: #64748b;
}

/* 按钮（复用全局） */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  padding: 10px 16px;
  font-weight: 700;
  border: 1px solid transparent;
  text-decoration: none;
  line-height: 1;
  transition: background-color .2s ease, box-shadow .2s ease, transform .1s ease;
}

.btn:active {
  transform: translateY(1px);
}

.btn-primary {
  background: var(--c-primary, #0ea5e9);
  color: #fff;
  border-color: rgba(14, 165, 233, .2);
}

.btn-primary:hover {
  background: #0284c7;
}

.btn-md {
  font-size: 15px;
  border-radius: 12px;
}

.btn-download {
  min-width: 140px;
}

/* ===== Section 3（Accordion）===== */



/* assets/css/download.css */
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

.download-page {
  color: var(--c-text);
  background: #fff;
}

/* —— 顶部 Hero —— */
.hero {
  position: relative;
  background-size: cover;
  background-position: center;
  min-height: 320px;
  display: flex;
  align-items: flex-end;
}

.mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, .15), rgba(0, 0, 0, .35) 60%);
}

.hero-inner {
  position: relative;
  z-index: 1;
  color: #fff;
  padding-bottom: 20px;
}

.title {
  font-size: clamp(22px, 4vw, 36px);
  font-weight: 800;
  margin: 6px 0;
}

.subtitle {
  margin: 4px 0 8px;
  opacity: .95;
  max-width: 760px;
}

/* —— Section 标题 —— */
.section {
  padding: 20px 0;
}

.sec-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.sec-title h2 {
  font-size: 18px;
  font-weight: 800;
}

/* —— 搜索区 —— */
.search-bar .search-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
}

.input {
  width: 100%;
  border: 1px solid var(--c-border);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
}

/* —— 通用按钮 —— */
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

.btn:active {
  transform: translateY(1px);
}

.btn-primary {
  background: var(--c-primary);
  color: #fff;
  border-color: rgba(14, 165, 233, .2);
}

.btn-primary:hover {
  background: #0284c7;
}

.btn-md {
  padding: 10px 16px;
  font-size: 15px;
  border-radius: 12px;
}

/* —— 上图下阴影块骨架 —— */
.card--elevated {
  position: relative;
  display: block;
  isolation: isolate;
}

.card-shadow {
  position: absolute;
  z-index: 0;
  inset: 12px 10px 10px 10px;
  background: #f6f6f6;
  border: 1px solid var(--c-border);
  border-radius: 14px;
  box-shadow: 0 8px 20px rgba(15, 23, 42, .06), 0 2px 6px rgba(15, 23, 42, .04);
}

/* —— DownFiles 列表 —— */
.downfiles {
  display: grid;
  gap: 12px;
}

.down-item {
  display: grid;
  grid-template-columns: 96px 1fr;
  gap: 12px;
  border-radius: 16px;
  overflow: visible;
  padding: 10px;
}

@media (max-width: 420px) {
  .down-item {
    grid-template-columns: 80px 1fr;
  }
}

.thumb-wrap {
  position: relative;
  z-index: 2;
  display: block;
  transform: translateY(6px);
}

.thumb {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 12px;
  display: block;
}

.thumb--placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 12px;
  background: #e5f3fb;
  color: #0369a1;
  border: 1px dashed #93c5fd;
}

.ext {
  font-weight: 800;
  font-size: 14px;
}

.body {
  position: relative;
  z-index: 2;
  padding: 12px 8px 12px 4px;
}

.h3 {
  font-size: 15px;
  font-weight: 800;
  line-height: 1.35;
}

.name {
  margin: 4px 0 6px;
}

.desc {
  font-size: 13px;
  color: #475569;
  line-height: 1.65;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 8px;
}

.filesize {
  font-size: 13px;
  color: #0f172a;
  font-weight: 700;
}

.btn-download {
  min-width: 120px;
}

/* —— 折叠/展开 —— */
.collapse-row {
  display: flex;
  justify-content: center;
  margin-top: 8px;
}

.collapse-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--c-border);
  border-radius: 999px;
  padding: 8px 14px;
  background: #fff;
  color: #0f172a;
  font-weight: 700;
}

.collapse-btn:hover {
  background: #f8fafc;
}

.chev {
  transition: transform .15s ease;
}

.chev.open {
  transform: rotate(180deg);
}

/* —— 固定浅灰说明区 —— */
.speakup {
  background: #f5f5f5;
  padding: 24px 0 28px;
  margin-top: 12px;
}

.speakup-inner {
  display: grid;
  grid-template-columns: 1fr 160px;
  gap: 16px;
  align-items: center;
}

@media (max-width: 640px) {
  .speakup-inner {
    grid-template-columns: 1fr;
  }
}

.list {
  margin: 8px 0 0 18px;
  color: #334155;
  line-height: 1.7;
}

.list a {
  color: #0369a1;
  text-decoration: underline;
}

.qrcode {
  justify-self: end;
}

.qrcode img {
  width: 160px;
  height: 160px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #fff;
}

/* —— 常规状态 —— */
.state {
  color: #666;
  padding: 12px 0;
}

.err {
  color: #b91c1c;
}





/* ====== Section2 布局与按钮对比 ====== */
.section2 .s2-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.section2 .s2-title {
  font-size: clamp(18px, 3.6vw, 24px);
  font-weight: 900;
  color: #0f172a;
  margin: 0;
}

/* ====== Section3 标题与分割线 ====== */
.section3 .sec-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.section3 .s3-title {
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
}

.section3 .s3-divider {
  height: 1px;
  background: #0a0a0a;
  /* 实体细线：与列表分割 */
  margin: 6px 0 12px 0;
}

/* ====== 高对比按钮（蓝底白字）、在灰底也醒目 ====== */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  padding: 10px 16px;
  font-weight: 700;
  line-height: 1;
  border: 1px solid transparent;
  cursor: pointer;
  text-decoration: none;
  transition: background-color .2s ease, box-shadow .2s ease, transform .1s ease;
}

.btn:active {
  transform: translateY(1px);
}

.btn-primary {
  background: #0ea5e9;
  /* 主蓝 */
  color: #fff;
  /* 白字 */
  border-color: rgba(14, 165, 233, .2);
  box-shadow: 0 8px 20px rgba(2, 132, 199, .25);
  /* 在灰底上更立体 */
}

.btn-primary:hover {
  background: #0284c7;
}

.btn-md {
  font-size: 15px;
}

.btn-download {
  min-width: 140px;
  gap: 6px;
  /* 图标与文案间距 */
}

/* ====== 折叠头部的箭头旋转（若你已有 acc-item/chev 类，可忽略） ====== */
.acc-item .chev {
  transition: transform .15s ease;
}

.acc-item.open .chev {
  transform: rotate(180deg);
}





/* ===== Section2 容器 ===== */
.section2 .s2-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.section2 .s2-title {
  font-size: clamp(18px, 3.6vw, 24px);
  font-weight: 900;
  color: #0f172a;
  margin: 0;
}

/* ===== 简洁轮播（1 屏 1 张，可左右切换） ===== */
.carousel {
  position: relative;
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.slide {
  width: clamp(320px, 72vw, 960px);
  width: 100%;
  max-width: 960px;
  aspect-ratio: 16 / 9;
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  border: 1px solid var(--c-border, #e5e7eb);
  background: #f8fafc;
}

.slide-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.slide-caption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 10px 12px;
  background: linear-gradient(180deg, rgba(2, 6, 23, 0) 0%, rgba(2, 6, 23, .55) 80%);
  color: #fff;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
}

.slide-title {
  font-weight: 800;
  font-size: 16px;
}

.slide-meta {
  font-size: 13px;
  opacity: .95;
}

.nav {
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid var(--c-border, #e5e7eb);
  background: #ffffff;
  color: #0f172a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
}

.nav:hover {
  background: #f8fafc;
}

.nav.prev {
  order: -1;
}

.nav.next {
  order: 1;
}

.dots {
  display: flex;
  gap: 6px;
  justify-content: center;
  margin-top: 8px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #cbd5e1;
  border: none;
  cursor: pointer;
}

.dot.active {
  background: #0ea5e9;
}

/* ===== 轮播滑动切换动画 ===== */
.slide-forward-enter-active,
.slide-forward-leave-active,
.slide-backward-enter-active,
.slide-backward-leave-active {
  transition: transform .45s ease, opacity .45s ease;
}

.slide-forward-enter-from,
.slide-backward-leave-to {
  transform: translateX(40%);
  opacity: 0;
}

.slide-forward-leave-to,
.slide-backward-enter-from {
  transform: translateX(-40%);
  opacity: 0;
}

.slide-forward-leave-active,
.slide-backward-leave-active {
  position: absolute;
  inset: 0;
}

/* 固定轮播容器尺寸：防止切换时高度或宽度跳动 */
.slide-frame {
  position: relative;
  width: clamp(520px, 70vw, 960px);
  height: 420px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--c-border, #e5e7eb);
  background: #f8fafc;
}

.slide {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.slide-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

@media (max-width: 640px) {
  .slide-frame {
    width: 100%;
    height: 240px;
    border-radius: 12px;
  }

  .slide {
    border-radius: inherit;
  }

  .slide-caption {
    padding: 8px 10px;
  }

  .slide-title {
    font-size: 14px;
  }

  .slide-caption .btn-md {
    padding: 8px 12px;
    font-size: 13px;
    border-radius: 10px;
  }
}

/* ===== Section3 标题与分割线（若未定义） ===== */
.section3 .sec-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.section3 .s3-title {
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
}

.section3 .s3-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 6px 0 12px 0;
}
</style>
