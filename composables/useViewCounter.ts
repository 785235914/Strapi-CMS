import { onMounted, onBeforeUnmount, ref } from 'vue'
import { useRuntimeConfig } from '#app'

type Options = {
  uid: string;       // e.g. 'api::news.news'
  id: number | string;
  threshold?: number; // 可见比例，默认 0.4
  onceKey?: string;   // 自定义去重 key；默认自动生成
  trigger?: 'visible' | 'mount'; // 可见时触发 or 挂载即触发
}

export function useViewCounter(opts: Options) {
  const elRef = ref<HTMLElement | null>(null)
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase || '' // e.g. 'https://api.example.com'
  let observer: IntersectionObserver | null = null

  const key = opts.onceKey || `viewed-${opts.uid}-${opts.id}`

  const alreadyCounted = () => {
    try { return !!sessionStorage.getItem(key) } catch { return false }
  }
  const markCounted = () => {
    try { sessionStorage.setItem(key, '1') } catch {}
  }

  const postView = async () => {
    try {
      await $fetch(`${apiBase}/api/metrics/${encodeURIComponent(opts.uid)}/${opts.id}/view`, {
        method: 'POST',
      })
    } catch (e) {
      // 静默失败
      // console.error(e)
    }
  }

  const startVisibleObserver = () => {
    if (!process.client) return
    if (alreadyCounted()) return

    observer = new IntersectionObserver(async (entries) => {
      const entry = entries[0]
      if (entry.isIntersecting) {
        markCounted()
        observer?.disconnect()
        await postView()
      }
    }, { threshold: opts.threshold ?? 0.4 })

    if (elRef.value) observer.observe(elRef.value)
  }

  const triggerOnMount = async () => {
    if (!process.client) return
    if (alreadyCounted()) return
    markCounted()
    await postView()
  }

  onMounted(() => {
    if (opts.trigger === 'mount') {
      triggerOnMount()
    } else {
      startVisibleObserver()
    }
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
  })

  return { elRef }
}