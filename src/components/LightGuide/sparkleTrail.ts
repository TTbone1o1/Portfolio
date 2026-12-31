import type { LightCanvas } from './lightCanvas'

const tau = Math.PI * 2

export function createSparkleTrail(surface: LightCanvas, signal: AbortSignal) {
  const { ctx, beginFrame, glow, star } = surface
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const grains = Array.from({ length: 3200 }, (_, i) => ({
    offset: Math.random(),
    speed: 0.045 + Math.random() * 0.18,
    phase: Math.random() * tau,
    frequency: 2 + Math.random() * 6,
    spread: (Math.random() + Math.random() - 1) * (i % 4 ? 1.15 : 3.1),
    size: 0.47 + Math.random() ** 3 * 1.02,
  }))
  let frame = 0
  let start = 0
  let ax = 0
  let ay = 0
  let bx = 0
  let by = 0
  let lastDraw = 0
  let lagX = 0
  let lagY = 0

  function draw(now: number) {
    const time = reduced.matches ? 1.65 : Math.max(0, now - start) / 1000
    const dx = bx - ax
    const dy = by - ay
    const length = Math.max(1, Math.hypot(dx, dy))
    const width = Math.min(16, 5 + length * 0.019)
    const head = Math.min(1.16, time * 1.12)
    const wave = (time * 0.45) % 1
    const flow = time * 1.7

    // Both ends stay pinned. The middle catches up gently on a change of direction.
    const follow = reduced.matches ? 1 : 1 - Math.exp((lastDraw - now) / 110)
    lastDraw = now
    lagX += (ax - lagX) * follow
    lagY += (ay - lagY) * follow
    const sway = width * 0.75 * Math.tanh(((lagY - ay) * dx - (lagX - ax) * dy) / (length * 75))

    beginFrame()
    ctx.translate(ax, ay)
    ctx.rotate(Math.atan2(dy, dx))

    // The main stream aims directly at the lock. Fine strands can drift a
    // few pixels either side and carry a little momentum from the mouse.
    function driftAt(t: number, strand: number, taper: number) {
      const ripple = 0.13 * Math.sin(tau * t - flow) + strand * 0.36 * Math.sin(4 * t + flow)
      return taper * (sway + width * ripple)
    }

    const steps = Math.ceil(length / 1.45)
    for (let i = 0; i < steps; i++) {
      const t = i / steps
      if (t > head) break
      const taper = Math.sin(Math.PI * t)
      const pulse = Math.exp(-85 * (wave - t) ** 2)
      const intensity = taper * Math.min(1, (head - t) * 7) * (0.61 + pulse * 0.59)
      const x = t * length
      const y = driftAt(t, 0, taper)
      if (i % 4 === 0) {
        const radius = width * 1.9
        ctx.globalAlpha = intensity * 0.07
        ctx.drawImage(glow, x - radius, y - radius, 2 * radius, 2 * radius)
      }
      for (let strand = -1; strand <= 1; strand++) {
        const center = strand === 0
        const r = width * (center ? 0.44 : 0.27) * (0.5 + taper * 0.5)
        const sy = center ? y : driftAt(t, strand, taper)
        ctx.globalAlpha = intensity * (center ? 0.21 : 0.115)
        ctx.drawImage(glow, x - r, sy - r, 2 * r, 2 * r)
      }
    }

    const count = Math.min(grains.length, Math.round(length * 5.6))
    for (let i = 0; i < count; i++) {
      const g = grains[i]
      const t = (g.offset + time * g.speed) % 1
      if (t >= head) continue
      const taper = Math.sin(Math.PI * t)
      const drift = Math.sin(flow + g.phase)
      const twinkle = (0.5 + 0.5 * Math.sin(time * g.frequency + g.phase)) ** 4
      const x = t * length
      const y = driftAt(t, i % 3 - 1, taper) + width * taper * (g.spread + drift * 0.29)
      const strength = Math.min(1, (head - t) * 8, taper * 2)
      const size = g.size * (0.74 + 0.8 * twinkle)
      ctx.globalAlpha = strength * (0.42 + 0.58 * twinkle)
      ctx.fillStyle = i % 3 ? '#ffe0b1' : '#fffef3'
      ctx.fillRect(x - size / 2, y - size / 2, size, size)
      if (twinkle > 0.18 && g.size > 1) {
        const glint = i % 11 === 0
        const r = size * (glint ? 5.7 : 1.45)
        ctx.globalAlpha = strength * (twinkle - 0.18) / 0.82
        ctx.drawImage(glint ? star : glow, x - r, y - r, 2 * r, 2 * r)
      }
    }
    frame = reduced.matches ? 0 : requestAnimationFrame(draw)
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = start = 0
  }

  function aim(x: number, y: number, lockX: number, lockY: number) {
    ax = x
    ay = y
    bx = lockX
    by = lockY
    if (!start) {
      start = lastDraw = performance.now()
      lagX = x
      lagY = y
    }
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function retarget(lockX: number, lockY: number) {
    aim(ax, ay, lockX, lockY)
  }

  function refresh() {
    if (start) aim(ax, ay, bx, by)
  }

  window.addEventListener('resize', refresh, { signal })
  reduced.addEventListener('change', refresh, { signal })
  signal.addEventListener('abort', stop)
  return { aim, retarget, stop }
}
