<script setup lang="ts">
const props = withDefaults(defineProps<{
  name: string
  nav: {
    perfil: string
    premios: string
    investigacion: string
    tesis: string
    contacto: string
  }
  // false en las demás páginas (la de la tesis): el nombre se ve siempre y lleva a la portada,
  // y los enlaces de secciones van a la portada (/#perfil…) en lugar de a anclas de esta página.
  home?: boolean
}>(), { home: true })

const localePath = useLocalePath()
const router = useRouter()
// Destino de cada enlace de sección: el ancla en la portada, o la portada + ancla desde otra
// página. Son enlaces normales (no NuxtLink) para que el navegador baje al ancla respetando
// scroll-padding-top (la barra fija); router.resolve añade la ruta base de GitHub Pages.
const homeHref = computed(() => router.resolve(localePath('/')).href)
const to = (id: string) => props.home ? `#${id}` : `${homeHref.value}#${id}`

// Secciones de la portada en el menú, en orden. «Tesis» (otra página) y «Contacto» van aparte.
const sections = computed(() => [
  { id: 'perfil', label: props.nav.perfil },
  { id: 'premios', label: props.nav.premios },
  { id: 'investigacion', label: props.nav.investigacion },
])

// Mismas piezas que el título de la portada (HeroSection), para animar cada palabra.
const nameParts = computed(() => {
  const [first = '', ...rest] = props.name.split(' ')
  return { first, rest: rest.join(' ') }
})

// Selector de idioma: un enlace por idioma configurado en @nuxtjs/i18n,
// que lleva a la misma página en ese idioma.
const { t, locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()
// El servidor no recibe el #ancla de la URL; si los enlaces lo incluyeran desde el principio,
// al cargar /#perfil el HTML del servidor y el del cliente no coincidirían (aviso de
// hidratación). Se añade al montar, para que cambiar de idioma siga en la misma sección.
const mounted = ref(false)
const langPath = (code: typeof locale.value) => {
  const path = switchLocalePath(code)
  return mounted.value ? path : path.split('#')[0]
}

// Sección de la portada que se está leyendo (la que cruza la línea bajo la barra). Se marca en
// su enlace con data-active; el diseño actual no lo usa, las variantes del menú sí.
const active = ref('')
let spy: IntersectionObserver | undefined
function watchSections() {
  if (!props.home) return
  const els = [...sections.value.map(s => s.id), 'contacto']
    .map(id => document.getElementById(id))
    .filter((el): el is HTMLElement => !!el)
  const visible = new Set<string>()
  spy = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)
    active.value = els.map(el => el.id).find(id => visible.has(id)) ?? ''
  }, { rootMargin: '-64px 0px -60% 0px' })
  els.forEach(el => spy!.observe(el))
}

// Por debajo de 900px los enlaces se pliegan en un menú (ver .topbar en main.css).
const open = ref(false)
const toggle = ref<HTMLButtonElement | null>(null)

function close(returnFocus = false) {
  if (!open.value) return
  open.value = false
  if (returnFocus) toggle.value?.focus()
}

// Al ensanchar la ventana, cerrar el menú si el botón «Menú» deja de verse (alguna variante
// lo mantiene a todos los anchos).
let wide: MediaQueryList | undefined
const onWide = () => {
  if (toggle.value && getComputedStyle(toggle.value).display === 'none') open.value = false
}
onMounted(() => {
  mounted.value = true
  wide = window.matchMedia('(min-width: 900px)')
  wide.addEventListener('change', onWide)
  watchSections()
})
onBeforeUnmount(() => {
  wide?.removeEventListener('change', onWide)
  spy?.disconnect()
})
</script>

<template>
  <header id="cabecera" class="topbar" :class="{ 'topbar--open': open, 'topbar--page': !home }" @keydown.esc="close(true)">
    <div class="topbar__inner">
      <!-- El nombre de la barra está oculto en la portada; al bajar, useTitleDock lo trae
           desde el título de la portada (cada palabra por separado). -->
      <a :href="home ? '#inicio' : homeHref" class="topbar__logo topbar__name" @click="close()">
        <span class="topbar__first">{{ nameParts.first }}</span> <span class="topbar__last">{{ nameParts.rest }}</span>
      </a>
      <button
        ref="toggle"
        type="button"
        class="topbar__toggle"
        :aria-expanded="open"
        aria-controls="topbar-nav"
        @click="open = !open"
      >
        <span class="topbar__toggle-icon" aria-hidden="true" />
        {{ t('menu') }}
      </button>
      <!-- .topbar__arrow está oculta en el diseño actual; la usan las variantes. -->
      <nav id="topbar-nav" class="topbar__nav" @click="close()">
        <a v-for="s in sections" :key="s.id" :href="to(s.id)" :data-active="active === s.id || undefined">{{ s.label }}</a>
        <!-- La única página aparte de la portada. En /tesis, NuxtLink le pone aria-current="page". -->
        <NuxtLink :to="localePath('/tesis')" class="topbar__page"><span class="topbar__label">{{ nav.tesis }}<span class="topbar__arrow" aria-hidden="true">→</span></span></NuxtLink>
        <a :href="to('contacto')" class="btn btn--dark" :data-active="active === 'contacto' || undefined">{{ nav.contacto }}</a>
      </nav>
      <nav class="topbar__langs" :aria-label="t('language')">
        <NuxtLink
          v-for="l in locales"
          :key="l.code"
          :to="langPath(l.code)"
          :lang="l.code"
          :hreflang="l.language"
          :aria-label="l.name"
          :aria-current="l.code === locale ? 'true' : undefined"
          @click="close()"
        >{{ l.code.toUpperCase() }}</NuxtLink>
      </nav>
    </div>
  </header>
</template>
