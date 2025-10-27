export default defineNuxtPlugin(() => {
  const router = useRouter()
  // 打印被注册的路由
  console.log('[Nuxt routes]', router.getRoutes().map(r => r.path))
})