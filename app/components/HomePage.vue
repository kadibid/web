<script setup lang="ts">
const props = defineProps<{ lang: 'es' | 'ca', variant?: string }>()

const { data: page } = await useAsyncData(`home-${props.lang}`, () =>
  queryCollection('home').where('stem', '=', `home/${props.lang}`).first()
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

// Las variantes de diseño se activan con html[data-variant] y no se indexan.
useHead({ htmlAttrs: props.variant ? { 'lang': props.lang, 'data-variant': props.variant } : { lang: props.lang } })
if (props.variant) useSeoMeta({ robots: 'noindex, nofollow' })

// En desarrollo, la portada actual (/) también muestra el selector para comparar.
// En la web generada (pnpm generate) no aparece en / ni en /ca.
const compareOnBase = import.meta.dev && props.lang === 'es'
useSeoMeta({
  title: page.value.seo.title,
  description: page.value.seo.description,
  ogTitle: page.value.seo.title,
  ogDescription: page.value.seo.description,
  ogImage: '/images/portada.jpg'
})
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
