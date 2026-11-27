<script setup lang="ts">
import { SECTION_VARIANTS, VARIANTS_STORAGE_KEY } from '~/utils/variants'

// El idioma lo decide @nuxtjs/i18n según la ruta (/, /ca, /en) y se usa
// para cargar content/home/<idioma>.yml. La clave depende del idioma, así que
// al cambiar de idioma sin recargar se vuelve a pedir el contenido.
const { locale } = useI18n()
const { data: page } = await useAsyncData(
  () => `home-${locale.value}`,
  () => queryCollection('home').where('stem', '=', `home/${locale.value}`).first()
)
// Fichas de los premios (content/premios): se abren en un panel sobre cada tarjeta.
const { data: fichas } = await useAsyncData(
  () => `premios-fichas-${locale.value}`,
  () => queryCollection('premios').where('stem', '=', `premios/${locale.value}`).first()
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

// lang, dir, hreflang y og:locale los genera i18n.
const i18nHead = useLocaleHead()
useHead(() => ({
  htmlAttrs: i18nHead.value.htmlAttrs,
  link: i18nHead.value.link,
  meta: i18nHead.value.meta
}))

// Variantes por sección en revisión (app/utils/variants.ts): mientras haya alguna, se muestra
// el selector, y este script aplica la elección guardada antes de pintar la página.
const hasVariants = SECTION_VARIANTS.length > 0
if (hasVariants) {
  useHead({
    script: [{
      key: 'section-variants',
      tagPosition: 'head',
      innerHTML: `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(VARIANTS_STORAGE_KEY)})||'{}');for(var k in s)document.documentElement.setAttribute('data-v-'+k,s[k])}catch(e){}`
    }]
  })
}

useSeoMeta({
  title: () => page.value?.seo.title,
  description: () => page.value?.seo.description,
  ogTitle: () => page.value?.seo.title,
  ogDescription: () => page.value?.seo.description,
  // Con la ruta base (en GitHub Pages sin dominio, «/<repositorio>/»).
  ogImage: `${useRuntimeConfig().app.baseURL}images/portada.jpg`
})

// Un scroll corto en la portada termina de llevar a «Sobre mí» (o de volver arriba).
useHeroSnap()
// Al salir de la portada, su título sube y se encoge hasta la barra superior.
useTitleDock()
</script>

<template>
  <div v-if="page" class="site">
    <SiteHeader :name="page.hero.name" :nav="page.nav" />
    <main>
      <HeroSection :hero="page.hero" />
      <ProfileSection :perfil="page.perfil" />
      <AwardsSection :premios="page.premios" :fichas="fichas ?? undefined" />
      <ResearchSection :investigacion="page.investigacion" />
      <ContactSection :contacto="page.contacto" />
    </main>
    <SiteFooter :footer="page.footer" />
    <ClientOnly v-if="hasVariants"><VariantSwitcher /></ClientOnly>
  </div>
</template>
