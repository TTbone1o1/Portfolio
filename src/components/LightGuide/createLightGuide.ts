export function createLightGuide(guide: HTMLElement, signal: AbortSignal) {
  const path = guide.querySelector<SVGPathElement>('#light-path')!
  const flare = guide.querySelector<HTMLElement>('.unlock-flare')!
  let timer = 0
  let x = 0
  let y = 0
  let startDistance = 0

  function hide() {
    if (!timer) return
    clearTimeout(timer)
    timer = 0
    guide.removeAttribute('data-guiding')
    guide.removeAttribute('data-closer')
  }

  function trace(px: number, py: number) {
    if (!timer) return
    const dx = x - px
    const dy = y - py
    const distance = Math.max(1, Math.hypot(dx, dy))
    // Bend toward the top of the lock and straighten as the tip approaches.
    const bend = Math.min(0.36, 160 / distance) * dx / distance
    const cx = px + dx / 2 + dy * bend
    const cy = py + dy / 2 - dx * bend
    path.setAttribute('d', `M${px} ${py} Q${cx} ${cy} ${x} ${y}`)
    guide.style.setProperty('--strength', String(Math.min(1, distance / startDistance)))
    guide.toggleAttribute('data-closer', distance < startDistance)
  }

  function hint(px: number, py: number) {
    if (!timer) {
      startDistance = Math.max(1, Math.hypot(x - px, y - py) * 0.85)
      // Put the lettering below the name if the key would cover it.
      const nearText = Math.abs(px - innerWidth / 2) < innerWidth * 0.18 && py < innerHeight * 0.32
      guide.toggleAttribute('data-below', nearText)
    }
    clearTimeout(timer)
    timer = window.setTimeout(hide, 6800)
    trace(px, py)
    guide.setAttribute('data-guiding', '')
  }

  function position(cx: number, cy: number, flash: number) {
    if (cx !== x || cy !== y) {
      x = cx
      y = cy
      guide.style.setProperty('--lock-x', `${x}px`)
      guide.style.setProperty('--lock-y', `${y}px`)
    }
    if (flash > 0) flare.style.setProperty('--flash', String(flash))
    else flare.style.removeProperty('--flash')
  }

  signal.addEventListener('abort', hide)
  return { hide, trace, hint, position }
}
