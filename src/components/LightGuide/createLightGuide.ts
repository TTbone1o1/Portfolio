import { createSparkleTrail } from './sparkleTrail'

export function createLightGuide(guide: HTMLElement, signal: AbortSignal) {
  const canvas = guide.querySelector('canvas')!
  const message = guide.querySelector<HTMLElement>('.light-hint')!
  const flare = guide.querySelector<HTMLElement>('.unlock-flare')!
  let trail: ReturnType<typeof createSparkleTrail>
  let timer = 0
  let x = 0
  let y = 0
  let startDistance = 0

  // If the key arrives early, finish fading the current image before
  // resetting the bloom. Otherwise the words briefly snap into focus.
  message.addEventListener('transitionend', event => {
    if (!timer && event.propertyName === 'visibility') message.removeAttribute('data-bloom')
  }, { signal })

  function hide() {
    if (!timer) return
    clearTimeout(timer)
    timer = 0
    trail?.stop()
    guide.removeAttribute('data-guiding')
    guide.removeAttribute('data-closer')
  }

  function trace(px: number, py: number) {
    if (!timer) return
    const distance = Math.hypot(x - px, y - py)
    trail?.aim(px, py, x, y)
    guide.style.setProperty('--strength', String(Math.min(1, distance / startDistance)))
    guide.toggleAttribute('data-closer', distance < startDistance)
  }

  function hint(px: number, py: number) {
    if (!timer) {
      trail ??= createSparkleTrail(canvas, signal)
      startDistance = Math.max(1, Math.hypot(x - px, y - py) * 0.85)
      // Put the lettering below the name if the key would cover it.
      const nearText = Math.abs(px - innerWidth / 2) < innerWidth * 0.18 && py < innerHeight * 0.32
      guide.toggleAttribute('data-below', nearText)
      message.setAttribute('data-bloom', '')
      guide.setAttribute('data-guiding', '')
    }
    clearTimeout(timer)
    timer = window.setTimeout(hide, 6800)
    trace(px, py)
  }

  function position(cx: number, cy: number, flash: number) {
    if (cx !== x || cy !== y) {
      x = cx
      y = cy
      if (timer) trail?.retarget(x, y)
      guide.style.setProperty('--lock-x', `${x}px`)
      guide.style.setProperty('--lock-y', `${y}px`)
    }
    if (flash > 0) flare.style.setProperty('--flash', String(flash))
    else flare.style.removeProperty('--flash')
  }

  signal.addEventListener('abort', hide)
  return { hide, trace, hint, position }
}
