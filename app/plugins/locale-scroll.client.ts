// Al cambiar de idioma se apunta el punto de lectura antes de que se pinte la página en el otro
// idioma (aquí aún se ve la anterior). Lo usa scrollBehavior en app/router.options.ts.
export default defineNuxtPlugin(() => {
  const router = useRouter()
  router.beforeEach((to, from) => {
    pendingLocaleAnchor.value = isLocaleSwitch(to, from) ? captureScrollAnchor() : undefined
  })
})
