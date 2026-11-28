<script setup lang="ts">
// Página de la tesis doctoral: /tesis, /ca/tesis y /en/tesis (las rutas por idioma las crea
// @nuxtjs/i18n). Textos en content/tesis/<idioma>.yml; la barra y el pie, de content/home.
const { locale } = useI18n()
const { data } = await useAsyncData(
  () => `tesis-${locale.value}`,
  async () => {
    const [tesis, home] = await Promise.all([
      queryCollection('tesis').where('stem', '=', `tesis/${locale.value}`).first(),
      queryCollection('home').where('stem', '=', `home/${locale.value}`).first()
    ])
    return { tesis, home }
  }
)
if (!data.value?.tesis || !data.value.home) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}
const t = computed(() => data.value!.tesis!)
const home = computed(() => data.value!.home!)

const i18nHead = useLocaleHead()
useHead(() => ({ htmlAttrs: i18nHead.value.htmlAttrs, link: i18nHead.value.link, meta: i18nHead.value.meta }))
// Variantes en revisión de la barra superior: también se ven aquí, con su selector.
const hasVariants = useVariantsHead()
useSeoMeta({
  title: () => t.value.seo.title,
  description: () => t.value.seo.description,
  ogTitle: () => t.value.seo.title,
  ogDescription: () => t.value.seo.description,
  ogType: 'article',
  ogSiteName: () => home.value.hero.name,
  ogImage: `${useRuntimeConfig().app.baseURL}images/premio-tesis.jpg`,
  twitterCard: 'summary_large_image'
})

// Datos estructurados (schema.org) de la tesis: título completo, autora, programa, fecha de
// defensa, palabras clave y enlaces a los repositorios.
useHead(() => ({
  script: [{
    key: 'ld-thesis',
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Thesis',
      name: t.value.details.fullTitle ?? t.value.hero.title,
      alternativeHeadline: t.value.hero.title,
      description: t.value.seo.description,
      author: { '@type': 'Person', name: home.value.hero.name, alternateName: 'Khadija El Abidi El Ghazouani' },
      inSupportOf: 'Doctorado en Enfermería y Salud',
      sourceOrganization: { '@type': 'CollegeOrUniversity', name: 'Universitat de Barcelona', url: 'https://www.ub.edu/' },
      dateCreated: '2024-11-29',
      inLanguage: 'es',
      keywords: t.value.details.keywords.join(', '),
      award: t.value.award.title,
      url: t.value.details.links[0]?.href,
      sameAs: t.value.details.links.slice(1).map(l => l.href)
    })
  }]
}))

