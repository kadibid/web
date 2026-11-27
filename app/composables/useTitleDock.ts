/**
 * El título de la portada («Khadija El Abidi») se convierte en el nombre de la barra superior.
 *
 * El avance va ligado al scroll: de 0 (arriba del todo) a 1 (cuando «Sobre mí» queda bajo la
 * barra, o al bajar una pantalla si la portada es más alta). Cada palabra del nombre de la
 * barra se coloca, se escala y se colorea interpolando entre su sitio en la barra y el de la
 * misma palabra en el título; así también funciona cuando el título va en dos líneas. Con el
 * avance a 0 se ve el título de verdad y el de la barra está oculto; en cuanto avanza, se
 * intercambian (en ese instante están en el mismo sitio, así que el cambio no se ve).
 *
 * Como depende solo de la posición del scroll, acompaña al snap de useHeroSnap y se deshace
 * al volver arriba. Con prefers-reduced-motion no hay movimiento: el nombre de la barra
 * aparece con un fundido al salir de la portada.
 */
export function useTitleDock() {
  onMounted(() => {
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const q = (s: string) => document.querySelector<HTMLElement>(s)
    const heroName = q('.hero__name')
    const link = q('.topbar__name')
    // El resto del texto de la portada se desvanece mientras el nombre despega, para que el
    // nombre no pase por encima de texto legible.
    const heroRest = [...document.querySelectorAll<HTMLElement>('.hero__text > :not(.hero__name)')]
    const pairs = [
      [q('.hero__first'), q('.topbar__first')],
      [q('.hero__last'), q('.topbar__last')],
    ].filter((p): p is [HTMLElement, HTMLElement] => !!p[0] && !!p[1])
    if (!heroName || !link || !pairs.length) return

    // Caja del texto (no del elemento: en las variantes las palabras son bloques con
    // line-height ajustado y padding), en coordenadas de la ventana.
    const textBox = (el: HTMLElement) => {
      const r = document.createRange()
      r.selectNodeContents(el)
      return r.getBoundingClientRect()
    }
    const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)

    type Geo = {
      bar: HTMLElement
      from: { x: number, y: number, size: number, color: number[] } // título, con scroll 0
      to: { x: number, y: number, size: number, color: number[] } // sitio en la barra
      off: { x: number, y: number } // texto respecto a la caja de la palabra en la barra
    }
    let geo: Geo[] = []
    let end = 1
    let measured = false

    const measure = () => {
      for (const [, bar] of pairs) bar.style.transform = ''
      const y = window.scrollY
      geo = pairs.map(([hero, bar]) => {
        const hs = getComputedStyle(hero)
        const fs = parseFloat(hs.fontSize)
        // La palabra de la barra copia la inclinación y el espaciado del título.
        bar.style.fontStyle = hs.fontStyle
        bar.style.letterSpacing = `${parseFloat(hs.letterSpacing) / fs || 0}em`
        const ht = textBox(hero)
        const bt = textBox(bar)
        const bb = bar.getBoundingClientRect()
        return {
          bar,
          from: { x: ht.left, y: ht.top + y, size: ht.height, color: rgb(hs.color) },
          to: { x: bt.left, y: bt.top, size: bt.height, color: rgb(getComputedStyle(link).color) },
          off: { x: bt.left - bb.left, y: bt.top - bb.top },
        }
      })
      const perfil = document.getElementById('perfil')
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      const snap = perfil ? perfil.getBoundingClientRect().top + y - pad : window.innerHeight
      end = Math.max(1, Math.min(snap, window.innerHeight))
      measured = true
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    let shown = false

    const render = () => {
      frame = 0
      const p = Math.min(1, Math.max(0, window.scrollY / end))
      const active = p > 0
      if (active !== shown) {
        shown = active
        // Al pasar de la portada se mide de nuevo (el título ya terminó su animación de entrada).
        if (active) measure()
        link.style.visibility = active ? 'visible' : ''
        heroName.style.opacity = active && motionOk.matches ? '0' : ''
      }
      if (!measured) return
      if (!motionOk.matches) {
        link.style.opacity = p >= 1 ? '1' : '0'
        link.style.transition = 'opacity 0.25s'
        for (const g of geo) g.bar.style.transform = ''
        return
      }
      link.style.opacity = ''
      link.style.transition = ''
      const restOpacity = p > 0 ? String(Math.max(0, 1 - p * 2.5)) : ''
      for (const el of heroRest) el.style.opacity = restOpacity
      for (const g of geo) {
        const k = lerp(g.from.size / g.to.size, 1, p)
        // Posición del texto: desde donde estaba el título (con scroll 0) hasta la barra.
        const x = lerp(g.from.x, g.to.x, p)
        const y = lerp(g.from.y, g.to.y, p)
        const bx = g.to.x - g.off.x // caja de la palabra en la barra, sin transformar
        const by = g.to.y - g.off.y
        g.bar.style.transform = `translate(${x - bx - g.off.x * k}px, ${y - by - g.off.y * k}px) scale(${k})`
        g.bar.style.color = `rgb(${g.from.color.map((c, i) => Math.round(lerp(c, g.to.color[i]!, p))).join(',')})`
      }
    }

    let frame = 0
    const schedule = () => { if (!frame) frame = requestAnimationFrame(render) }
    const remeasure = () => { if (shown) measure(); schedule() }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', remeasure)
    document.fonts?.ready.then(remeasure)
    schedule()
    onBeforeUnmount(() => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', remeasure)
      heroName.style.opacity = ''
      for (const el of heroRest) el.style.opacity = ''
    })
  })
}
