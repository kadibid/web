<script setup lang="ts">
defineProps<{
  investigacion: {
    title: string
    intro: string
    figure: { alt: string, lead: string, caption: string }
    evidenceLabel: string
    linkLabel: string
    lines: { area: string, title: string, description: string, evidence: string, href: string, more?: { label: string, href: string } }[]
    formats?: string
  }
}>()

// Enlaces internos («/tesis») con el prefijo del idioma y la ruta base.
const localePath = useLocalePath()
</script>

<template>
  <section id="investigacion" class="band band--paper">
    <div class="wrap">
      <div class="section-head">
        <h2 class="h2">{{ investigacion.title }}</h2>
        <p class="muted measure">{{ investigacion.intro }}</p>
      </div>
      <figure class="feature">
        <NuxtImg src="/images/congreso.jpg" :alt="investigacion.figure.alt" width="1000" height="1145" format="webp" sizes="400:100vw 720:50vw 1280:620px" loading="lazy" />
        <figcaption><strong>{{ investigacion.figure.lead }}</strong>, {{ investigacion.figure.caption }}</figcaption>
      </figure>
      <article v-for="l in investigacion.lines" :key="l.title" class="line">
        <div class="line__head">
          <span class="line__area">{{ l.area }}</span>
          <h3 class="line__title">{{ l.title }}</h3>
        </div>
        <p>{{ l.description }}</p>
        <div class="line__evidence">
          <strong>{{ investigacion.evidenceLabel }}</strong> {{ l.evidence }}
          <a :href="l.href" class="link-strong">{{ investigacion.linkLabel }}</a>
        </div>
        <NuxtLink v-if="l.more" :to="localePath(l.more.href)" class="line__more">{{ l.more.label }}<span aria-hidden="true"> →</span></NuxtLink>
      </article>
      <p v-if="investigacion.formats" class="muted formats">{{ investigacion.formats }}</p>
    </div>
  </section>
</template>
