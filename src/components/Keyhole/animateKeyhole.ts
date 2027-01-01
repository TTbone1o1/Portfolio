import { smoothstep } from '../../smoothstep'
import { animateKey, restingKey } from '../KeyCursor/animateKey'
import { createLightGuide } from '../LightGuide/createLightGuide'
import { bindLock } from './bindLock'

// Seconds from the gesture. Scroll under the white frame so that neither the
// project's initial paint nor the hand-off to native scrolling is visible.
const aligned = 0.3
const ignition = 0.98
const withdrawn = 1.72
const white = ignition + 3
const reveal = white + 0.2
const duration = reveal + 1

export function animateKeyhole(entrance: HTMLDivElement, key: HTMLDivElement) {
  const hole = entrance.querySelector<SVGPathElement>('.keyhole-shape')
  if (!hole) return

  const stage = entrance.querySelector<HTMLElement>('.entrance-stage')!
  const hero = stage.querySelector<HTMLElement>('.hero')!
  const title = hero.querySelector('h1')!
  const clip = title.querySelector<SVGPathElement>('#keyhole-clip path')!
  const project = stage.querySelector<HTMLElement>('.project')!
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const { signal } = controller
  const light = createLightGuide(stage.querySelector<HTMLElement>('.light-guide')!, title, motion)
  const placeKey = animateKey(key, motion, signal, light.draw)
  const setLock = bindLock(stage, unlock, light.hint, signal)

  let frame = 0
  let began: number | undefined
  let previous = -1
  let lastFrame = 0
  let width = 0
  let height = 0
  let top = 0
  let x = 0
  let y = 0
  let radius = 0

  function lantern() {
    const viewport = height + top
    const narrow = width < 700 && viewport > width
    const idleX = narrow ? x + 0.065 * width : x - Math.min(0.14 * width, 0.26 * viewport)
    return {
      center: { x, y: y + top },
      idle: { x: idleX, y: viewport * (narrow ? 0.642 : 0.655) },
      radius,
      size: Math.min(1.08, viewport / 745, width / 370),
    }
  }

  function opening(seconds: number) {
    const progress = smoothstep(white - 0.12, reveal, seconds)
    const focus = smoothstep(reveal, duration, seconds)
    const lightTime = Math.max(0, (seconds - ignition) / (white - ignition))
    if (progress && window.scrollY !== Math.round(height)) {
      window.scrollTo({ top: height * progress, behavior: 'instant' })
    }

    stage.toggleAttribute('data-presenting', seconds >= white)
    stage.toggleAttribute('data-nav', seconds > reveal + 0.15)
    title.style.setProperty('--ink', String(1 - smoothstep(ignition, white - 0.5, seconds)))
    project.style.setProperty('--focus', String(focus))
    const start = lantern()
    // Hold the stop for a beat, then unwind the guard. Keep the tip pinned
    // until the teeth clear the lock, independently of the whiteout.
    const turn = smoothstep(aligned, ignition, seconds) * (1 - smoothstep(1.12, withdrawn, seconds))
    const release = smoothstep(1.46, 1.98, seconds)
    const settle = smoothstep(withdrawn, 2.5, seconds)
    placeKey({
      ...start,
      approach: smoothstep(0, aligned, seconds) * (1 - release),
      turn,
      size: start.size + (restingKey.size - start.size) * settle,
      scroll: progress * height,
      unlock: { lightTime, focus, release },
    })
  }

  function update(now = performance.now()) {
    frame = 0
    if (!radius) return
    if (began !== undefined) {
      const seconds = (now - began) / 1000
      if (seconds < duration) {
        opening(seconds)
        frame = requestAnimationFrame(update)
        return
      }
      began = undefined
      previous = -1
      window.scrollTo({ top: height, behavior: 'instant' })
      if (location.hash !== '#work') location.hash = 'work'
    }

    // Scrubbing back up through the opening stays tied to native scrolling.
    const target = Math.min(1, Math.max(0, window.scrollY / (height - 1)))
    if (target === previous) return
    let p = target
    if (!motion.matches && previous >= 0 && target > 0 && target < 1 &&
        Math.abs(target - previous) > 0.001) {
      const dt = Math.max(0, Math.min(32, now - lastFrame))
      p = previous + (target - previous) * (1 - Math.exp(-dt / 55))
      frame = requestAnimationFrame(update)
    }
    lastFrame = now
    previous = p
    stage.toggleAttribute('data-nav', p >= 0.65)
    stage.removeAttribute('data-presenting')
    stage.toggleAttribute('data-open', p === 1)
    setLock(p === 0 ? 'locked' : 'open')
    if (p === 0) {
      placeKey({ ...restingKey, ...lantern() })
    } else {
      placeKey({
        ...restingKey, scroll: p * height,
        size: motion.matches ? restingKey.size : 1 - (1 - restingKey.size) * smoothstep(0.4, 0.75, p),
      })
    }
    if (motion.matches) return

    const zoom = p * (0.64 + 0.36 * p)
    const center = smoothstep(0, 0.55, zoom)
    const cx = x + (width / 2 - x) * center
    const cy = y + (height * (0.4 + 0.1 * smoothstep(0.55, 1, zoom)) - y) * center
    const initial = radius * (1 + 0.32 * smoothstep(0, 0.3, p))
    const r = initial + (Math.hypot(width, height) / 2 - initial) * zoom ** 3
    title.style.setProperty('--ink', String(1 - smoothstep(0.12, 0.36, zoom)))
    title.style.opacity = zoom < 0.58 ? '1' : '0'
    title.style.transform = zoom < 0.58 ? `translate(${cx - x}px, ${cy - y}px) scale(${r / radius})` : ''
    clip.setAttribute('transform', `translate(${cx} ${cy}) scale(${r})`)
    project.style.setProperty('--reveal', String(smoothstep(0.41, 0.58, zoom)))
    project.style.setProperty('--peek', String(1 - smoothstep(0.56, 0.94, zoom)))
  }

  function cancelScroll() {
    if (began === undefined) return
    began = undefined
    previous = -1
    onScroll()
  }

  function unlock() {
    if (!radius || began !== undefined) return
    if (motion.matches || matchMedia('(forced-colors: active)').matches || window.scrollY > 0) {
      window.scrollTo({ top: height, behavior: 'instant' })
      location.hash = 'work'
      return
    }
    cancelAnimationFrame(frame)
    setLock('opening')
    began = performance.now()
    update(began)
  }

  function measure() {
    cancelAnimationFrame(frame)
    previous = -1
    title.style.transform = ''
    if (!hero.offsetWidth) {
      began = undefined
      radius = 0
      setLock('open')
      placeKey(restingKey)
      return
    }

    // The mark and mask share a unit circle. Keep the ray centered on it
    // across type changes, including when the name wraps on small screens.
    const mark = hole!.getScreenCTM()
    if (!mark) return
    const bounds = stage.getBoundingClientRect()
    const name = title.getBoundingClientRect()
    width = bounds.width
    height = hero.getBoundingClientRect().height
    top = motion.matches ? bounds.top + window.scrollY : parseFloat(getComputedStyle(stage).top)
    radius = mark.a
    x = mark.e - bounds.left
    y = mark.f - bounds.top
    title.style.setProperty('--lock-x', `${mark.e - name.left}px`)
    title.style.setProperty('--lock-y', `${mark.f - name.top}px`)
    title.style.transformOrigin = 'var(--lock-x) var(--lock-y)'
    if (motion.matches) {
      began = undefined
      title.style.removeProperty('--ink')
      title.style.opacity = ''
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
  const font = new MutationObserver(measure)
  font.observe(hero, { attributes: true, attributeFilter: ['data-font'] })
  document.fonts.addEventListener('loadingdone', measure, { signal })
  motion.addEventListener('change', measure, { signal })
  window.addEventListener('scroll', onScroll, { signal, passive: true })
  window.addEventListener('popstate', cancelScroll, { signal })
  project.addEventListener('focusin', showFocusedProject, { signal })
  measure()
  return () => {
    observer.disconnect()
    font.disconnect()
    controller.abort()
    cancelAnimationFrame(frame)
  }
}
