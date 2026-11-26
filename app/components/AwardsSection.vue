<script setup lang="ts">
defineProps<{
  premios: {
    title: string
    subtitle: string
    items: { year: string, title: string, org: string, description: string }[]
    more?: { label: string, text: string }
  }
}>()
</script>

<template>
  <section id="premios" class="band band--pine">
    <div class="wrap">
      <div class="section-head">
        <h2 class="h2">{{ premios.title }}</h2>
        <p class="muted-light">{{ premios.subtitle }}</p>
      </div>
      <article v-for="(a, i) in premios.items" :key="i" class="award">
        <div class="award__year">{{ a.year }}</div>
        <div class="award__body">
          <div>
            <h3 class="award__title">{{ a.title }}</h3>
            <div class="award__org">{{ a.org }}</div>
          </div>
          <p>{{ a.description }}</p>
        </div>
      </article>
      <details v-if="premios.more" class="award__more">
        <summary>{{ premios.more.label }}</summary>
        <p class="muted-light">{{ premios.more.text }}</p>
      </details>
    </div>
  </section>
</template>
