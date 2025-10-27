// // utils/strapi.ts
// export function strapiBase() {
//   return useRuntimeConfig().public.strapiUrl.replace(/\/$/, '');
// }

// export function mediaURL(m: any): string {
//   // 兼容 Strapi v5：媒体字段需要 populate 才会有对象，属性名通常为 url
//   const url = m?.url || m?.data?.attributes?.url; // 兼容 v4/v5
//   if (!url) return '';
//   if (url.startsWith('http')) return url;
//   return `${strapiBase()}${url}`;
// }

// /**
//  * 构造带 preview 的通用 GET 请求 URL
//  * @param path 例如 '/api/articles'
//  * @param params 普通查询
//  * @param previewEnabled 是否预览
//  * @param extraPopulate 例如 'media'
//  */
// export function buildStrapiGetURL(path: string, params: Record<string, any> = {}, previewEnabled = false) {
//   const usp = new URLSearchParams();
//   for (const [k, v] of Object.entries(params)) {
//     if (v === undefined || v === null) continue;
//     usp.set(k, String(v));
//   }
//   if (previewEnabled) {
//     usp.set('publicationState', 'preview'); // 关键：草稿可见
//   }
//   const base = strapiBase();
//   return `${base}${path}${usp.toString() ? `?${usp.toString()}` : ''}`;
// }