// console.log(4444)
// ./nuxt-app/nuxt.config.ts
export default defineNuxtConfig({
  pages: true,   // 可省略，默认就是开启的
  // srcDir: 'nuxt-strapi-preview',  // ← 告诉 Nuxt 去这个目录找 app.vue / pages / server
  nitro: {
    // 可选：消除你日志里的 compatibilityDate 警告
    compatibilityDate: '2025-10-16',
  },
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      strapiUrl: process.env.STRAPI_URL || 'http://localhost:1337',
    },
    previewSecret: process.env.PREVIEW_SECRET || 'my-secret-key',
    experimental: {
    payloadExtraction: false, // 避免预览模式下静态缓存干扰
  },
  },
  //避免 /api/* 被 Vue Router 处理
  router: {
  options: {
    strict: true,
  },
  
  // 渲染 Strapi 默认 Blocks 富文本编辑器的 JSON 内容
  // modules: ['nuxt-strapi-blocks-renderer']


  modules: [
    // 'nuxt-strapi-blocks-renderer',
    '@nuxtjs/markdownit'
  ],

  // components: {
  //   dirs: [
  //     { path: 'node_modules/nuxt-strapi-blocks-renderer/dist/components', global: true }
  //   ]
  // },

  markdownit: {
    preset: 'default',
    linkify: true,
    breaks: true,
    injected: true
  }



},
});



// export default defineNuxtConfig({
//   modules: ['@nuxtjs/strapi'],
//   plugins: ['plugins/preview.client.ts'], // ✅ 正确路径
//   // @ts-ignore
//   strapi: {
//     url: process.env.STRAPI_URL || 'http://localhost:1337',
//     prefix: '/api',
//     version: 'v5'
//   },
//   runtimeConfig: {
//     public: {
//       strapiUrl: process.env.STRAPI_URL || 'http://localhost:1337',
//     }
//   },
//   routeRules: {
//     '/**': {
//       headers: {
//         'Content-Security-Policy': "frame-ancestors 'self' http://localhost:1337"
//       }
//     }
//   }
// })


// // nuxt.config.ts  —— 新增文件
// export default defineNuxtConfig({
    
//   imports: {
//     autoImport: true
//   },
  
//   // 运行时配置：前端可用的 Strapi 地址
//   runtimeConfig: {
//     public: {
//       strapiUrl: process.env.STRAPI_URL || 'http://localhost:1337'
//     }
//   },

//   // 方式 A：使用 Nitro routeRules 写响应头（简单直接）
//   routeRules: {
//     '/**': {
//       headers: {
//         // 允许被 Strapi 管理端嵌入（改为你的 Strapi 后台地址）
//         'Content-Security-Policy': "frame-ancestors 'self' http://localhost:1337"
//       }
//     }
//   },

//   // 如果你改用 nuxt-security 模块（方式 B），启用下述配置并去掉上面的 routeRules：
// //   modules: ['nuxt-security'],
// //   security: {
// //     headers: {
// //       contentSecurityPolicy: {
// //         'frame-ancestors': ["'self'", "http://localhost:1337"]
// //       }
// //     }
// //   }
  
// })


// export default defineNuxtConfig({
//   modules: ['@nuxtjs/strapi'],
//   plugins: ['~/plugins/preview.client.ts'],
//   strapi: {
//     url: process.env.STRAPI_URL || 'http://localhost:1337',
//     prefix: '/api',
//     version: 'v5'
//   }
// })
