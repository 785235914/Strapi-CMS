
// // ./strapi/config/plugins.ts
// export default ({ env }) => ({
//   'preview-button': {
//     enabled: true,
//     config: {
//       contentTypes: [
//         {
//           uid: 'api::article.article',
//           targetField: 'slug',
//           draft: {
//             // 点击“预览”按钮 -> 由前端 /api/preview 接管
//             url: `${env('PREVIEW_URL')}/api/preview?url=/article/{slug}&status=draft&secret=${env('PREVIEW_SECRET')}`,
//           },
//           published: {
//             // 已发布时的“在线查看”
//             url: `${env('PREVIEW_URL')}/article/{slug}`,
//           },
//         },          
//       ],
//     },
//   },
// });


// export default ({ env }) => ({
//   'preview-button': {
//     enabled: true,
//     config: {
//       contentTypes: [
//         {
//           uid: 'api::article.article',
//           targetField: 'slug',
//           draft: {
//             url: `${env('PREVIEW_URL')}/api/preview?type=article&slug={slug}&url=/article/{slug}&status=draft&secret=${env('PREVIEW_SECRET')}`,
//           },
//           published: {
//             url: `${env('PREVIEW_URL')}/api/preview?type=article&slug={slug}&url=/article/{slug}&status=published`,
//           },
//         },
//         {
//           uid: 'api::module.module',
//           targetField: 'slug',
//           draft: {
//             url: `${env('PREVIEW_URL')}/api/preview?type=module&slug={slug}&url=/modules/{slug}&status=draft&secret=${env('PREVIEW_SECRET')}`,
//           },
//           published: {
//             url: `${env('PREVIEW_URL')}/api/preview?type=module&slug={slug}&url=/modules/{slug}&status=published`,
//           },
//         },
//         {
//           uid: 'api::news.news',
//           targetField: 'slug',
//           draft: {
//             url: `${env('PREVIEW_URL')}/api/preview?type=news&slug={slug}&url=/news/{slug}&status=draft&secret=${env('PREVIEW_SECRET')}`,
//           },
//           published: {
//             url: `${env('PREVIEW_URL')}/api/preview?type=news&slug={slug}&url=/news/{slug}&status=published`,
//           },
//         },
//       ],
//     },
//   },
// });


// export default ({ env }) => ({
//   'preview-button': {
//     enabled: true,
//     config: {
//       contentTypes: [
//         {
//           uid: 'api::article.article',
//           targetField: 'slug',
//           draft: {
//             url: `${env('PREVIEW_URL')}/article/{slug}?state=draft&secret=${env('PREVIEW_SECRET')}`,
//           },
//           published: {
//             url: `${env('PREVIEW_URL')}/article/{slug}?state=published`,
//           },
//         },
//       ],
//     },
//   },
// });


// export default ({ env }) => ({
//   // ...existing config...
//   'preview-button': {
//     enabled: true,
//     config: {
//       contentTypes: [
//         {
//           uid: 'api::article.article',
//           targetField: 'slug',
//           draft: {
//             // url: 'http://localhost:3000/api/preview?type=article&slug={slug}',
//             url: 'http://localhost:3000/api/preview?url=/article/{slug}',
//             query: {
//               preview: true,
//             },
//           },
//           published: {
//             url: 'http://localhost:3000/article/{slug}',
//             basePath: 'articles',
//           },
//         },
//       ],
//     },
//   },
// });
