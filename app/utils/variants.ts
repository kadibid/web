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

export const SECTION_VARIANTS: SectionVariants[] = [
  {
    section: 'perfil',
    label: 'Sobre mí',
    base: 'Título grande',
    variants: [
      { key: 'indice', label: 'Índice' },
      { key: 'margen', label: 'Margen' },
      { key: 'ficha', label: 'Ficha' },
      { key: 'revista', label: 'Revista' }
    ]
  },
  {
    section: 'premios',
    label: 'Premios',
    base: 'Titular y lista',
    variants: [
      { key: 'carrusel', label: 'Carrusel' },
      { key: 'destacado', label: 'Carrusel destacado' },
      { key: 'contador', label: 'Carrusel con contador' },
      { key: 'mosaico', label: 'Mosaico' },
      // El Mosaico con un motivo de fondo en el bloque de la tesis. Las claves empiezan por
      // «mosaico» para que les valgan las reglas del Mosaico ([data-v-premios^='mosaico']).
      { key: 'mosaico-ano', label: 'Mosaico con año' },
      { key: 'mosaico-sello', label: 'Mosaico con sello' },
      { key: 'mosaico-trama', label: 'Mosaico con trama' },
      { key: 'mosaico-ola', label: 'Mosaico con ola' },
      { key: 'cronologia', label: 'Cronología' }
    ]
  }
]

export const VARIANTS_STORAGE_KEY = 'kadi-variantes'
