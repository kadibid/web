<script setup lang="ts">
defineProps<{
  premios: {
    title: string
    subtitle?: string
    items: { year?: string, title: string, org: string, description: string, photo?: string, photoAlt?: string, photoPosition?: string, link?: { label: string, href: string } }[]
    more?: { label: string, text: string }
  }
}>()

const { t } = useI18n()
const localePath = useLocalePath()

// Los premios van en una pista (.awards__track). En el diseño actual es una lista normal; las
// variantes de carrusel (app/assets/css/variants.css) la convierten en una fila con scroll
// horizontal y muestran las flechas, que aquí avanzan de tarjeta en tarjeta.
const track = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)
const visible = ref({ from: 1, to: 1 })
// Tarjeta girada con un toque (en pantallas táctiles no hay cursor encima).
const flipped = ref<number | null>(null)
// Con ratón ya gira al pasar por encima; el toque solo cuenta donde no hay cursor.
const toggle = (i: number) => {
  if (window.matchMedia('(hover: hover)').matches) return
  flipped.value = flipped.value === i ? null : i
}

const update = () => {
  const el = track.value
  if (!el) return
  atStart.value = el.scrollLeft <= 2
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
  // Qué tarjetas se ven enteras (o casi): para el contador «1–3 de 6» de la variante con contador.
  const box = el.getBoundingClientRect()
  const seen = [...el.children].flatMap((c, i) => {
    const r = c.getBoundingClientRect()
    return Math.min(r.right, box.right) - Math.max(r.left, box.left) >= r.width * 0.9 ? [i + 1] : []
  })
  if (seen.length) visible.value = { from: seen[0]!, to: seen[seen.length - 1]! }
}

// Va al inicio de la tarjeta siguiente (o anterior). Así funciona aunque las tarjetas no midan
// lo mismo (en «Carrusel destacado» la primera es el doble de ancha).
const step = (dir: number) => {
  const el = track.value
  if (!el) return
  const box = el.getBoundingClientRect()
  const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0
  const stops = [...el.children].map(c => c.getBoundingClientRect().left - box.left - pad + el.scrollLeft)
  const x = el.scrollLeft
  const target = dir > 0 ? stops.find(s => s > x + 2) : stops.reverse().find(s => s < x - 2)
  el.scrollTo({ left: target ?? (dir > 0 ? el.scrollWidth : 0), behavior: 'smooth' })
}

// Trama de puntos de la variante «Mosaico con trama»: puntos que crecen hacia la esquina
// inferior derecha (viewBox de 320 × 240, un punto cada 20).
const dots = Array.from({ length: 16 * 12 }, (_, n) => {
  const x = (n % 16) * 20 + 10
  const y = Math.floor(n / 16) * 20 + 10
  const t = (x / 320 + y / 240) / 2
  return { x, y, r: +(8.5 * t ** 2.4).toFixed(2) }
}).filter(d => d.r >= 0.8)

