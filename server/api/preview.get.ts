// // ./nuxt-app/server/api/preview.get.ts
// import { defineEventHandler, getQuery, setCookie, sendRedirect, createError } from 'h3'

// // 该路由用于 Strapi Open Preview 和“预览按钮”的统一入口
// export default defineEventHandler(async (event) => {
//   const { url, type, slug, secret, status } = getQuery(event) as {
//     url?: string
//     type?: string
//     slug?: string
//     secret?: string
//     status?: 'draft' | 'published'
//   }
// console.log(`input preview.get.ts 11111`);

//   const expectedSecret = process.env.PREVIEW_SECRET || 'my-secret-key'
//   if (!secret || secret !== expectedSecret) {
//     throw createError({ statusCode: 401, statusMessage: 'Invalid preview token' })
//   }

//   // 允许两种方式：1) 直接传完整路径 url；2) 传 type+slug
//   if (!url && !slug) {
//     throw createError({ statusCode: 400, statusMessage: 'Missing slug or url' })
//   }

//   // 写一个轻量 cookie 表示已进入预览模式（非 HttpOnly 便于客户端检测）
//   setCookie(event, 'nuxt-preview', 'true', {
//     path: '/',
//     httpOnly: false,
//     sameSite: 'lax',
//   })

//   if (status) {
//     setCookie(event, 'nuxt-preview-status', status, { path: '/', httpOnly: false, sameSite: 'lax' })
//   }

//   const path = url ? String(url) : (type === 'article' ? `/article/${slug}` : `/${type}/${slug}`)
//   // 附上 ?preview=true —— Nuxt 会自动识别并启用 Preview Mode
//   const target = path.includes('?') ? `${path}&preview=true` : `${path}?preview=true`

//   return sendRedirect(event, target, 302)
// })


import { defineEventHandler, getQuery, setCookie, sendRedirect, createError } from 'h3';

export default defineEventHandler(async (event) => {
  const { url, type, slug, secret, status } = getQuery(event) as {
    url?: string;
    type?: string;
    slug?: string;
    secret?: string;
    status?: 'draft' | 'published';
  };

  console.log('Preview API triggered');
  console.log('Query:', { url, type, slug, secret, status });

  // if (url.includes('download')) return
  // ← 下载页不重定向
  if (event.path === '/download' || event.path === '/downloads' || event.path.includes('download')) return


  const expectedSecret = process.env.PREVIEW_SECRET || 'my-secret-key';
  if (!secret || secret !== expectedSecret) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid preview token' });
  }

  if (!url && !slug) {
    throw createError({ statusCode: 400, statusMessage: 'Missing slug or url' });
  }

  setCookie(event, 'nuxt-preview', 'true', {
    path: '/',
    httpOnly: false,
    sameSite: 'lax',
  });

  if (status) {
    setCookie(event, 'nuxt-preview-status', status, {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
    });
  }

  // const path = url ? String(url) : (type === 'article' ? `/article/${slug}` : `/${type}/${slug}`);
  // const target = path.includes('?') ? `${path}&preview=true` : `${path}?preview=true`;
  const path = url ? String(url) : `/${type}/${slug}`;
  const target = path.includes('?') ? `${path}&preview=true` : `${path}?preview=true`;
  
  console.log('sendRedirect event:', { event });
  console.log('sendRedirect target:', { target });


  return sendRedirect(event, target, 302);
});




// // utils/preview.ts
// export const getPreviewPathname = (uid: string, { locale, document }: { locale?: string, document: { slug?: string } }): string => {
//   const { slug } = document;
//   switch (uid) {
//     case 'api::page.page':
//       switch (slug) {
//         case 'homepage': return `/${locale || ''}`.replace(/\/$/, '') || '/';
//         case 'pricing': return '/pricing';
//         case 'contact': return '/contact';
//         case 'faq': return '/faq';
//         default: return `/${slug}`;
//       }
//     case 'api::product.product':
//       return slug ? `/products/${slug}` : '/products';
//     case 'api::article.article':
//       return slug ? `/article/${slug}` : '/article';
//     case 'api::module.module':
//       return slug ? `/module/${slug}` : '/module';
//     case 'api::new.new':
//       return slug ? `/new/${slug}` : '/new';
//     default:
//       return '/404';
//   }
// };



// // server/api/preview.get.ts
// import { defineEventHandler, getQuery, setCookie, sendRedirect, createError, getRequestURL } from 'h3'

// export default defineEventHandler(async (event) => {
//   const q = getQuery(event) as Record<string, string | undefined>
//   const { url, slug, type, uid, locale } = q
//   const secret = q.secret
//   const status = q.status || q.state
//   const expectedSecret = process.env.PREVIEW_SECRET || 'my-secret-key'
//   if (secret && secret !== expectedSecret) {
//     throw createError({ statusCode: 401, statusMessage: 'Invalid preview token' })
//   }

//   if (!url && !slug) {
//     throw createError({ statusCode: 400, statusMessage: 'Missing slug or url' })
//   }

//   setCookie(event, 'nuxt-preview', 'true', { path: '/', httpOnly: false, sameSite: 'lax' })
//   if (status) {
//     setCookie(event, 'nuxt-preview-status', status, { path: '/', httpOnly: false, sameSite: 'lax' })
//   }

//   let path = url
//   if (!path) {
//     const resolvedUid = uid || (type ? `api::${type}.${type}` : '')
//     path = getPreviewPathname(resolvedUid, { locale, document: { slug } })
//   }

//   const reqUrl = getRequestURL(event)
//   const origin = `${reqUrl.protocol}//${reqUrl.host}`
//   const absoluteUrl = path!.startsWith('http') ? path! : `${origin}${path}`

//   return sendRedirect(event, absoluteUrl, 302)
// })
