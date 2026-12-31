const spacing = 7.25
const gravity = 3300

// Each link joins two particles. The root is fixed to the ring and the charm
// is three times as heavy as a regular joint. Work in screen coordinates so
// gravity always points down, even when the blade is pointing sideways.
export function createChain(chain: SVGSVGElement) {
  const links = Array.from(chain.querySelectorAll('ellipse'))
  const charm = chain.querySelector('g')!
  const points = Array.from({ length: links.length + 1 }, (_, i) => ({
    x: 0, y: 0, vx: 0, vy: 0, prevX: 0, prevY: 0,
    inverseMass: i === 0 ? 0 : i === links.length ? 1 / 3 : 1,
  }))
  const root = points[0]

  function constrain(i: number, stride: number, distance: number, pinned = false) {
    const a = points[i - stride]
    const b = points[i]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const length = Math.hypot(dx, dy)
    if (stride > 1 && length >= distance) return
    const correction = 1 - distance / (length || 0.001)
    const share = pinned ? 0 : a.inverseMass / (a.inverseMass + b.inverseMass)
    a.x += dx * correction * share
    a.y += dy * correction * share
    b.x -= dx * correction * (1 - share)
    b.y -= dy * correction * (1 - share)
  }

  function step(x: number, y: number, unit: number, dt: number) {
    root.x = x
    root.y = y
    const drag = Math.exp(-4.4 * dt)
    for (let i = 1; i < points.length; i++) {
      const point = points[i]
      point.prevX = point.x
      point.prevY = point.y
      point.x += point.vx * drag * dt
      point.y += (point.vy * drag + gravity * unit * dt) * dt
    }

    // Minimum spans keep the links from folding through each other on a reversal.
    const length = spacing * unit
    for (let pass = 0; pass < 8; pass++) {
      for (let i = 1; i < points.length; i++) {
        if (i > 3) constrain(i, 4, length * 3.45)
        if (i > 1) constrain(i, 2, length * 1.9)
        constrain(i, 1, length)
      }
    }

    // A final pass from the fixed end closes gaps even during a fast flick.
    let speed = 0
    for (let i = 1; i < points.length; i++) {
      constrain(i, 1, length, true)
      const point = points[i]
      const vx = (point.x - point.prevX) / dt
      const vy = (point.y - point.prevY) / dt
      const magnitude = Math.hypot(vx, vy)
      const limit = Math.min(1, 950 * unit / magnitude)
      point.vx = vx * limit
      point.vy = vy * limit
      speed = Math.max(speed, magnitude)
    }
    return speed
  }

  return (x: number, y: number, unit: number, dt: number) => {
    const steps = Math.ceil(dt * 120)
    const startX = root.x
    const startY = root.y
    let speed = 0
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      speed = step(startX + (x - startX) * t, startY + (y - startY) * t, unit, dt / steps)
    }

    // A zero step initializes the pose, including the reduced-motion version.
    const atRest = !steps || (speed < unit * 2 && points.every((p, i) =>
      Math.hypot(p.x - x, p.y - y - i * spacing * unit) < unit * 0.6))
    if (atRest) {
      points.forEach((point, i) => {
        point.x = x
        point.y = y + i * spacing * unit
        point.vx = point.vy = 0
      })
    }

    let angle = 0
    links.forEach((link, i) => {
      const a = points[i]
      const b = points[i + 1]
      const cx = ((a.x + b.x) / 2 - x) / unit
      const cy = ((a.y + b.y) / 2 - y) / unit
      angle = Math.atan2(a.x - b.x, b.y - a.y) * 180 / Math.PI
      link.setAttribute('transform', `translate(${cx} ${cy}) rotate(${angle})`)
    })
    const end = points[links.length]
    charm.setAttribute('transform',
      `translate(${(end.x - x) / unit} ${(end.y - y) / unit}) rotate(${angle}) translate(0 6)`)
    return !atRest
  }
}
