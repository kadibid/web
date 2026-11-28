// Punto de lectura de la página, para conservarlo al cambiar de idioma (/, /ca, /en). Los textos
// miden distinto en cada idioma, así que no basta con la misma altura en píxeles: se guarda qué
// bloque de <main> está bajo la barra superior y por qué parte de él vas (una fracción de su
// altura), y en el otro idioma se vuelve al mismo bloque y a la misma fracción.
export type ScrollAnchor = { index: number, fraction: number, y: number }

// Punto apuntado al empezar un cambio de idioma: undefined si no es un cambio de idioma, null si
// estabas arriba del todo. Lo deja plugins/locale-scroll.client.ts y lo recoge router.options.ts.
export const pendingLocaleAnchor: { value: ScrollAnchor | null | undefined } = { value: undefined }

// Misma página en otro idioma: @nuxtjs/i18n llama a las rutas «index___ca», «tesis___en»…
type Named = { name?: unknown }
const baseName = (r: Named) => String(r.name ?? '').replace(/___.*$/, '')
export const isLocaleSwitch = (to: Named, from: Named) =>
  !!to.name && to.name !== from.name && baseName(to) === baseName(from)

// Alto de la barra fija (main.css lo pone como scroll-padding-top de html).
const topbar = () => Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
const blocks = () => [...document.querySelectorAll<HTMLElement>('main > *')]

export function captureScrollAnchor(): ScrollAnchor | null {
  if (window.scrollY < 2) return null
  const line = topbar()
  const list = blocks()
  let index = -1
  list.forEach((el, i) => { if (el.getBoundingClientRect().top <= line + 1) index = i })
  const el = list[index]
  if (!el) return { index: -1, fraction: 0, y: window.scrollY }
  const r = el.getBoundingClientRect()
  return { index, fraction: r.height ? (line - r.top) / r.height : 0, y: window.scrollY }
}

export function scrollAnchorTop(a: ScrollAnchor): number {
  const el = blocks()[a.index]
  if (!el) return a.y
  const r = el.getBoundingClientRect()
  return Math.max(0, r.top + window.scrollY + a.fraction * r.height - topbar())
}