// El vídeo y su póster están en public/videos/. En el YAML van sin barra inicial
// («videos/tesis.mp4») y aquí se les antepone la ruta base de la web (GitHub Pages: /web/).
const base = useRuntimeConfig().app.baseURL
const asset = (path?: string) => (path && !/^(https?:)?\/\//.test(path) ? base + path.replace(/^\//, '') : path)

// Gráfico de antes y después: posición de cada valor en la escala. Se muestra el tramo 40–80
// de la escala WAI-S (12–84), donde están todas las medias, para que se vea la diferencia.
const SCALE = { min: 40, max: 80 }
const pos = (v: number) => `${((v - SCALE.min) / (SCALE.max - SCALE.min)) * 100}%`
const ticks = [40, 50, 60, 70, 80]
const fmt = (v: number) => v.toLocaleString(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
</script>

<template>
  <div class="site thesis">
    <SiteHeader :name="home.hero.name" :nav="home.nav" :home="false" />
    <main>
      <!-- Portada: título, entradilla y enlaces a la izquierda; el libro a la derecha. -->
      <section class="thesis-hero">
        <div class="wrap thesis-hero__inner">
          <div class="thesis-hero__text">
            <p class="thesis-kicker">{{ t.hero.kicker }}</p>
            <h1 class="thesis-hero__title">{{ t.hero.title }}</h1>
            <p class="thesis-hero__subtitle">{{ t.hero.subtitle }}</p>
            <p class="thesis-hero__lead">{{ t.hero.lead }}</p>
            <div class="thesis-hero__actions">
              <a :href="t.hero.primary.href" class="btn btn--light" target="_blank" rel="noopener">{{ t.hero.primary.label }}<span aria-hidden="true">&nbsp;↗</span></a>
              <a :href="t.hero.secondary.href" class="thesis-hero__secondary" target="_blank" rel="noopener">{{ t.hero.secondary.label }}<span aria-hidden="true">&nbsp;↗</span></a>
            </div>
          </div>
          <ThesisBook :book="t.book" class="thesis-hero__book" />
        </div>
      </section>

      <!-- Cifras del estudio. -->
      <section class="thesis-figures" :aria-label="t.method.title">
        <dl class="wrap thesis-figures__list">
          <div v-for="f in t.figures" :key="f.label" class="thesis-figure">
            <dt>{{ f.label }}</dt>
            <dd>{{ f.value }}</dd>
          </div>
        </dl>
      </section>

      <!-- El punto de partida: texto y una cita destacada con el primer hallazgo. -->
      <section class="band thesis-problem">
        <div class="wrap thesis-split">
          <div class="stack">
            <p class="thesis-kicker">{{ t.problem.kicker }}</p>
            <h2 class="thesis-h2">{{ t.problem.title }}</h2>
            <p v-for="(p, i) in t.problem.paragraphs" :key="i" class="measure" :class="{ 'thesis-lead': i === 0 }">{{ p }}</p>
          </div>
          <figure class="thesis-quote">
            <blockquote>{{ t.problem.quote }}</blockquote>
            <figcaption>{{ t.problem.quoteSource }}</figcaption>
          </figure>
        </div>
      </section>

      <!-- La intervención: los tres encuentros como una línea del ingreso al alta. -->
      <section class="band band--pine thesis-etr">
        <div class="wrap">
          <div class="thesis-head">
            <p class="thesis-kicker">{{ t.etr.kicker }}</p>
            <h2 class="thesis-h2">{{ t.etr.title }}</h2>
            <p class="thesis-head__intro">{{ t.etr.intro }}</p>
          </div>
          <ol class="thesis-steps">
            <li v-for="(s, i) in t.etr.steps" :key="s.title" class="thesis-step">
              <span class="thesis-step__num" aria-hidden="true">{{ i + 1 }}</span>
              <span class="thesis-step__when">{{ s.when }}</span>
              <h3 class="thesis-step__title">{{ s.title }}</h3>
              <p>{{ s.text }}</p>
            </li>
          </ol>
          <p class="thesis-etr__origin">{{ t.etr.origin }}</p>
        </div>
      </section>

      <!-- El estudio: tres fases y cómo se midió. -->
      <section class="band thesis-method">
        <div class="wrap">
          <div class="thesis-head">
            <p class="thesis-kicker">{{ t.method.kicker }}</p>
            <h2 class="thesis-h2">{{ t.method.title }}</h2>
            <p class="thesis-head__intro">{{ t.method.intro }}</p>
          </div>
          <ol class="thesis-phases">
            <li v-for="ph in t.method.phases" :key="ph.title" class="thesis-phase">
              <span class="thesis-phase__label">{{ ph.label }}</span>
              <h3 class="thesis-phase__title">{{ ph.title }}</h3>
              <p>{{ ph.text }}</p>
            </li>
          </ol>
          <p class="thesis-method__measure measure">{{ t.method.measure }}</p>
        </div>
      </section>

      <!-- Resultados: gráfico de antes y después y los hallazgos. -->
      <section class="band band--paper thesis-results">
        <div class="wrap">
          <div class="thesis-head">
            <p class="thesis-kicker">{{ t.results.kicker }}</p>
            <h2 class="thesis-h2">{{ t.results.title }}</h2>
            <p class="thesis-head__intro">{{ t.results.intro }}</p>
          </div>
          <figure class="thesis-chart">
            <figcaption class="thesis-chart__head">
              <strong>{{ t.results.chart.title }}</strong>
              <span>{{ t.results.chart.caption }}</span>
              <span class="thesis-chart__legend">
                <span class="thesis-chart__key thesis-chart__key--before">{{ t.results.chart.beforeLabel }}</span>
                <span class="thesis-chart__key thesis-chart__key--after">{{ t.results.chart.afterLabel }}</span>
              </span>
            </figcaption>
            <div class="thesis-chart__rows">
              <div v-for="(g, i) in t.results.chart.groups" :key="g.label" class="thesis-chart__row" :class="{ 'is-last': i === t.results.chart.groups.length - 1 }">
                <span class="thesis-chart__label">{{ g.label }}</span>
                <div class="thesis-chart__track">
                  <span class="thesis-chart__bar" :style="{ left: pos(g.before), width: `calc(${pos(g.after)} - ${pos(g.before)})` }" />
                  <span class="thesis-chart__dot thesis-chart__dot--before" :style="{ left: pos(g.before) }"><span>{{ fmt(g.before) }}</span></span>
                  <span class="thesis-chart__dot thesis-chart__dot--after" :style="{ left: pos(g.after) }"><span>{{ fmt(g.after) }}</span></span>
                </div>
                <span class="thesis-chart__gain">+{{ fmt(g.after - g.before) }}</span>
              </div>
              <div class="thesis-chart__axis" aria-hidden="true">
                <span v-for="v in ticks" :key="v" :style="{ left: pos(v) }">{{ v }}</span>
              </div>
            </div>
            <p class="thesis-chart__note">{{ t.results.chart.note }}</p>
          </figure>
          <div class="thesis-findings">
            <article v-for="(f, i) in t.results.findings" :key="f.title" class="thesis-finding">
              <span class="thesis-finding__num" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
              <h3>{{ f.title }}</h3>
              <p>{{ f.text }}</p>
            </article>
          </div>
        </div>
      </section>

      <!-- Conclusiones para la práctica. -->
      <section class="band band--forest thesis-practice">
        <div class="wrap thesis-split">
          <div class="stack">
            <p class="thesis-kicker">{{ t.practice.kicker }}</p>
            <h2 class="thesis-h2">{{ t.practice.title }}</h2>
          </div>
          <ul class="thesis-practice__list">
            <li v-for="item in t.practice.items" :key="item">{{ item }}</li>
          </ul>
        </div>
      </section>

      <!-- Vídeo explicativo; sin vídeo, un hueco reservado. -->
      <section class="band thesis-video">
        <div class="wrap">
          <div class="thesis-head">
            <p class="thesis-kicker">{{ t.video.kicker }}</p>
            <h2 class="thesis-h2">{{ t.video.title }}</h2>
            <p class="thesis-head__intro">{{ t.video.text }}</p>
          </div>
          <div class="thesis-video__frame">
            <video v-if="t.video.src" :src="asset(t.video.src)" :poster="asset(t.video.poster)" controls preload="metadata" playsinline />
            <div v-else class="thesis-video__placeholder">
              <span class="thesis-video__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" /></svg></span>
              <span>{{ t.video.placeholder }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Premio y ficha de la tesis. -->
      <section class="band band--pine thesis-award">
        <div class="wrap thesis-award__inner">
          <NuxtImg :src="t.award.photo" :alt="t.award.photoAlt" class="thesis-award__photo" :style="t.award.photoPosition ? { objectPosition: t.award.photoPosition } : undefined" sizes="320px md:420px" format="webp" loading="lazy" />
          <div class="stack">
            <p class="thesis-kicker">{{ t.award.kicker }}</p>
            <h2 class="thesis-award__title">{{ t.award.title }}</h2>
            <p class="thesis-award__text">{{ t.award.text }}</p>
          </div>
        </div>
      </section>

      <section class="band thesis-details">
        <div class="wrap thesis-split">
          <div class="stack">
            <h2 class="thesis-h2">{{ t.details.title }}</h2>
            <ul class="thesis-details__links">
              <li v-for="l in t.details.links" :key="l.href"><a :href="l.href" target="_blank" rel="noopener">{{ l.label }}<span aria-hidden="true">&nbsp;↗</span></a></li>
            </ul>
          </div>
          <div class="stack">
            <dl class="thesis-details__rows">
              <div v-for="r in t.details.rows" :key="r.label">
                <dt>{{ r.label }}</dt>
                <dd>{{ r.value }}</dd>
              </div>
              <div>
                <dt>{{ t.details.keywordsLabel }}</dt>
                <dd><ul class="thesis-tags"><li v-for="k in t.details.keywords" :key="k">{{ k }}</li></ul></dd>
              </div>
            </dl>
            <div class="thesis-cite">
              <p class="thesis-cite__label">{{ t.details.citeLabel }}</p>
              <p>{{ t.details.cite }}</p>
            </div>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter :footer="home.footer" />
    <ClientOnly v-if="hasVariants"><VariantSwitcher /></ClientOnly>
  </div>
</template>
