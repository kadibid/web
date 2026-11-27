/**
 * Paso fluido entre la portada y «Sobre mí».
 *
 * En la portada, el primer gesto de rueda o teclado hacia abajo se convierte en una sola
 * animación que sale rápida y frena hasta dejar «Sobre mí» justo bajo la barra fija; hacia
 * arriba (desde «Sobre mí» o desde la portada) vuelve al principio. Así el movimiento es uno
 * solo, en lugar de dejar que el scroll del usuario frene y arrancar después otra animación
 * (lo que se notaba como un tirón al final). Más abajo de «Sobre mí» el scroll es libre.
 *
 * - Mientras dura la animación se ignoran los gestos en esa dirección; después, durante
 *   350ms fijos, solo la inercia del trackpad (eventos que se debilitan), para no pasarse del
 *   destino sin bloquear un scroll nuevo. Un gesto en sentido contrario cambia el destino.
 * - Para lo que no es rueda ni teclado (arrastrar la barra de scroll, táctil en tablet), si
 *   el scroll se detiene dentro de la portada se completa hacia donde iba.
 * - Solo actúa cuando la portada cabe en la pantalla: en móvil es más alta que la pantalla y
 *   saltarla escondería contenido. Con prefers-reduced-motion no hace nada.
 */
export function useHeroSnap(targetId = 'perfil') {
  onMounted(() => {
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)')
    // Tras la animación, la inercia del trackpad (eventos cada vez más débiles) se absorbe
    // como mucho durante este tiempo fijo, que no se prorroga: si se prorrogara con cada
    // evento, un scroll continuado no se soltaría nunca y la página se quedaría clavada.
    const MOMENTUM_WINDOW = 350
    const EDGE = 4 // px de margen para redondeos

    let anim: { to: number, frame: number } | null = null
    let lockDir = 0
    let animEnd = 0
    let lastMag = 0
    let lastY = window.scrollY
    let direction = 0
    let timer: ReturnType<typeof setTimeout> | undefined

    // Posición de scroll en la que «Sobre mí» queda justo bajo la barra fija
    // (la misma que usa el enlace #perfil, vía scroll-padding-top).
    const snapPoint = () => {
      const el = document.getElementById(targetId)
      if (!el) return null
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      return Math.round(el.getBoundingClientRect().top + window.scrollY - pad)
    }
    const activeTarget = () => {
      if (!motionOk.matches) return null
      const t = snapPoint()
      return t !== null && t > EDGE && t <= window.innerHeight ? t : null
    }

    // Sale rápida y frena (ease-out cúbica), como la inercia de un scroll natural. Más suave
    // al arrancar que una quart/expo, para que no se note un salto respecto al gesto.
    const ease = (t: number) => 1 - (1 - t) ** 3

    const cancel = () => {
      if (anim) {
        cancelAnimationFrame(anim.frame)
        animEnd = performance.now()
      }
      anim = null
    }

    const animateTo = (to: number) => {
      if (anim?.to === to) return
      cancel()
      const from = window.scrollY
      const dist = Math.abs(to - from)
      if (dist < 1) return
      const duration = Math.min(1000, Math.max(500, dist))
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        // 'instant' porque html tiene scroll-behavior: smooth y si no cada paso se suavizaría.
        window.scrollTo({ top: from + (to - from) * ease(t), behavior: 'instant' })
        if (t < 1) anim!.frame = requestAnimationFrame(step)
        else { anim = null; animEnd = now }
      }
      anim = { to, frame: requestAnimationFrame(step) }
    }

    // Decide adónde ir según la dirección del gesto; null si este gesto no nos toca.
    const destination = (dir: number, target: number) => {
      const y = window.scrollY
      if (dir > 0 && y < target - EDGE) return target
      if (dir < 0 && y > EDGE && y <= target + EDGE) return 0
      return null
    }

    // mag: intensidad del evento (|deltaY| en la rueda; 0 en el teclado).
    const takeGesture = (dir: number, e: Event, mag = 0) => {
      const target = activeTarget()
      if (target === null) return false
      // Mismo gesto en la misma dirección: durante la animación se absorbe siempre; después,
      // solo dentro de la ventana fija y mientras la intensidad no crezca (eso es inercia;
      // un gesto nuevo empieza creciendo y pasa).
      if (dir === lockDir) {
        const momentum = performance.now() - animEnd < MOMENTUM_WINDOW && mag <= lastMag + 2
        if (anim || momentum) {
          e.preventDefault()
          lastMag = mag
          return true
        }
        lockDir = 0
      }
      const to = destination(dir, target)
      if (to === null) return false
      e.preventDefault()
      lockDir = dir
      lastMag = mag
      animateTo(to)
      return true
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return // zoom o scroll lateral
      takeGesture(Math.sign(e.deltaY), e, Math.abs(e.deltaY))
    }

    const DOWN_KEYS = ['ArrowDown', 'PageDown']
    const UP_KEYS = ['ArrowUp', 'PageUp']
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (el?.closest('input, textarea, select, [contenteditable]')) return
      const dir = DOWN_KEYS.includes(e.key) || (e.key === ' ' && !e.shiftKey)
        ? 1
        : UP_KEYS.includes(e.key) || (e.key === ' ' && e.shiftKey) ? -1 : 0
      if (dir && takeGesture(dir, e)) return
      cancel() // cualquier otra tecla (Inicio, Fin, Tab…) manda sobre la animación
    }

    // Respaldo para la barra de scroll y el táctil: completar si se para a medias.
    const settle = () => {
      if (anim || performance.now() - animEnd < MOMENTUM_WINDOW) return
      const target = activeTarget()
      if (target === null) return
      const y = window.scrollY
      if (y <= EDGE || y >= target - EDGE) return
      animateTo(direction >= 0 ? target : 0)
    }
    const onScroll = () => {
      const y = window.scrollY
      if (y !== lastY) direction = Math.sign(y - lastY)
      lastY = y
      if (!('onscrollend' in window)) { // Safari antiguo: fin de scroll tras 150ms de calma
        clearTimeout(timer)
        timer = setTimeout(settle, 150)
      }
    }

    const opts = { passive: false } as const
    window.addEventListener('wheel', onWheel, opts)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', cancel, { passive: true })
    window.addEventListener('touchstart', cancel, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('scrollend', settle)
    onBeforeUnmount(() => {
      cancel()
      clearTimeout(timer)
      window.removeEventListener('wheel', onWheel, opts)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', cancel)
      window.removeEventListener('touchstart', cancel)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scrollend', settle)
    })
  })
}
