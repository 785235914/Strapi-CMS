

// // ✅ Nuxt 后端接口：server/api/preview.ts
// import { defineEventHandler, getQuery, setCookie, sendRedirect, createError } from 'h3'

// export default defineEventHandler(async (event) => {
//   const query = getQuery(event)
//   const slug = query.slug
//   const directUrl = query.url
//   const secret = query.secret
//   const status = query.status

//   const expectedSecret = process.env.PREVIEW_SECRET || 'my-secret-key'
//   if (!secret || secret !== expectedSecret) {
//     throw createError({ statusCode: 401, statusMessage: 'Invalid preview token' })
//   }

//   if (!directUrl && !slug) {
//     throw createError({ statusCode: 400, statusMessage: 'Missing slug or url' })
//   }

//   setCookie(event, 'nuxt-preview', 'true', { path: '/', httpOnly: false, sameSite: 'lax' })
//   if (status) {
//     setCookie(event, 'nuxt-preview-status', status, { path: '/', httpOnly: false, sameSite: 'lax' })
//   }

//   const targetUrl = `${directUrl || `/article/${slug}`}?preview=true`
//   return sendRedirect(event, targetUrl)
// })

// -----------------------------------------------------------------------------------------------------

// import { defineEventHandler, getQuery, setCookie, sendRedirect, createError, getRequestURL } from 'h3'
// // Nuxt server route to initiate Preview Mode from Strapi or admin
// export default defineEventHandler(async (event) => {
// 	const query = getQuery(event) as Record<string, string | undefined>
// 		const type = query.type || 'article'
// 		const slug = query.slug
// 		const directUrl = query.url // e.g. "/article/test"
// 	const secret = query.secret
// 	const status = query.status // e.g. 'draft' or 'published', optional
// console.log(33333333333333333)

// 	// Require secret for enabling preview mode
// 	const expectedSecret = process.env.PREVIEW_SECRET || 'my-secret-key'
// 	if (!secret || secret !== expectedSecret) {
// 		throw createError({ statusCode: 401, statusMessage: 'Invalid preview token' })
// 	}

// 		// When Strapi provides a full URL path, use it; otherwise require slug
// 		if (!directUrl && !slug) {
// 			throw createError({ statusCode: 400, statusMessage: 'Missing slug or url' })
// 		}

// 	// Set a cookie to mark preview mode; client plugin will enable it
// 	setCookie(event, 'nuxt-preview', 'true', {
// 		path: '/',
// 		httpOnly: false,
// 		sameSite: 'lax',
// 	})

// 	// Optionally persist token/status if needed
// 	if (status) {
// 		setCookie(event, 'nuxt-preview-status', status, { path: '/', httpOnly: false, sameSite: 'lax' })
// 	}
// 	// Redirect to the actual page; build absolute URL to avoid Strapi-domain resolution
// 	const path = directUrl
// 	  ? directUrl
// 	  : (type === 'article' ? `/article/${slug}` : `/${type}/${slug}`)

// 	const reqUrl = getRequestURL(event)
// 	const origin = `${reqUrl.protocol}//${reqUrl.host}`
// 	const absoluteUrl = path.startsWith('http') ? path : `${origin}${path}`

// 	return sendRedirect(event, absoluteUrl)
// })
