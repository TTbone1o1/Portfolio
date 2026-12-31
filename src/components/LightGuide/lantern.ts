import { smoothstep } from '../../smoothstep'
import type { LightCanvas } from './lightCanvas'

// Stable positions in the room, so rapidly sweeping the beam catches fresh
// flecks of dust instead of dragging a string of particles with the pointer.
const dust = Array.from({ length: 88 }, (_, i) => ({
  x: (i * 0.618034) % 1, y: (i * 0.414214) % 1, depth: (i * 0.73205) % 1,
}))

export function lantern(
  { ctx, pool, ray }: LightCanvas, x: number, y: number, dx: number, dy: number,
  radius: number, time: number, reach: number, power: number,
) {
  const distance = Math.hypot(dx, dy)
  const angle = Math.atan2(dy, dx)
  const length = distance * reach
  const haze = Math.min(innerWidth, innerHeight) * 0.65
  const warmth = power * (0.96 + 0.04 * Math.sin(time * 1.7))
  const contact = 1 - smoothstep(radius, radius * 4, distance)
  const lit = warmth * smoothstep(0.68, 1, reach)

  ctx.save()
  ctx.translate(x, y)
  pool(0, 0, haze * 1.5, haze * 1.5, 0.16 * warmth)
  pool(0, 0, 145, 145, 0.32 * warmth)
  pool(0, 0, 42, 42, 0.68 * warmth)
  pool(0, 0, 12, 12, warmth)

  if (length > 1) {
    ctx.rotate(angle)
    const intensity = warmth * smoothstep(0, 115, length)
    const spread = Math.min(0.58 * length, 260)
    // Broad reflected light, central shaft, and narrow bands of uneven mist.
    pool(length * 0.6, 0, length * 1.2, spread * 1.85, 0.13 * intensity)
    ray(0, length * 1.65, spread * 1.25, 0.22 * intensity)
    ray(0, length * 1.24, spread * 0.38, 0.27 * intensity)
    ray(0, length * 1.14, spread * 0.087, 0.36 * intensity)
    for (let i = 0; i < 7; i++) {
      const drift = Math.sin(i * 7.3 + time * 0.55)
      const offset = (i - 3 + drift * 0.72) * 0.018
      ray(offset, length * (1.1 + drift * 0.18), spread * (0.032 + i * 0.009), intensity * 0.092)
    }
    // A soft return from the lock keeps the far end luminous.
    pool(length * 0.91, 0, length * 0.48, spread * 0.32, 0.14 * intensity)
    ctx.rotate(-angle)
  }

  pool(dx, dy, haze * 1.45, haze, lit * 0.14)
  pool(dx, dy, radius * 5.2, radius * 5.2, lit * (0.28 + contact * 0.18))
  pool(dx, dy, radius * 2.3, radius * 2.3, 0.3 * lit)
  ctx.restore()

  const ux = Math.cos(angle)
  const uy = Math.sin(angle)
  for (const mote of dust) {
    const { depth } = mote
    const px = innerWidth * mote.x + 18 * Math.sin(time * 0.32 + depth * 54)
    const py = innerHeight * ((1 + mote.y - time * (0.003 + 0.009 * depth) % 1) % 1)
    const along = (px - x) * ux + (py - y) * uy
    const across = (py - y) * ux - (px - x) * uy
    const falloff = Math.hypot(across, Math.max(0, -along, along - length))
    const light = 1 - smoothstep(0, 100 + length * 0.24, falloff)
    if (!light) continue
    const size = 1.65 + 5.5 * depth ** 4
    const amount = light * warmth * (0.66 + 0.23 * Math.sin(time * 1.4 + depth * 40))
    pool(px, py, size, size, amount * (1 - 0.64 * depth))
  }
}
