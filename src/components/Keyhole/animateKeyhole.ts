function smooth(start: number, end: number, progress: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

// Keep a single copy of the live project under the name, including its video.
// The sticky stage gives the zoom one screen of ordinary, reversible scrolling.
export function animateKeyhole(entrance: HTMLDivElement | null) {
  const hole = entrance?.querySelector<SVGPathElement>('.keyhole-shape')
  if (!entrance || !hole) return

  const stage = entrance.querySelector<HTMLElement>('.entrance-stage')!
  const hero = stage.querySelector<HTMLElement>('.hero')!
  const title = hero.querySelector('h1')!
  const meta = hero.querySelector<HTMLElement>('.hero-meta')!
  const clip = title.querySelector<SVGPathElement>('#keyhole-clip path')!
  const project = stage.querySelector<HTMLElement>('.project')!
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

  let frame = 0
  let previous = -1
  let width = 0
  let height = 0
  let x = 0
  let y = 0
  let radius = 0

  function update() {
    frame = 0
    if (motion.matches || !radius) return

    // Allow for rounding of the anchor's fractional scroll position.
    const p = Math.min(1, Math.max(0, window.scrollY / (height - 1)))
    if (p === previous) return
    previous = p
    stage.toggleAttribute('data-open', p === 1)
    if (p === 1) return

    // Center the letter, then expand the opening beyond all four corners.
    const center = smooth(0, 0.55, p)
    const tx = (width / 2 - x) * center
    const ty = (height * (0.4 + 0.1 * smooth(0.55, 1, p)) - y) * center
    const r = radius + (Math.hypot(width, height) / 2 - radius) * p ** 3
    meta.style.opacity = String(1 - smooth(0, 0.18, p))
    title.style.setProperty('--ink', String(1 - smooth(0.27, 0.52, p)))
    // Keep white behind the live preview until it has fully faded in.
    title.style.opacity = p < 0.58 ? '1' : '0'
    title.style.transform = p < 0.58 ? `translate(${tx}px, ${ty}px) scale(${r / radius})` : ''
    clip.setAttribute('transform', `translate(${x + tx} ${y + ty}) scale(${r})`)
    project.style.setProperty('--reveal', String(smooth(0.41, 0.58, p)))
    project.style.setProperty('--peek', String(1 - smooth(0.56, 0.94, p)))
  }

  function measure() {
    previous = -1
    title.style.transform = ''
    if (motion.matches || !hero.offsetWidth) {
      radius = 0
      stage.removeAttribute('data-open')
      title.style.removeProperty('--ink')
      meta.style.opacity = title.style.opacity = ''
      return
    }

    // Read the circle's actual screen coordinates after fonts load or the name wraps.
    const mark = hole!.getScreenCTM()
    if (!mark) return
    const bounds = stage.getBoundingClientRect()
    const name = title.getBoundingClientRect()
    width = bounds.width
    height = hero.getBoundingClientRect().height
    radius = mark.a
    x = mark.e - bounds.left
    y = mark.f - bounds.top
    title.style.transformOrigin = `${mark.e - name.left}px ${mark.f - name.top}px`
    update()
  }

  function onScroll() {
    if (!frame && radius) frame = requestAnimationFrame(update)
  }

  function showFocusedProject() {
    if (radius && window.scrollY < height - 1) {
      window.scrollTo({ top: height, behavior: 'instant' })
    }
  }

  const observer = new ResizeObserver(measure)
  observer.observe(hero)
  observer.observe(title)
  const controller = new AbortController()
  const { signal } = controller
  document.fonts.addEventListener('loadingdone', measure, { signal })
  motion.addEventListener('change', measure, { signal })
  window.addEventListener('scroll', onScroll, { signal, passive: true })
  project.addEventListener('focusin', showFocusedProject, { signal })
  measure()
  return () => {
    observer.disconnect()
    controller.abort()
    cancelAnimationFrame(frame)
  }
}
