import { SECTION_VARIANTS, VARIANTS_STORAGE_KEY } from '~/utils/variants'

// Variantes en revisión (app/utils/variants.ts): mientras haya alguna, este script del <head>
// aplica la elección guardada antes de pintar la página. Lo usan la portada y la página de la
// tesis (la barra superior sale en las dos). Devuelve si hay variantes, para mostrar el selector.
export function useVariantsHead() {
  const hasVariants = SECTION_VARIANTS.length > 0
  if (hasVariants) {
    useHead({
      script: [{
        key: 'section-variants',
        tagPosition: 'head',
        innerHTML: `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(VARIANTS_STORAGE_KEY)})||'{}');for(var k in s)document.documentElement.setAttribute('data-v-'+k,s[k])}catch(e){}`
      }]
    })
  }
  return hasVariants
}
