<script setup lang="ts">
const props = defineProps<{
  contacto: {
    title: string
    intro: string
    email: string
    photoAlt: string
    form: {
      name: string
      org: string
      type: string
      types: string[]
      date: string
      message: string
      submit: string
    }
  }
}>()

// No backend yet: opens the visitor's mail client with the form filled in.
// Replace with a form service (Formspree, Netlify Forms…) when the domain is ready.
const form = reactive({ name: '', org: '', type: props.contacto.form.types[0] ?? '', date: '', message: '' })

function submit() {
  const f = props.contacto.form
  const body = [
    `${f.name}: ${form.name}`,
    `${f.org}: ${form.org}`,
    `${f.type}: ${form.type}`,
    `${f.date}: ${form.date}`,
    '',
    form.message
  ].join('\n')
  const to = props.contacto.email.replace(/[[\]]/g, '')
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(form.type)}&body=${encodeURIComponent(body)}`
}
</script>

<template>
  <section id="contacto" class="band band--forest">
    <div class="wrap two-col">
      <div class="stack">
        <NuxtImg src="/images/contacto.jpg" :alt="contacto.photoAlt" class="avatar" width="120" height="120" format="webp" densities="x1 x2" loading="lazy" />
        <h2 class="h2">{{ contacto.title }}</h2>
        <p class="measure-sm">{{ contacto.intro }}</p>
        <p class="email">{{ contacto.email }}</p>
      </div>
      <form class="sheet" @submit.prevent="submit">
        <div class="sheet__grid">
          <label for="c-nombre">{{ contacto.form.name }}<input id="c-nombre" v-model="form.name" type="text" required></label>
          <label for="c-org">{{ contacto.form.org }}<input id="c-org" v-model="form.org" type="text"></label>
          <label for="c-tipo">{{ contacto.form.type }}
            <select id="c-tipo" v-model="form.type">
              <option v-for="t in contacto.form.types" :key="t">{{ t }}</option>
            </select>
          </label>
          <label for="c-fecha">{{ contacto.form.date }}<input id="c-fecha" v-model="form.date" type="text"></label>
          <label for="c-msg" class="sheet__full">{{ contacto.form.message }}<textarea id="c-msg" v-model="form.message" rows="4" required /></label>
        </div>
        <div class="sheet__actions">
          <button type="submit" class="btn btn--dark">{{ contacto.form.submit }}</button>
        </div>
      </form>
    </div>
  </section>
</template>
