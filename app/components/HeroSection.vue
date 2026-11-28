<script setup lang="ts">
const props = defineProps<{
  hero: {
    name: string
    role: string
    summary: string
    ctaPrimary: string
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

// Cada mérito en dos partes: lo principal y el detalle tras « · » («Profesora Lectora» y
// «Universitat de Barcelona»). Se ven en columna, el detalle debajo; el « · » (.hero__cred-dot)
// queda en el HTML para que el texto se lea seguido sin estilos.
const credentials = computed(() => props.hero.credentials.map((c) => {
  const [main = '', ...sub] = c.split(' · ')
  return { text: c, main, parts: splitAcronym(main), sub: sub.join(' · ') }
}))
// Si lo principal empieza o termina con una sigla en mayúsculas («Grupo de investigación
// NURSEARCH», «NURSEARCH research group»), se separa: el resto va en .hero__cred-keep, que no se
// parte mientras quepa, para que el salto caiga junto a la sigla.
function splitAcronym(text: string) {
  const end = text.match(/^(.+) (\p{Lu}{3,})$/u)
  if (end) return { keep: end[1], acronym: end[2], first: false }
  const start = text.match(/^(\p{Lu}{3,}) (.+)$/u)
  if (start) return { keep: start[2], acronym: start[1], first: true }
  return null
}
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
          </div>
        </div>
      </div>
    </div>
    <ul class="hero__credentials">
      <li v-for="c in credentials" :key="c.text"><span class="hero__cred-main"><template v-if="c.parts"><template v-if="c.parts.first">{{ c.parts.acronym + " " }}</template><span class="hero__cred-keep">{{ c.parts.keep }}</span><template v-if="!c.parts.first">{{ " " + c.parts.acronym }}</template></template><template v-else>{{ c.main }}</template></span><template v-if="c.sub">{{ " " }}<span class="hero__cred-sub"><span class="hero__cred-dot">· </span>{{ c.sub }}</span></template></li>
    </ul>
  </section>
</template>
