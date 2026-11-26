<script setup lang="ts">
defineProps<{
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
          <h1 class="hero__name">{{ hero.name }}</h1>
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
