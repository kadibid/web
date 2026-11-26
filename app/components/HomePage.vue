<script setup lang="ts">
const props = defineProps<{ variant?: string }>()

// El idioma lo decide @nuxtjs/i18n según la ruta (/, /ca, /en) y se usa
// para cargar content/home/<idioma>.yml. La clave depende del idioma, así que
// al cambiar de idioma sin recargar se vuelve a pedir el contenido.
const { locale } = useI18n()
const { data: page } = await useAsyncData(
  () => `home-${locale.value}`,
  () => queryCollection('home').where('stem', '=', `home/${locale.value}`).first()
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

// lang, dir, hreflang y og:locale los genera i18n.
// Las variantes de diseño se activan con html[data-variant] y no se indexan.
const i18nHead = useLocaleHead()
useHead(() => ({
  htmlAttrs: { ...i18nHead.value.htmlAttrs, ...(props.variant ? { 'data-variant': props.variant } : {}) },
  link: i18nHead.value.link,
  meta: i18nHead.value.meta
}))
if (props.variant) useSeoMeta({ robots: 'noindex, nofollow' })

useSeoMeta({
  title: () => page.value?.seo.title,
  description: () => page.value?.seo.description,
  ogTitle: () => page.value?.seo.title,
  ogDescription: () => page.value?.seo.description,
  ogImage: '/images/portada.jpg'
})

// En desarrollo, la portada actual también muestra el selector de variantes para comparar.
// En la web generada (pnpm generate) solo aparece en las páginas de variantes.
const compareOnBase = import.meta.dev
</script>

<template>
  <div v-if="page" class="site">
    <SiteHeader :nav="page.nav" />
    <main>
      <HeroSection :hero="page.hero" />
      <ProfileSection :perfil="page.perfil" />
      <AwardsSection :premios="page.premios" />
      <ResearchSection :investigacion="page.investigacion" />
      <ContactSection :contacto="page.contacto" />
    </main>
    <SiteFooter :footer="page.footer" />
    <VariantSwitcher v-if="variant || compareOnBase" :current="variant ?? ''" />
  </div>
</template>
