<script setup lang="ts">
defineProps<{ footer: { legal: string, privacy: string } }>()
const { t } = useI18n()
</script>

<template>
  <footer class="footer">
    <div class="wrap footer__inner">
      <div class="footer__meta">
        <NuxtImg src="/images/firma-blanca.png" :alt="t('signature')" class="footer__sig" width="123" height="36" format="webp" densities="x1 x2" loading="lazy" />
        <span>© {{ new Date().getFullYear() }} Khadija El Abidi</span>
      </div>
      <div class="footer__meta">
        <a href="#">{{ footer.legal }}</a>
        <a href="#">{{ footer.privacy }}</a>
      </div>
    </div>
  </footer>
</template>
