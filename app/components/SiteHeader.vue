<script setup lang="ts">
defineProps<{
  nav: {
    perfil: string
    premios: string
    investigacion: string
    contacto: string
    otherLang: { short: string, label: string, href: string }
  }
}>()
</script>

<template>
  <header class="topbar">
    <div class="topbar__inner">
      <a href="#inicio" class="topbar__logo">
        <img src="/images/firma-verde.png" alt="Khadija El Abidi" width="1200" height="351">
      </a>
      <nav class="topbar__nav">
        <a href="#perfil">{{ nav.perfil }}</a>
        <a href="#premios">{{ nav.premios }}</a>
        <a href="#investigacion">{{ nav.investigacion }}</a>
        <a href="#contacto" class="btn btn--dark">{{ nav.contacto }}</a>
        <NuxtLink :to="nav.otherLang.href" class="topbar__lang" :aria-label="nav.otherLang.label">
          {{ nav.otherLang.short }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>
