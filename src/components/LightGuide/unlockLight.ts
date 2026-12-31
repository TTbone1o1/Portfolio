import { smoothstep } from '../../smoothstep'
import type { LightCanvas } from './lightCanvas'

const tau = Math.PI * 2
const sampleCount = 240

// The SVG and its reveal mask use the same unit circle. Sample that actual
// contour once, so even the narrow neck and the base emit light during zoom.
function sampleRim(hole: SVGPathElement) {
  const length = hole.getTotalLength()
  return Array.from({ length: sampleCount }, (_, i) => {
    const t = i / sampleCount
    const { x, y } = hole.getPointAtLength(length * t)
    const next = hole.getPointAtLength(length * (t + 0.001))
    const angle = Math.atan2(next.y - y, next.x - x) - Math.PI / 2
    return { x, y, angle, phase: t * tau }
  })
}

export function createUnlockLight(surface: LightCanvas, hole: SVGPathElement) {
  const { ctx, glow, star, beginFrame } = surface
  const rim = sampleRim(hole)
  // Diffuse light has little fine detail. Blend it in keyhole coordinates
  // at a fixed cost even when the opening grows larger than the screen.
  const field = document.createElement('canvas')
  const unit = 32
  const margin = 4.5
  field.width = 9 * unit
  field.height = 10.5 * unit
  const bloom = field.getContext('2d')!
  bloom.scale(unit, unit)
  bloom.translate(margin, margin)
  bloom.globalCompositeOperation = 'lighter'
  const sparks = Array.from({ length: 540 }, (_, i) => {
    const point = rim[Math.floor(Math.random() * rim.length)]
    const angle = point.angle + (Math.random() - 0.5) * 1.8
    return {
      point,
      vx: Math.cos(angle),
      vy: Math.sin(angle),
      birth: 0.085 + Math.random() * 0.36,
      lifetime: 0.17 + Math.random() * 0.27,
      travel: 0.35 + Math.random() ** 2 * 3.6,
      phase: Math.random() * tau,
      size: 0.55 + Math.random() ** 3 * 1.45,
      glint: i % 9 === 0,
    }
  })

  function shine(layer: CanvasRenderingContext2D, x: number, y: number, radius: number, alpha: number, image = glow) {
    layer.globalAlpha = Math.min(1, alpha)
    layer.drawImage(image, x - radius, y - radius, 2 * radius, 2 * radius)
  }

  return (cx: number, cy: number, radius: number, progress: number) => {
    beginFrame()
    ctx.translate(cx, cy)
    const turn = smoothstep(0.09, 0.35, progress)
    const release = smoothstep(0.3, 0.52, progress)
    const fade = 1 - smoothstep(0.48, 0.79, progress)
    const energy = (0.68 * turn + 0.32 * release) * fade
    if (!energy) return
    const spread = Math.min(radius, 116)
    const reach = spread / radius
    const scale = Math.min(1.5, Math.max(0.68, radius / 52))

    // Two moving highlights travel around the rim as the key turns.
    // The wider, softer layers spill into the dark around the opening.
    bloom.clearRect(-margin, -margin, field.width / unit, field.height / unit)
    for (let i = 0; i < rim.length; i++) {
      const { x, y, phase } = rim[i]
      const wave = 0.5 + 0.5 * Math.cos(phase * 2 - turn * tau - release * 2)
      const power = energy * (0.69 + 0.85 * wave ** 3)
      if (i % 10 === 0) shine(bloom, x, y, reach * (2.4 + release), 0.094 * power)
      if (i % 3 === 0) shine(bloom, x, y, reach * 0.93, 0.2 * power)
      shine(bloom, x, y, reach * 0.26, 0.48 * power)
    }
    ctx.drawImage(field, -margin * radius, -margin * radius, field.width * radius / unit, field.height * radius / unit)

    // Emit from the edge in its outward direction. Each fleck drifts,
    // catches the light at its own time and disperses as we pass through.
    for (const spark of sparks) {
      const age = (progress - spark.birth) / spark.lifetime
      if (age <= 0 || age >= 1) continue
      const life = Math.sin(age * Math.PI)
      const distance = spread * spark.travel * age
      const drift = Math.sin(5 * age + spark.phase) * life * spread * 0.18
      const x = spark.point.x * radius + spark.vx * distance - spark.vy * drift
      const y = spark.point.y * radius + spark.vy * distance + spark.vx * drift - spread * age * age
      const twinkle = (0.5 + 0.5 * Math.sin(spark.phase + age * 14)) ** 3
      const alpha = life * fade * (0.45 + twinkle)
      const size = spark.size * scale * (0.7 + twinkle)
      shine(ctx, x, y, size * 2.7, alpha * 0.6)
      shine(ctx, x, y, size * 1.12, alpha * 2)
      if (spark.glint) shine(ctx, x, y, scale * (4 + 15 * twinkle), life * twinkle * fade, star)
    }
  }
}
