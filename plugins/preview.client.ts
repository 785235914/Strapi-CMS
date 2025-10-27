import { defineNuxtPlugin, type NuxtApp } from 'nuxt/app'
import { useRoute } from 'vue-router'

// export default defineNuxtPlugin((nuxtApp: NuxtApp) => {
// 		const route = useRoute()
    
//   console.log('[DIAG routes]', router.getRoutes().map(r => r.path))
// 		const q = route?.query as Record<string, string | undefined> | undefined
// 	const hasQueryFlag = q?.preview === 'true'

// 	const hasCookie = document.cookie.split(';').some(c => c.trim().startsWith('nuxt-preview='))

// 		if (hasQueryFlag || hasCookie) {
// 			(nuxtApp as any).enablePreview()
// 	}
// })



export default defineNuxtPlugin((nuxtApp: NuxtApp) => {
  const route = useRoute()
  const state = route.query.state as string | undefined
  const hasCookie = document.cookie.split(';').some(c => c.trim().startsWith('nuxt-preview='))
  const hasQueryFlag = route.query.preview === 'true'
console.log(22222222)

  if (state === 'draft' || hasCookie || hasQueryFlag) {
    (nuxtApp as any).enablePreview()
  }
})
