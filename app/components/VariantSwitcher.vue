<script setup lang="ts">
// Selector de variantes por sección (herramienta de revisión, no forma parte del diseño).
// Cada sección de app/utils/variants.ts se cambia por separado; la elección se guarda en el
// navegador y se aplica como data-v-<sección> en <html>. Un script en el <head> (HomePage.vue)
// la aplica antes de pintar, para que al recargar no se vea un instante el diseño actual.
// Se monta solo en el cliente (<ClientOnly>), porque depende de localStorage.
import { SECTION_VARIANTS, VARIANTS_STORAGE_KEY } from '~/utils/variants'

const open = ref(false)
const choice = ref<Record<string, string>>({})

const valid = (section: string, key: string) =>
  SECTION_VARIANTS.some(s => s.section === section && s.variants.some(v => v.key === key))

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(VARIANTS_STORAGE_KEY) || '{}')
    choice.value = Object.fromEntries(Object.entries(saved).filter(([s, k]) => valid(s, String(k)))) as Record<string, string>
  } catch { choice.value = {} }
}

const apply = () => {
  const html = document.documentElement
  for (const s of SECTION_VARIANTS) {
    const key = choice.value[s.section]
    if (key) html.setAttribute(`data-v-${s.section}`, key)
    else html.removeAttribute(`data-v-${s.section}`)
  }
  try { localStorage.setItem(VARIANTS_STORAGE_KEY, JSON.stringify(choice.value)) } catch { /* sin almacenamiento: vale solo para esta visita */ }
  // Las piezas que miden la página al cambiar el tamaño (el nombre que sube a la barra,
  // useTitleDock) vuelven a medir con la variante nueva.
  window.dispatchEvent(new Event('resize'))
}

const pick = (section: string, key: string) => {
  const next = { ...choice.value }
  if (key) next[section] = key
  else delete next[section]
  choice.value = next
  apply()
}

// Al cambiar una sección, la lleva a la vista si no lo está.
const goTo = (section: string) => {
  document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const active = computed(() => Object.keys(choice.value).length)

onMounted(() => { load(); apply() })
</script>

<template>
  <div class="variants" :class="{ 'is-open': open }">
    <div v-if="open" id="variants-panel" class="variants__panel" role="group" aria-label="Variantes de diseño por sección">
      <div v-for="s in SECTION_VARIANTS" :key="s.section" class="variants__section">
        <button type="button" class="variants__name" :title="`Ir a «${s.label}»`" @click="goTo(s.section)">{{ s.label }}</button>
        <div class="variants__options">
          <button
            v-for="v in [{ key: '', label: s.base }, ...s.variants]"
            :key="v.key"
            type="button"
            :aria-pressed="(choice[s.section] ?? '') === v.key"
            @click="pick(s.section, v.key)"
          >{{ v.label }}</button>
        </div>
      </div>
    </div>
    <button type="button" class="variants__toggle" :aria-expanded="open" aria-controls="variants-panel" @click="open = !open">
      Variantes<span v-if="active" class="variants__count">{{ active }}</span>
    </button>
  </div>
</template>
