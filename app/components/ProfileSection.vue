<script setup lang="ts">
defineProps<{
  perfil: {
    title: string
    paragraphs: string[]
    facts: { label: string, value: string }[]
    links: { label: string, href: string }[]
  }
}>()
</script>

<template>
  <section id="perfil" class="band">
    <div class="wrap two-col">
      <div class="stack">
        <h2 class="h2">{{ perfil.title }}</h2>
        <p v-for="(p, i) in perfil.paragraphs" :key="i" class="measure" :class="{ perfil__lead: i === 0 }">{{ p }}</p>
        <div class="links">
          <a v-for="l in perfil.links" :key="l.label" :href="l.href" target="_blank" rel="noopener">{{ l.label }}</a>
        </div>
      </div>
      <dl class="facts">
        <div v-for="f in perfil.facts" :key="f.label" class="fact">
          <dt>{{ f.label }}</dt>
          <dd>{{ f.value }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>
