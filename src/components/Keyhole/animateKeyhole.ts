import { animateKey } from '../KeyCursor/animateKey'

function smooth(start: number, end: number, progress: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

// One scroll track drives the key, name and live project in both directions.
export function animateKeyhole(entrance: HTMLDivElement | null) {
  const hole = entrance?.querySelector<SVGPathElement>('.keyhole-shape')
  if (!entrance || !hole) return

  const stage = entrance.querySelector<HTMLElement>('.entrance-stage')!
  const hero = stage.querySelector<HTMLElement>('.hero')!
  const title = hero.querySelector('h1')!
  const cue = hero.querySelector<HTMLElement>('.scroll-cue')!
  const clip = title.querySelector<SVGPathElement>('#keyhole-clip path')!
  const project = stage.querySelector<HTMLElement>('.project')!
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const { signal } = controller
  const placeKey = animateKey(stage, motion, signal)

  let frame = 0
  let autoScroll = 0
  let previous = -1
  let width = 0
  let height = 0
  let top = 0
  let x = 0
  let y = 0
  let radius = 0

  function update() {
    frame = 0
    if (!radius) return

    // Allow for rounding of the anchor's fractional scroll position.
    const p = Math.min(1, Math.max(0, window.scrollY / (height - 1)))
    if (p === previous) return
    previous = p
    stage.toggleAttribute('data-nav', p >= 0.65)

    if (motion.matches) {
      placeKey(x, y + top, 0, 0, p > 0 ? 1 : 0)
      return
    }

    stage.toggleAttribute('data-open', p === 1)
    const zoom = Math.max(0, (p - 0.29) / 0.71)
    const center = smooth(0, 0.55, zoom)
    const cx = x + (width / 2 - x) * center
    const cy = y + (height * (0.4 + 0.1 * smooth(0.55, 1, zoom)) - y) * center
    const r = radius + (Math.hypot(width, height) / 2 - radius) * zoom ** 3

    // Seat the key in the circle, turn it, then pass through the opening.
    const align = smooth(0, 0.095, p)
    const turn = smooth(0.095, 0.32, p)
    const fade = smooth(0.32, 0.43, p)
    placeKey(cx, cy + top, align, turn, fade)
    title.style.setProperty('--unlock', String(turn * (1 - fade)))
    cue.style.opacity = String(1 - align)
    cue.style.visibility = align === 1 ? 'hidden' : ''
    title.style.setProperty('--ink', String(1 - smooth(0.27, 0.52, zoom)))
    title.style.opacity = zoom < 0.58 ? '1' : '0'
    title.style.transform = zoom < 0.58 ? `translate(${cx - x}px, ${cy - y}px) scale(${r / radius})` : ''
    clip.setAttribute('transform', `translate(${cx} ${cy}) scale(${r})`)
    project.style.setProperty('--reveal', String(smooth(0.41, 0.58, zoom)))
    project.style.setProperty('--peek', String(1 - smooth(0.56, 0.94, zoom)))
  }

  function cancelScroll() {
    cancelAnimationFrame(autoScroll)
    autoScroll = 0
  }

  function unlock(event: MouseEvent) {
    if (!radius || motion.matches || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    if (!(event.target instanceof Element) || !event.target.closest('a[href="#work"]')) return
    event.preventDefault()
    if (autoScroll) return

    // Slower through the insertion and turn. A wheel or touch gesture takes
    // control immediately, at the same point on the track.
    const start = window.scrollY
    const began = performance.now()
    function advance(now: number) {
      const t = Math.min(1, Math.max(0, now - began) / (1470 * (1 - start / height)))
      const progress = 0.32 * Math.min(1, t / 0.46) + 0.68 * smooth(0.42, 1, t)
      window.scrollTo({ top: start + (height - start) * progress, behavior: 'instant' })
      if (t < 1) {
        autoScroll = requestAnimationFrame(advance)
      } else {
        autoScroll = 0
        if (location.hash !== '#work') location.hash = 'work'
      }
    }
    autoScroll = requestAnimationFrame(advance)
  }

  function measure() {
    previous = -1
    title.style.transform = ''
    if (!hero.offsetWidth) {
      cancelScroll()
      radius = 0
      placeKey(0, 0, 0, 0, 1)
      return
    }

    // Measure after fonts load or the name wraps. The mark and mask share
    // a unit circle, so getScreenCTM gives both its center and its radius.
    const mark = hole!.getScreenCTM()
    if (!mark) return
    const bounds = stage.getBoundingClientRect()
    const name = title.getBoundingClientRect()
    width = bounds.width
    height = hero.getBoundingClientRect().height
    // A resize can happen below the sticky stage, after it has scrolled away.
    top = motion.matches ? bounds.top + window.scrollY : parseFloat(getComputedStyle(stage).top)
    radius = mark.a
    x = mark.e - bounds.left
    y = mark.f - bounds.top
    title.style.transformOrigin = `${mark.e - name.left}px ${mark.f - name.top}px`
    if (motion.matches) {
      cancelScroll()
      stage.removeAttribute('data-open')
      title.style.removeProperty('--ink')
      title.style.removeProperty('--unlock')
      cue.style.visibility = ''
      cue.style.opacity = title.style.opacity = ''
    }
    update()
  }

  function onScroll() {
    if (!frame && radius) frame = requestAnimationFrame(update)
  }

  function showFocusedProject() {
    if (radius && !motion.matches && window.scrollY < height - 1) {
      cancelScroll()
      window.scrollTo({ top: height, behavior: 'instant' })
    }
  }

  const observer = new ResizeObserver(measure)
  observer.observe(hero)
  observer.observe(title)
  document.fonts.addEventListener('loadingdone', measure, { signal })
  motion.addEventListener('change', measure, { signal })
  window.addEventListener('scroll', onScroll, { signal, passive: true })
  window.addEventListener('wheel', cancelScroll, { signal, passive: true })
  window.addEventListener('touchstart', cancelScroll, { signal, passive: true })
  window.addEventListener('keydown', cancelScroll, { signal })
  window.addEventListener('popstate', cancelScroll, { signal })
  hero.addEventListener('click', unlock, { signal })
  project.addEventListener('focusin', showFocusedProject, { signal })
  measure()
  return () => {
    observer.disconnect()
    controller.abort()
    cancelScroll()
    cancelAnimationFrame(frame)
  }
}
