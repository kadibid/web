// https://nuxt.com/docs/api/configuration/nuxt-config

// Ruta base de la web: «/» en local; en GitHub Pages sin dominio propio, «/<repositorio>/»
// (la pone el workflow con NUXT_APP_BASE_URL). Las rutas a public/ escritas a mano la necesitan.
const base = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  modules: ['@nuxt/content', '@nuxt/image', '@nuxtjs/i18n'],
  // Idiomas: castellano en /, catalán en /ca e inglés en /en.
  // Los textos de la web están en content/home/<idioma>.yml; i18n/locales/ solo guarda
  // las pocas etiquetas de interfaz que no son contenido (p. ej. «Menú»).
  i18n: {
    defaultLocale: 'es',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'es', language: 'es-ES', name: 'Castellano', file: 'es.json' },
      { code: 'ca', language: 'ca-ES', name: 'Català', file: 'ca.json' },
      { code: 'en', language: 'en', name: 'English', file: 'en.json' }
    ],
    detectBrowserLanguage: false
    // baseUrl: pendiente del dominio definitivo; hace que hreflang y canonical sean URLs absolutas.
  },
  image: { quality: 80 },
  css: ['~/assets/css/main.css', '~/assets/css/variants.css', '~/assets/css/tesis.css', '~/assets/css/ficha.css'],
  app: {
    head: {
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap'
        },
        { rel: 'icon', type: 'image/png', href: `${base}images/firma-verde.png` }
      ]
    }
  },
  nitro: {
    prerender: {
      routes: ['/', '/ca', '/en', '/tesis', '/ca/tesis', '/en/tesis']
    }
  }
})
