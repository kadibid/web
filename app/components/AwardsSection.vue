<script setup lang="ts">
const props = defineProps<{
  // Fichas de content/premios/<idioma>.yml: lo que se ve en el panel de cada premio.
  fichas?: { labels: Record<string, string>, items: { id: string }[] }
  premios: {
    title: string
    subtitle?: string
    items: { id: string, year?: string, month?: number, title: string, org: string, description: string, photo?: string, photoAlt?: string, photoPosition?: string, certificate?: string, link?: { label: string, href: string } }[]
    more?: { label: string, text: string }
  }
}>()

const { t, locale } = useI18n()
// Mes del premio en forma corta y en el idioma activo («oct», «oct.», «Oct»), sin escribir los
// nombres en los YAML. Solo el mes: el año va aparte.
const monthLabel = (m?: number) =>
  m ? new Intl.DateTimeFormat(locale.value, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, m - 1, 15))) : ''

// Los premios van en una pista (.awards__track): una fila con scroll horizontal (main.css). Las
// flechas avanzan de tarjeta en tarjeta, y el contador dice qué premios se ven («1–3 de 8»).
const track = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)
const visible = ref({ from: 1, to: 1 })
// Ventana con la ficha del premio: se abre al pulsar la tarjeta (clic, toque o Intro) y se
// cierra con el botón, con Escape o pulsando fuera. Va en <Teleport> al <body>, centrada y con
// posición fija, para que la pista del carrusel no la recorte. Mientras está abierta, la página
// no se desplaza por detrás.
const panel = ref<HTMLElement | null>(null)
const open = ref<number | null>(null)
// Tarjeta de content/home unida con su ficha de content/premios por «id».
const withFicha = (card: (typeof props.premios.items)[number]) => ({ ...card, ...props.fichas?.items.find(f => f.id === card.id) })
const openAward = computed(() => (open.value === null ? null : withFicha(props.premios.items[open.value]!)))
// Tarjeta de la que sale la ventana: se oculta mientras está abierta, para que parezca que la
// ventana es la propia tarjeta ampliada, y vuelve a verse cuando la ventana termina de encogerse.
const source = ref<number | null>(null)
const show = async (i: number) => {
  source.value = i
  open.value = i
  document.documentElement.classList.add('has-award-panel')
  await nextTick()
  panel.value?.querySelector<HTMLElement>('.award-panel__close')?.focus({ preventScroll: true })
}
const hide = () => {
  if (open.value === null) return
  open.value = null
  document.documentElement.classList.remove('has-award-panel')
}

