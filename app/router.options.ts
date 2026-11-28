import type { RouterConfig } from '@nuxt/schema'
import type { RouteLocationNormalized } from 'vue-router'
import { START_LOCATION } from 'vue-router'

// Scroll al navegar. Sustituye al de Nuxt por dos cosas (2026-11-28, a petición del usuario):
// - Al cambiar de idioma, sigues en el mismo punto del contenido (utils/scrollAnchor.ts).
// - Al ir a otra página, empieza arriba al instante. html tiene scroll-behavior: smooth (para los
//   enlaces del menú a cada sección), y sin behavior: 'instant' la página nueva se pintaba a la
//   altura de la anterior y subía animada, como si siguieras en la misma página.
// Con «Atrás» y «Adelante» vuelve a donde estabas, también sin animación.
// Como Nuxt, espera a que la página nueva esté pintada (page:loading:end).
export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    const anchor = pendingLocaleAnchor.value
    pendingLocaleAnchor.value = undefined

    if (from === START_LOCATION) return savedPosition ?? (to.hash ? hashPosition(to) : false)
    // Misma página: los enlaces a secciones son <a href="#…"> normales y el navegador ya baja
    // (con animación) respetando la barra fija.
    if (!isLocaleSwitch(to, from) && samePath(to, from)) return savedPosition ?? false

    const nuxtApp = useNuxtApp()
    const router = useRouter()
    return new Promise((resolve) => {
      const done = () => requestAnimationFrame(() => {
        if (router.currentRoute.value.fullPath !== to.fullPath) return resolve(false)
        if (savedPosition) return resolve({ ...savedPosition, behavior: 'instant' })
        if (anchor !== undefined) return resolve({ top: anchor ? scrollAnchorTop(anchor) : 0, behavior: 'instant' })
        if (to.hash) return resolve(hashPosition(to))
        resolve({ top: 0, left: 0, behavior: 'instant' })
      })
      nuxtApp.hooks.hookOnce('page:loading:end', done)
    })
  }
}

const samePath = (a: RouteLocationNormalized, b: RouteLocationNormalized) => a.path.replace(/\/$/, '') === b.path.replace(/\/$/, '')

function hashPosition(to: RouteLocationNormalized) {
  const top = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  return { el: to.hash, top, behavior: 'instant' as const }
}
