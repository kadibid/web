<script setup lang="ts">
const props = defineProps<{ footer: { help: string, legal: string, privacy: string } }>()
// "**text**" in the content file marks the bold part (the helpline number).
const helpParts = computed(() => props.footer.help.split('**'))
</script>

<template>
  <footer class="footer">
    <div class="wrap footer__inner">
      <p class="footer__help">
        <template v-for="(part, i) in helpParts" :key="i">
          <strong v-if="i % 2 === 1">{{ part }}</strong>
          <template v-else>{{ part }}</template>
        </template>
      </p>
      <div class="footer__meta">
        <a href="#">{{ footer.legal }}</a>
        <a href="#">{{ footer.privacy }}</a>
        <img src="/images/firma-blanca.png" alt="" class="footer__sig">
        <span>© {{ new Date().getFullYear() }} Khadija El Abidi</span>
      </div>
    </div>
  </footer>
</template>
