<script setup lang="ts">
const props = withDefaults(defineProps<{
  name: string
  nav: {
    perfil: string
    premios: string
    investigacion: string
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

// Below 900px the section links fold into a menu (see .topbar in main.css).
const open = ref(false)
const toggle = ref<HTMLButtonElement | null>(null)

function close(returnFocus = false) {
  if (!open.value) return
  open.value = false
  if (returnFocus) toggle.value?.focus()
}

// Never leave the menu open once the bar is wide enough to show the links inline.
let wide: MediaQueryList | undefined
const onWide = (e: MediaQueryListEvent) => { if (e.matches) open.value = false }
onMounted(() => {
  mounted.value = true
  wide = window.matchMedia('(min-width: 900px)')
  wide.addEventListener('change', onWide)
})
onBeforeUnmount(() => wide?.removeEventListener('change', onWide))
</script>

<template>
  <header class="topbar" :class="{ 'topbar--open': open, 'topbar--page': !home }" @keydown.esc="close(true)">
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
      <nav id="topbar-nav" class="topbar__nav" @click="close()">
        <a :href="to('perfil')">{{ nav.perfil }}</a>
        <a :href="to('premios')">{{ nav.premios }}</a>
        <a :href="to('investigacion')">{{ nav.investigacion }}</a>
        <a :href="to('contacto')" class="btn btn--dark">{{ nav.contacto }}</a>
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
