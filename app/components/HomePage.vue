<script setup lang="ts">
const props = defineProps<{ lang: 'es' | 'ca' }>()

const { data: page } = await useAsyncData(`home-${props.lang}`, () =>
  queryCollection('home').where('stem', '=', `home/${props.lang}`).first()
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

useHead({ htmlAttrs: { lang: props.lang } })
useSeoMeta({
  title: page.value.meta.title,
  description: page.value.meta.description,
  ogTitle: page.value.meta.title,
  ogDescription: page.value.meta.description,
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
  </div>
</template>
