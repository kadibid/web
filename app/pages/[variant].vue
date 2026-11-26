<script setup lang="ts">
// Variantes de diseño en revisión: /sutil, /editorial y /atrevido.
// Mismo contenido que la portada en castellano; solo cambia la capa visual (app/assets/css/variants.css).
definePageMeta({
  validate: route => ['sutil', 'editorial', 'atrevido'].includes(String(route.params.variant))
})

const route = useRoute()
const variant = computed(() => String(route.params.variant))
</script>

<template>
  <HomePage lang="es" :variant="variant" />
</template>
