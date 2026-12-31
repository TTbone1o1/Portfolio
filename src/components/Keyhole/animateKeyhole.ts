import { animateKey, restingKey } from '../KeyCursor/animateKey'
import { bindLock } from './bindLock'

function smooth(start: number, end: number, progress: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

// One scroll track drives the key, name and live project in both directions.
export function animateKeyhole(entrance: HTMLDivElement, key: HTMLDivElement) {
  const hole = entrance.querySelector<SVGPathElement>('.keyhole-shape')
  if (!hole) return

  const stage = entrance.querySelector<HTMLElement>('.entrance-stage')!
  const hero = stage.querySelector<HTMLElement>('.hero')!
  const title = hero.querySelector('h1')!
  const cue = hero.querySelector<HTMLElement>('.scroll-cue')!
  const clip = title.querySelector<SVGPathElement>('#keyhole-clip path')!
  const project = stage.querySelector<HTMLElement>('.project')!
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const { signal } = controller
  const placeKey = animateKey(key, motion, signal)
  const setLock = bindLock(stage, unlock, signal)

  let frame = 0
  let autoScroll = 0
  let previous = -1
  let lastFrame = 0
  let width = 0
  let height = 0
  let top = 0
  let x = 0
  let y = 0
  let radius = 0

  function update(now = performance.now()) {
    frame = 0
    if (!radius) return

    // Allow for rounding of the anchor's fractional scroll position.
    const target = Math.min(1, Math.max(0, window.scrollY / (height - 1)))
    if (target === previous && !autoScroll) return
    const state = autoScroll ? 'opening' : target === 0 ? 'locked' : 'open'
    // Soften individual wheel steps without delaying the actual page scroll,
    // explicit navigation or a jump past the intro.
    let p = target
    if (!motion.matches && !autoScroll && previous >= 0 && target < 1 &&
        Math.abs(target - previous) > 0.001) {
      const dt = Math.max(0, Math.min(32, now - lastFrame))
      p = previous + (target - previous) * (1 - Math.exp(-dt / 55))
      frame = requestAnimationFrame(update)
    }
    lastFrame = now
    previous = p
    stage.toggleAttribute('data-nav', p >= 0.65)

    if (motion.matches) {
      setLock(state, x, y + top)
      placeKey(p > 0 ? restingKey : { ...restingKey, size: 1 })
      return
    }

    stage.toggleAttribute('data-open', p === 1)
    const zoom = p * (0.64 + 0.36 * p)
    const center = smooth(0, 0.55, zoom)
    const cx = x + (width / 2 - x) * center
    const cy = y + (height * (0.4 + 0.1 * smooth(0.55, 1, zoom)) - y) * center
    const initial = radius * (1 + 0.32 * smooth(0, 0.3, p))
    const r = initial + (Math.hypot(width, height) / 2 - initial) * zoom ** 3

    // Seat the key in the circle, turn it, then pass through the opening.
    const align = smooth(0, 0.125, p)
    const turn = smooth(0.125, 0.35, p)
    const fade = autoScroll ? smooth(0.35, 0.495, p) * (1 - smooth(0.55, 0.8, p)) : 0
    const flash = autoScroll ? smooth(0.23, 0.36, p) * (1 - smooth(0.36, 0.55, p)) : 0
    setLock(state, cx, cy + top, flash)
    const inserting = !!autoScroll && p < 0.55
    placeKey({
      center: { x: cx, y: cy + top },
      approach: inserting ? align : 0,
      turn: inserting ? turn : 0,
      fade,
      size: 1 - (1 - restingKey.size) * smooth(0.4, 0.75, p),
      scroll: p * height, unlocking: !!autoScroll,
    })
    title.style.setProperty('--unlock', String(inserting ? turn * (1 - fade) : 0))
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
    if (!autoScroll) return
    cancelAnimationFrame(autoScroll)
    autoScroll = 0
    previous = -1
    onScroll()
  }

  function unlock() {
    if (!radius || autoScroll) return
    if (motion.matches) {
      window.scrollTo({ top: height, behavior: 'instant' })
      location.hash = 'work'
      return
    }

    // Carry one gesture through the turn, including trackpad momentum.
    cancelAnimationFrame(frame)
    frame = 0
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
        previous = -1
        if (location.hash !== '#work') location.hash = 'work'
      }
      update(now)
    }
    setLock('opening', x, y + top)
    autoScroll = requestAnimationFrame(advance)
  }

  function measure() {
    cancelAnimationFrame(frame)
    previous = -1
    title.style.transform = ''
    if (!hero.offsetWidth) {
      cancelScroll()
      radius = 0
      setLock('open', 0, 0)
      placeKey(restingKey)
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
    if (!frame && !autoScroll && radius) frame = requestAnimationFrame(update)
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
  window.addEventListener('popstate', cancelScroll, { signal })
  project.addEventListener('focusin', showFocusedProject, { signal })
  measure()
  return () => {
    observer.disconnect()
    controller.abort()
    cancelScroll()
    cancelAnimationFrame(frame)
  }
}
