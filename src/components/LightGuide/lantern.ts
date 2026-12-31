import { smoothstep } from '../../smoothstep'
import type { LightCanvas } from './lightCanvas'

// Stable positions in the room, so rapidly sweeping the beam catches fresh
// flecks of dust instead of dragging a string of particles with the pointer.
const dust = Array.from({ length: 88 }, (_, i) => ({
  x: (i * 0.618034) % 1, y: (i * 0.414214) % 1, depth: (i * 0.73205) % 1,
}))

export function lantern(
  { ctx, pool, ray, connect }: LightCanvas, x: number, y: number, dx: number, dy: number,
  radius: number, time: number, reach: number, power: number,
) {
  const distance = Math.hypot(dx, dy)
  const angle = Math.atan2(dy, dx)
  const length = distance * reach
  const haze = Math.min(innerWidth, innerHeight) * 0.65
  const warmth = power * (0.96 + 0.04 * Math.sin(time * 1.7))
  const contact = 1 - smoothstep(radius, radius * 4, distance)
  const lit = warmth * smoothstep(0.88, 1, reach)

  ctx.save()
  ctx.translate(x, y)
  pool(0, 0, haze * 1.5, haze * 1.5, 0.16 * warmth)
  pool(0, 0, 125, 125, 0.23 * warmth)
  pool(0, 0, 38, 38, 0.48 * warmth)
  pool(0, 0, 10, 10, warmth)

  if (length > 1) {
    ctx.rotate(angle)
    const intensity = warmth * smoothstep(0, 48, length)
    const spread = Math.min(0.58 * length, 260)
    // Broad reflected light, central shaft, and narrow bands of uneven mist.
    pool(length * 0.6, 0, length * 1.2, spread * 1.85, 0.13 * intensity)
    ray(0, length * 1.65, spread * 1.25, 0.22 * intensity)
    ray(0, length * 1.16, spread * 0.35, 0.18 * intensity)
    connect(length, Math.min(21, 7 + length * 0.035), 0.59 * warmth)
    for (let i = 0; i < 7; i++) {
      const drift = Math.sin(i * 7.3 + time * 0.55)
      const offset = (i - 3 + drift * 0.72) * 0.018
      ray(offset, length * (1.05 + drift * 0.13), spread * (0.032 + i * 0.009), intensity * 0.065)
    }
    // Reflected light travels back along the incoming beam.
    ctx.translate(length, 0)
    ray(Math.PI, length * 0.92, spread * 0.44, lit * 0.24)
    ray(Math.PI, length * 0.82, spread * 0.14, lit * 0.27)
    pool(0, 0, 10, 10, warmth)
    ctx.translate(-length, 0)
    ctx.rotate(-angle)
  }

  ctx.translate(dx, dy)
  pool(0, radius * 0.55, haze * 1.45, haze * 0.8, lit * 0.125)
  pool(0, 0, radius * 5.2, radius * 4, lit * (0.17 + contact * 0.15))
  pool(0, 0, radius * 1.7, radius * 1.7, lit * 0.32)
  pool(0, 0, radius * 0.65, radius * 0.65, lit * 0.78)
  pool(0, 0, radius * 2.7, radius * 0.085, lit * 0.45)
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
