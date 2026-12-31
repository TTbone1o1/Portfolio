import { createLightCanvas } from './lightCanvas'
import { createSparkleTrail } from './sparkleTrail'
import { createUnlockLight } from './unlockLight'

export function createLightGuide(guide: HTMLElement, hole: SVGPathElement, signal: AbortSignal) {
  const canvas = guide.querySelector('canvas')!
  let surface: ReturnType<typeof createLightCanvas>
  let trail: ReturnType<typeof createSparkleTrail> | undefined
  let illuminate: ReturnType<typeof createUnlockLight> | undefined
  let timer = 0
  let x = 0
  let y = 0
  let startDistance = 0

  function hide() {
    if (!timer) return
    clearTimeout(timer)
    timer = 0
    trail?.stop()
    guide.removeAttribute('data-guiding')
  }

  function trace(px: number, py: number) {
    if (!timer) return
    const distance = Math.hypot(x - px, y - py)
    trail?.aim(px, py, x, y)
    guide.style.setProperty('--strength', String(Math.min(1, distance / startDistance)))
  }

  function hint(px: number, py: number) {
    if (!timer) {
      surface ??= createLightCanvas(canvas)
      if (surface) trail ??= createSparkleTrail(surface, signal)
      startDistance = Math.max(1, Math.hypot(x - px, y - py) * 0.85)
      guide.setAttribute('data-guiding', '')
    }
    clearTimeout(timer)
    timer = window.setTimeout(hide, 6800)
    trace(px, py)
  }

  function position(cx: number, cy: number, radius: number, progress: number) {
    if (timer && (x !== cx || y !== cy)) trail?.retarget(cx, cy)
    x = cx
    y = cy

    const shining = progress > 0 && progress < 0.8
    guide.toggleAttribute('data-shining', shining)
    if (!shining) return
    surface ??= createLightCanvas(canvas)
    if (!surface) return
    illuminate ??= createUnlockLight(surface, hole)
    illuminate(cx, cy, radius, progress)
  }

  signal.addEventListener('abort', hide)
  return { hide, trace, hint, position }
}