let observer: ResizeObserver | undefined
onMounted(() => {
  update()
  // También se vigilan las tarjetas: al cambiar de variante, la pista puede pasar a tener
  // scroll horizontal sin que cambie su propio tamaño.
  observer = new ResizeObserver(update)
  if (track.value) for (const el of [track.value, ...track.value.children]) observer.observe(el)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <section id="premios" class="band band--pine">
    <div class="wrap">
      <div class="section-head">
        <h2 class="h2">{{ premios.title }}</h2>
        <p v-if="premios.subtitle" class="muted-light">{{ premios.subtitle }}</p>
      </div>
      <div class="awards__nav">
        <p class="awards__count" aria-live="polite">{{ t('awardsCount', { range: visible.from === visible.to ? visible.from : `${visible.from}–${visible.to}`, total: premios.items.length }) }}</p>
        <span class="awards__progress" aria-hidden="true"><span :style="{ left: `${(visible.from - 1) / premios.items.length * 100}%`, width: `${(visible.to - visible.from + 1) / premios.items.length * 100}%` }" /></span>
        <button type="button" :aria-label="t('prev')" :disabled="atStart" aria-controls="premios-track" @click="step(-1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button type="button" :aria-label="t('next')" :disabled="atEnd" aria-controls="premios-track" @click="step(1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      <div id="premios-track" ref="track" class="awards__track" @scroll.passive="update">
        <article
          v-for="(a, i) in premios.items"
          :key="i"
          class="award"
          :class="{ 'is-flipped': flipped === i }"
          @click="toggle(i)"
        >
          <!-- .award__card no pinta nada en el diseño actual (display: contents); en los
               carruseles es la tarjeta que gira. Por detrás, la foto de la entrega. -->
          <div class="award__card">
            <!-- Motivos de fondo del bloque de la tesis, uno por variante del Mosaico (año,
                 sello, trama y ola). Ocultos salvo en esas variantes (variants.css). -->
            <div v-if="i === 0" class="award__deco" aria-hidden="true">
              <span v-if="a.year" class="deco-ano">{{ a.year.slice(-2) }}</span>
              <svg class="deco-sello" viewBox="0 0 200 200">
                <defs><path id="deco-sello-path" d="M100 26a74 74 0 1 1 0 148a74 74 0 1 1 0-148" /></defs>
                <circle cx="100" cy="100" r="98" />
                <circle class="deco-sello__ring" cx="100" cy="100" r="56" />
                <text class="deco-sello__label"><textPath href="#deco-sello-path" textLength="462" lengthAdjust="spacing">{{ t('awardSeal') }}</textPath></text>
                <text v-if="a.year" class="deco-sello__year" x="100" y="100" text-anchor="middle" dominant-baseline="central">{{ a.year }}</text>
              </svg>
              <svg class="deco-trama" viewBox="0 0 320 240" preserveAspectRatio="xMaxYMax meet">
                <circle v-for="(d, n) in dots" :key="n" :cx="d.x" :cy="d.y" :r="d.r" />
              </svg>
              <svg class="deco-ola" viewBox="0 0 800 300" preserveAspectRatio="none">
                <path d="M0 70C170 10 330 120 520 60S730 10 800 40V300H0Z" />
                <path class="deco-ola__line" d="M0 40C170 -20 330 90 520 30S730 -20 800 10" />
                <path class="deco-ola__line" d="M0 100C170 40 330 150 520 90S730 40 800 70" />
              </svg>
            </div>
            <div v-if="a.year" class="award__year">{{ a.year }}</div>
            <div class="award__body">
              <div>
                <h3 class="award__title">{{ a.title }}</h3>
                <div class="award__org">{{ a.org }}</div>
              </div>
              <p>{{ a.description }}</p>
              <!-- @click.stop: en táctil, el toque en el enlace navega en lugar de girar la tarjeta. -->
              <NuxtLink v-if="a.link" :to="localePath(a.link.href)" class="award__link" @click.stop>{{ a.link.label }}<span aria-hidden="true"> →</span></NuxtLink>
            </div>
            <figure class="award__back" :aria-hidden="a.photo ? undefined : 'true'">
              <NuxtImg v-if="a.photo" :src="a.photo" :alt="a.photoAlt ?? ''" :style="a.photoPosition ? { objectPosition: a.photoPosition } : undefined" sizes="400px sm:600px lg:800px" format="webp" loading="lazy" />
              <div v-else class="award__placeholder">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.6" /></svg>
                <span>{{ t('awardPhoto') }}</span>
              </div>
              <figcaption>{{ a.title }}</figcaption>
            </figure>
          </div>
        </article>
      </div>
      <details v-if="premios.more" class="award__more">
        <summary>{{ premios.more.label }}</summary>
        <p class="muted-light">{{ premios.more.text }}</p>
      </details>
    </div>
  </section>
</template>
