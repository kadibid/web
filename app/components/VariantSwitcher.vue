<script setup lang="ts">
// Selector para comparar las variantes de diseño. Solo aparece en /sutil, /editorial y /atrevido.
defineProps<{ current: string }>()

// Mantiene el idioma actual: desde /ca/sutil, «Editorial» lleva a /ca/editorial.
const localePath = useLocalePath()

const items = [
  { key: '', label: 'Actual' },
  { key: 'sutil', label: 'Sutil' },
  { key: 'editorial', label: 'Editorial' },
  { key: 'atrevido', label: 'Atrevido' }
]
</script>

<template>
  <nav class="variants" aria-label="Variantes de diseño">
    <a
      v-for="i in items"
      :key="i.key"
      :href="localePath(i.key ? `/${i.key}` : '/')"
      :aria-current="i.key === current ? 'page' : undefined"
    >{{ i.label }}</a>
  </nav>
</template>
