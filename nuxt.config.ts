// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  modules: ['@nuxt/content', '@nuxt/image'],
  image: { quality: 80 },
  css: ['~/assets/css/main.css', '~/assets/css/variants.css'],
  app: {
    head: {
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Sans:wght@400;500;600&display=swap'
        },
        { rel: 'icon', type: 'image/png', href: '/images/firma-verde.png' }
      ]
    }
  },
  nitro: {
    prerender: {
      routes: ['/', '/ca', '/sutil', '/editorial', '/atrevido']
    }
  }
})
