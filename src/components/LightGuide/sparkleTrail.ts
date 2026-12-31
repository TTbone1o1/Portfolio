const tau = 2 * Math.PI

// Cache a soft pool of light and a much smaller, sharply focused glint.
// Drawing those additively lets overlapping grains turn from gold to white.
function makeLight(glint: boolean) {
  const stamp = document.createElement('canvas')
  stamp.width = stamp.height = 64
  const ctx = stamp.getContext('2d')!
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  glow.addColorStop(0, '#ffffed')
  glow.addColorStop(0.17, '#ffe7b8cc')
  glow.addColorStop(0.47, '#ffca8a4a')
  glow.addColorStop(1, '#ffa25400')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 64, 64)
  if (glint) {
    ctx.fillStyle = '#fffdf1'
    ctx.translate(32, 32)
    for (let i = 0; i < 4; i++) {
      ctx.beginPath()
      ctx.moveTo(-4, 0)
      ctx.quadraticCurveTo(0, 1, 0, 32)
      ctx.quadraticCurveTo(0, 1, 4, 0)
      ctx.fill()
      ctx.rotate(Math.PI / 2)
    }
  }
  return stamp
}

export function createSparkleTrail(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const glow = makeLight(false)
  const star = makeLight(true)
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
  let ratio = 1
  let ax = 0
  let ay = 0
  let bx = 0
  let by = 0
  let direction = 1
  let lastDraw = 0
  let lagX = 0
  let lagY = 0

  function draw(now: number) {
    if (!ctx) return
    const time = reduced.matches ? 1.65 : Math.max(0, now - start) / 1000
    const dx = bx - ax
    const dy = by - ay
    const length = Math.max(1, Math.hypot(dx, dy))
    const width = Math.min(21, 6 + length * 0.026)
    // When the key is level with the name, lift the arc over the letters.
    const level = Math.max(0, 1 - Math.abs(dy) / (length * 0.38))
    const arch = -Math.sign(dx) * level * Math.min(162, length * 0.32)
    const bend = direction * Math.min(112, length * 0.135) * (1 - level * 0.76)
    const head = Math.min(1.16, time * 1.12)
    const wave = (time * 0.45) % 1
    const flow = time * 1.7

    // Both ends stay pinned. The middle catches up gently on a change of direction.
    const follow = reduced.matches ? 1 : 1 - Math.exp((lastDraw - now) / 110)
    lastDraw = now
    lagX += (ax - lagX) * follow
    lagY += (ay - lagY) * follow
    const sway = width * 2 * Math.tanh(((lagY - ay) * dx - (lagX - ax) * dy) / (length * 75))

    ctx.resetTransform()
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.scale(ratio, ratio)
    ctx.translate(ax, ay)
    ctx.rotate(Math.atan2(dy, dx))
    ctx.globalCompositeOperation = 'lighter'

    // Work along a local axis from the key tip to the lock. All three
    // strands share endpoints, but cross at different points as they drift.
    function curve(t: number, strand: number, taper: number) {
      return bend * Math.sin(tau * t) + taper * (arch + sway) + taper * width * (
        0.42 * Math.sin(3 * Math.PI * t - flow) +
        strand * Math.sin(tau * t + flow * 0.68 + strand * 0.6)
      )
    }

    const steps = Math.ceil(length / 1.45)
    for (let i = 0; i < steps; i++) {
      const t = i / steps
      if (t > head) break
      const taper = Math.sin(Math.PI * t)
      const pulse = Math.exp(-85 * (wave - t) ** 2)
      const intensity = taper * Math.min(1, (head - t) * 7) * (0.73 + pulse * 0.46)
      const x = t * length
      const y = curve(t, 0, taper)
      if (i % 4 === 0) {
        const radius = width * 1.9
        ctx.globalAlpha = intensity * 0.07
        ctx.drawImage(glow, x - radius, y - radius, 2 * radius, 2 * radius)
      }
      for (let strand = -1; strand <= 1; strand++) {
        const center = strand === 0
        const r = width * (center ? 0.44 : 0.27) * (0.5 + taper * 0.5)
        const sy = center ? y : curve(t, strand, taper)
        ctx.globalAlpha = intensity * (center ? 0.29 : 0.21)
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
      const y = curve(t, i % 3 - 1, taper) + width * taper * (g.spread + drift * 0.29)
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
      // Keep the initial direction of the S-curve as the mouse moves.
      direction = (bx - ax) * (by - ay) < 0 ? -1 : 1
    }
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function retarget(lockX: number, lockY: number) {
    aim(ax, ay, lockX, lockY)
  }

  function resize() {
    ratio = Math.min(2, devicePixelRatio, 2400 / Math.max(innerWidth, innerHeight))
    canvas.width = Math.round(innerWidth * ratio)
    canvas.height = Math.round(innerHeight * ratio)
    if (start) aim(ax, ay, bx, by)
  }

  resize()
  window.addEventListener('resize', resize, { signal })
  reduced.addEventListener('change', resize, { signal })
  signal.addEventListener('abort', stop)
  return { aim, retarget, stop }
}
