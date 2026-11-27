// Variantes de diseño en revisión, por sección. Cada sección puede tener sus propias variantes,
// y se eligen por separado con el selector flotante (VariantSwitcher.vue); la elección se guarda
// en el navegador (localStorage), no en la URL.
//
// Una variante elegida se marca en <html> como data-v-<section>="<key>", y su capa visual se
// define en app/assets/css/variants.css bajo html[data-v-<section>='<key>'] #<id de la sección>.
// Sin ninguna elegida (o «Actual»), la sección se ve con el diseño de main.css.
// Con la lista vacía no aparece el selector.
export type SectionVariants = {
  section: string // también es el id de la sección en la página (#perfil)
  label: string
  base: string // nombre, en el selector, del diseño actual de main.css (describe cómo es)
  variants: { key: string, label: string }[]
}

// Vacía desde el 2026-11-27: en «Sobre mí» se eligió «Título grande» y en «Premios», «Carrusel
// con contador» (ya en main.css). Para una nueva ronda, añadir aquí la sección y sus variantes.
export const SECTION_VARIANTS: SectionVariants[] = []

export const VARIANTS_STORAGE_KEY = 'kadi-variantes'
