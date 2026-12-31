import { smoothstep } from '../../smoothstep'
import type { KeyPose } from '../KeyCursor/animateKey'
import { lantern } from './lantern'
import { createLightCanvas } from './lightCanvas'
import { unlockLight } from './unlockLight'

export function createLightGuide(guide: HTMLElement, title: HTMLElement, motion: MediaQueryList) {
  const canvas = guide.querySelector('canvas')!
  let surface: ReturnType<typeof createLightCanvas>
  let arrival: number | undefined
  let pulse = -Infinity

  function hint() {
    if (performance.now() > pulse + 1200) pulse = performance.now()
  }

  // Use the cursor's clock and its final screen coordinates. A separate
  // animation loop can leave a gap between the blade and the light.
  function draw(now: number, pose: KeyPose, x: number, y: number) {
    if (!pose.idle) {
      if (arrival !== undefined) {
        arrival = undefined
        guide.style.removeProperty('--white')
        title.style.removeProperty('--reach')
        canvas.width = 0
      }
      return
    }
    arrival ??= now
    const { center, radius, unlock } = pose
    const t = unlock?.lightTime ?? 0
    const white = smoothstep(0.29, 1, t) * (1 - (unlock?.focus ?? 0))
    if (unlock) guide.style.setProperty('--white', String(white))
    else guide.style.removeProperty('--white')
    if (t >= 1) {
      if (canvas.width) canvas.width = 0
      return
    }
    surface ??= createLightCanvas(canvas)
    if (!surface) return
    surface.beginFrame()

    const time = motion.matches ? 2 : (now - arrival) / 1000
    // Let light travel out through the inscription as it hits the lock.
    const wash = unlock ? 1 : smoothstep(0.92, 1.95, time)
    const reachWidth = innerWidth * (innerWidth <= 700 ? 1.04 : 0.72)
    title.style.setProperty('--reach', `${radius * 3 + wash * reachWidth}px`)
    if (time < 1.1 && !unlock) {
      const incoming = smoothstep(0, 0.42, time) * (1 - smoothstep(0.42, 1.1, time))
      surface.ctx.save()
      surface.ctx.translate(x, y)
      surface.ray(-2.07, innerHeight * 0.65, 100, 0.48 * incoming)
      surface.ray(-2.04, innerHeight * 0.72, 350, 0.26 * incoming)
      surface.ctx.restore()
    }
    const launch = smoothstep(0.36, 1.38, time)
    const reach = unlock ? 1 : launch
    const flash = Math.exp(-(((time - 0.54) / 0.24) ** 2))
    const response = motion.matches ? 0 : Math.exp(-(((now - pulse - 380) / 295) ** 2))
    const power = (0.66 + 0.34 * launch + 0.8 * flash + 0.72 * response) * (1 - smoothstep(0.1, 0.62, t))

    if (power > 0) lantern(surface, x, y, center.x - x, center.y - y, radius, time, reach, power)
    if (t > 0) unlockLight(surface, center.x, center.y, radius, t)
  }

  return { draw, hint }
}
