<script setup lang="ts">
defineProps<{
  nav: {
    perfil: string
    premios: string
    investigacion: string
    contacto: string
  }
}>()

// Selector de idioma: un enlace por idioma configurado en @nuxtjs/i18n,
// que lleva a la misma página en ese idioma.
const { t, locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()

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
  wide = window.matchMedia('(min-width: 900px)')
  wide.addEventListener('change', onWide)
})
onBeforeUnmount(() => wide?.removeEventListener('change', onWide))
</script>

<template>
  <header class="topbar" :class="{ 'topbar--open': open }" @keydown.esc="close(true)">
    <div class="topbar__inner">
      <a href="#inicio" class="topbar__logo" @click="close()">
        <NuxtImg
          src="/images/firma-verde.png"
          alt="Khadija El Abidi"
          width="158"
          height="46"
          format="webp"
          densities="x1 x2"
        />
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
        <a href="#perfil">{{ nav.perfil }}</a>
        <a href="#premios">{{ nav.premios }}</a>
        <a href="#investigacion">{{ nav.investigacion }}</a>
        <a href="#contacto" class="btn btn--dark">{{ nav.contacto }}</a>
      </nav>
      <nav class="topbar__langs" :aria-label="t('language')">
        <NuxtLink
          v-for="l in locales"
          :key="l.code"
          :to="switchLocalePath(l.code)"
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
