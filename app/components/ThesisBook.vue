<script setup lang="ts">
// El libro de la tesis en 3D (solo CSS): tapa, lomo y canto de las hojas, girado para que se
// vea de tres cuartos. Sin «cover», la tapa es una portada provisional dibujada con los textos;
// con «cover», se usa la imagen de la portada de verdad y el lomo conserva los textos.
defineProps<{
  book: { series: string, title: string, author: string, imprint: string, cover?: string, coverAlt?: string }
}>()
</script>

<template>
  <div class="book" :aria-hidden="book.cover ? undefined : 'true'">
    <div class="book__object">
      <div class="book__front">
        <NuxtImg v-if="book.cover" :src="book.cover" :alt="book.coverAlt ?? ''" sizes="300px sm:420px" format="webp" />
        <div v-else class="book__design">
          <svg class="book__motif" viewBox="0 0 300 300" aria-hidden="true">
            <circle cx="300" cy="300" r="250" />
            <circle cx="300" cy="300" r="200" />
            <circle cx="300" cy="300" r="150" />
            <circle cx="300" cy="300" r="100" />
            <circle class="book__dot" cx="300" cy="300" r="52" />
          </svg>
          <span class="book__series">{{ book.series }}</span>
          <span class="book__title">{{ book.title }}</span>
          <span class="book__author">{{ book.author }}</span>
          <span class="book__imprint">{{ book.imprint }}</span>
        </div>
      </div>
      <div class="book__spine">
        <span>{{ book.author }}</span>
        <span>{{ book.title }}</span>
      </div>
      <div class="book__pages" />
      <div class="book__back" />
    </div>
    <div class="book__shadow" />
  </div>
</template>
