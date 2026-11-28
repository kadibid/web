<script setup lang="ts">
// Cuerpo de la ficha de un premio: párrafos, datos (trabajo, autoría, papel, lugar, dotación) y
// enlaces. Lo usan la ventana que se abre al pulsar la tarjeta y la copia oculta de cada tarjeta
// (para los buscadores).
// «award» es la tarjeta de content/home unida con su ficha de content/premios por «id».
type Award = {
  description: string
  certificate?: string
  link?: { label: string, href: string }
  place?: string
  work?: string
  authors?: string[]
  role?: string
  amount?: string
  paragraphs?: string[]
  links?: { label: string, href: string, source?: string }[]
}
defineProps<{
  award: Award
  labels: Record<'place' | 'work' | 'authors' | 'role' | 'amount' | 'links' | 'certificate' | 'thesis', string>
}>()

const localePath = useLocalePath()
const base = useRuntimeConfig().app.baseURL
// Los certificados están en public/certificados/ y en el YAML van sin barra inicial.
const asset = (path: string) => base + path.replace(/^\//, '')
const isExternal = (href: string) => /^https?:\/\//.test(href)
const isMe = (name: string) => /abidi/i.test(name)
</script>

<template>
  <div class="prize__body">
    <p v-for="(text, n) in award.paragraphs ?? [award.description]" :key="n" :class="{ 'prize__lead': n === 0 }">{{ text }}</p>

    <dl class="prize__facts">
      <div v-if="award.work" class="prize__fact prize__fact--wide">
        <dt>{{ labels.work }}</dt>
        <dd class="prize__work">{{ award.work }}</dd>
      </div>
      <div v-if="award.authors?.length" class="prize__fact prize__fact--wide">
        <dt>{{ labels.authors }}</dt>
        <dd>
          <ol class="prize__authors">
            <li v-for="name in award.authors" :key="name"><strong v-if="isMe(name)">{{ name }}</strong><template v-else>{{ name }}</template></li>
          </ol>
        </dd>
      </div>
      <div v-if="award.role" class="prize__fact prize__fact--wide">
        <dt>{{ labels.role }}</dt>
        <dd>{{ award.role }}</dd>
      </div>
      <div v-if="award.place" class="prize__fact">
        <dt>{{ labels.place }}</dt>
        <dd>{{ award.place }}</dd>
      </div>
      <div v-if="award.amount" class="prize__fact">
        <dt>{{ labels.amount }}</dt>
        <dd>{{ award.amount }}</dd>
      </div>
    </dl>

    <div v-if="award.certificate || award.link || award.links?.length" class="prize__links">
      <h3 class="prize__links-title">{{ labels.links }}</h3>
      <ul>
        <li v-if="award.link">
          <NuxtLink :to="localePath(award.link.href)" class="prize__link prize__link--main">{{ labels.thesis }}<span aria-hidden="true"> →</span></NuxtLink>
        </li>
        <li v-if="award.certificate">
          <a :href="asset(award.certificate)" class="prize__link" target="_blank" rel="noopener">{{ labels.certificate }}<span aria-hidden="true"> ↗</span></a>
        </li>
        <li v-for="l in award.links ?? []" :key="l.href">
          <a v-if="isExternal(l.href)" :href="l.href" class="prize__link" target="_blank" rel="noopener">{{ l.label }}<span aria-hidden="true"> ↗</span></a>
          <NuxtLink v-else :to="localePath(l.href)" class="prize__link">{{ l.label }}<span aria-hidden="true"> →</span></NuxtLink>
          <span v-if="l.source" class="prize__source">{{ l.source }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
