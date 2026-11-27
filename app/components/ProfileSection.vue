<script setup lang="ts">
// Iconos de marca: Font Awesome Free (https://fontawesome.com), licencia CC BY 4.0.
// Solo se importan estos seis; se dibujan como SVG en línea con el color del texto.
import { faGithub, faGoogleScholar, faInstagram, faLinkedin, faOrcid, faYoutube } from '@fortawesome/free-brands-svg-icons'

type IconKey = 'linkedin' | 'orcid' | 'scholar' | 'instagram' | 'youtube' | 'github'

defineProps<{
  perfil: {
    title: string
    paragraphs: string[]
    facts: { label: string, value: string }[]
    links: { label: string, icon: IconKey, href: string }[]
  }
}>()

const icons = Object.fromEntries(
  Object.entries({
    linkedin: faLinkedin,
    orcid: faOrcid,
    scholar: faGoogleScholar,
    instagram: faInstagram,
    youtube: faYoutube,
    github: faGithub
  }).map(([k, { icon: [w, h, , , d] }]) => [k, { viewBox: `0 0 ${w} ${h}`, d: Array.isArray(d) ? d.join(' ') : d }])
) as Record<IconKey, { viewBox: string, d: string }>

// En los datos de la ficha, un texto entre asteriscos (*Journal of Clinical Nursing*) va en
// cursiva, como los nombres de revistas. Se trocea en partes en lugar de usar v-html, para que
// el YAML no pueda meter otro HTML.
const emphasis = (text: string) =>
  text.split(/\*([^*]+)\*/).map((part, i) => ({ text: part, em: i % 2 === 1 })).filter(p => p.text)
</script>

<template>
  <section id="perfil" class="band">
    <div class="wrap two-col">
      <div class="stack">
        <h2 class="h2">{{ perfil.title }}</h2>
        <p v-for="(p, i) in perfil.paragraphs" :key="i" class="measure" :class="{ perfil__lead: i === 0 }">{{ p }}</p>
        <ul class="links links--icons">
          <li v-for="l in perfil.links" :key="l.label">
            <a :href="l.href" target="_blank" rel="noopener" :aria-label="l.label" :title="l.label">
              <svg :viewBox="icons[l.icon].viewBox" aria-hidden="true" focusable="false"><path :d="icons[l.icon].d" /></svg>
            </a>
          </li>
        </ul>
      </div>
      <dl class="facts">
        <div v-for="f in perfil.facts" :key="f.label" class="fact">
          <dt>{{ f.label }}</dt>
          <dd><template v-for="(p, i) in emphasis(f.value)" :key="i"><em v-if="p.em">{{ p.text }}</em><template v-else>{{ p.text }}</template></template></dd>
        </div>
      </dl>
    </div>
  </section>
</template>
