<script setup lang="ts">
const props = defineProps<{
  hero: {
    name: string
    role: string
    summary: string
    ctaPrimary: string
    ctaSecondary: string
    photoAlt: string
    credentials: string[]
  }
}>()

// Nombre y apellidos en piezas separadas: en la portada actual van en una línea;
// algunas variantes los parten en dos.
const name = computed(() => {
  const [first = '', ...rest] = props.hero.name.split(' ')
  return { first, rest: rest.join(' ') }
})
</script>

<template>
  <section id="inicio" class="hero">
    <div class="hero__stage">
      <div class="hero__photo">
        <NuxtImg
          src="/images/portada.jpg"
          :alt="hero.photoAlt"
          width="1400"
          height="1866"
          format="webp"
          sizes="400:100vw 740:46vw 1280:46vw 1700:40vw"
          loading="eager"
          fetchpriority="high"
          preload
        />
        <div class="hero__fade" />
      </div>
      <div class="hero__content">
        <div class="hero__text">
          <h1 class="hero__name"><span class="hero__first">{{ name.first }}</span> <span class="hero__last">{{ name.rest }}</span></h1>
          <p class="hero__role">{{ hero.role }}</p>
          <p class="hero__summary">{{ hero.summary }}</p>
          <div class="hero__actions">
            <a href="#contacto" class="btn btn--dark">{{ hero.ctaPrimary }}</a>
            <a href="#perfil" class="link-strong">{{ hero.ctaSecondary }}</a>
          </div>
        </div>
      </div>
    </div>
    <ul class="hero__credentials">
      <li v-for="c in hero.credentials" :key="c">{{ c }}</li>
    </ul>
  </section>
</template>
