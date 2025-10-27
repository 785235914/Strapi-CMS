// // composables/usePreview.ts
// export function usePreview() {
//   // 服务端/客户端都能读取 cookie
//   const cookie = useCookie('nuxt-preview', { sameSite: 'lax' });
//   const status = useCookie('nuxt-preview-status', { sameSite: 'lax' });

//   const enabled = computed(() => cookie.value === 'true');
//   const state = computed(() => status.value || 'published'); // 'draft' | 'published'

//   return { enabled, state };
// }