// Animación: la ventana sale de la tarjeta pulsada (crece desde su posición y su tamaño hasta los
// suyos) y al cerrarse vuelve a ella. El contenido aparece cuando la ventana ya casi ha crecido,
// para que no se vea el texto deformado. Sin movimiento (prefers-reduced-motion), solo un fundido.
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
const fromCard = (box: HTMLElement) => {
  const card = source.value === null ? null : track.value?.children[source.value]?.getBoundingClientRect()
  if (!card) return null
  const r = box.getBoundingClientRect()
  return `translate(${card.left - r.left}px, ${card.top - r.top}px) scale(${card.width / r.width}, ${card.height / r.height})`
}
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const animIn = (el: Element, done: () => void) => {
  const box = el.querySelector<HTMLElement>('.award-panel')!
  const from = still() ? null : fromCard(box)
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' })
  if (!from) { box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 }).finished.then(done); return }
  for (const c of box.children) c.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 440, easing: 'ease-out' })
  box.animate([{ transform: from }, { transform: 'none' }], { duration: 440, easing: EASE }).finished.then(done)
}
const animOut = (el: Element, done: () => void) => {
  const box = el.querySelector<HTMLElement>('.award-panel')!
  const to = still() ? null : fromCard(box)
  const end = () => {
    done()
    const i = source.value
    source.value = null
    if (i !== null) nextTick(() => track.value?.querySelectorAll<HTMLElement>('.award__hit')[i]?.focus({ preventScroll: true }))
  }
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' })
  if (!to) { box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.then(end); return }
  for (const c of box.children) c.animate([{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], { duration: 320, fill: 'forwards' })
  box.animate([{ transform: 'none' }, { transform: to }], { duration: 320, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'forwards' }).finished.then(end)
}
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') hide()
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

let observer: ResizeObserver | undefined
onMounted(() => {
  document.addEventListener('keydown', onKey)
  update()
  // También se vigilan las tarjetas: al cambiar de variante, la pista puede pasar a tener
  // scroll horizontal sin que cambie su propio tamaño.
  observer = new ResizeObserver(update)
  if (track.value) for (const el of [track.value, ...track.value.children]) observer.observe(el)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  document.removeEventListener('keydown', onKey)
  hide()
})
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
          :key="a.id"
          class="award"
          :class="{ 'is-open': open === i, 'is-source': source === i }"
        >
          <!-- El botón cubre toda la tarjeta y abre la ventana con la ficha. -->
          <button type="button" class="award__hit" :aria-label="a.title" :aria-expanded="open === i" aria-haspopup="dialog" @click="show(i)" />
          <!-- Pista de clic en pantallas táctiles (main.css); fuera de .award__card para que no gire. -->
          <span class="award__cue" aria-hidden="true">+</span>
          <!-- .award__card es la tarjeta que gira al pasar el cursor; por detrás, la foto de la entrega. -->
          <div class="award__card">
            <div v-if="a.year" class="award__year"><time :datetime="a.month ? `${a.year}-${String(a.month).padStart(2, '0')}` : a.year"><template v-if="a.month"><span class="award__month">{{ monthLabel(a.month) }}</span>&nbsp;</template>{{ a.year }}</time></div>
            <div class="award__body">
              <div>
                <h3 class="award__title">{{ a.title }}</h3>
                <div class="award__org">{{ a.org }}</div>
              </div>
              <p>{{ a.description }}</p>
            </div>
            <figure class="award__back" :aria-hidden="a.photo ? undefined : 'true'">
              <NuxtImg v-if="a.photo" :src="a.photo" :alt="a.photoAlt ?? ''" :style="a.photoPosition ? { objectPosition: a.photoPosition } : undefined" sizes="400px sm:600px lg:800px" format="webp" loading="lazy" />
              <div v-else class="award__placeholder">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.6" /></svg>
                <span>{{ t('awardPhoto') }}</span>
              </div>
              <figcaption>{{ a.title }}<span class="award__cue-photo" aria-hidden="true">{{ t('awardMore') }}</span></figcaption>
            </figure>
          </div>
          <!-- Copia de la ficha para los buscadores, que no abren la ventana: está en el HTML
               pero oculta (hidden). La que se ve es la de la ventana. -->
          <div v-if="fichas" class="award__ficha" hidden>
            <AwardFicha :award="withFicha(a)" :labels="fichas.labels as any" />
          </div>
        </article>
      </div>
      <details v-if="premios.more" class="award__more">
        <summary>{{ premios.more.label }}</summary>
        <p class="muted-light">{{ premios.more.text }}</p>
      </details>
    </div>
    <Teleport to="body">
      <Transition :css="false" @enter="animIn" @leave="animOut">
        <div v-if="openAward" class="award-panel__backdrop" @click.self="hide">
        <div ref="panel" class="award-panel" :class="{ 'award-panel--photo': openAward.photo }" role="dialog" aria-modal="true" :aria-labelledby="`award-panel-${openAward.id}`">
          <button type="button" class="award-panel__close" :aria-label="t('close')" @click="hide">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <figure v-if="openAward.photo" class="award-panel__photo">
            <NuxtImg :src="openAward.photo" :alt="openAward.photoAlt ?? ''" :style="openAward.photoPosition ? { objectPosition: openAward.photoPosition } : undefined" sizes="100vw md:600px" format="webp" />
          </figure>
          <div class="award-panel__content">
            <header class="award-panel__head">
              <p v-if="openAward.year" class="prize__date">{{ openAward.month ? `${monthLabel(openAward.month)} ` : '' }}{{ openAward.year }}</p>
              <h3 :id="`award-panel-${openAward.id}`" class="award-panel__title">{{ openAward.title }}</h3>
              <p class="prize__org">{{ openAward.org }}</p>
            </header>
            <AwardFicha v-if="fichas" :award="openAward" :labels="fichas.labels as any" />
            <p v-else>{{ openAward.description }}</p>
          </div>
        </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>
