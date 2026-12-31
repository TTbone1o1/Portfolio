import { smoothstep } from '../../smoothstep'
import type { LightCanvas } from './lightCanvas'

// The turning key opens a narrow seam first. Its light scatters outward in
// slowly diverging shafts, then the room fills with reflected light.
export function unlockLight({ ctx, pool, ray }: LightCanvas, x: number, y: number, radius: number, t: number) {
  const extent = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const spread = 1 - (1 - t) ** 3
  const strength = smoothstep(0, 0.19, t)
  const reach = extent * (0.05 + 1.95 * spread)
  const core = radius * (0.6 + spread) + extent * (0.12 * spread + 1.55 * t * t)

  ctx.save()
  ctx.translate(x, y)
  pool(0, 0, core * 3, core * 3, strength * 0.58)
  pool(0, 0, core * 1.15, core * 1.6, strength)
  pool(0, 0, core * 0.48, reach, strength * 0.82)
  pool(0, 0, reach * 0.62, radius * 0.2 + core * 0.085, strength * 0.47)

  for (let i = 0; i < 18; i++) {
    const direction = i % 2 ? 1 : -1
    const skew = Math.sin(i * 13.75 + t * 0.73)
    const angle = direction * Math.PI / 2 + (0.46 * skew - 0.24) * spread
    const width = 0.018 + 0.22 * (0.5 + 0.5 * Math.cos(18.48 * i)) ** 3
    const intensity = strength * (0.13 + 0.07 * Math.cos(i * 3.1 + t * 5))
    ray(angle, reach * (0.84 + 0.24 * Math.sin(i * 4.32)), reach * width, intensity)
  }
  ctx.restore()
}
