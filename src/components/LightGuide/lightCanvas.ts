// Precompute a soft lens falloff and a shaft of scattering light. These are
// small intensity maps, stretched and added in screen space at draw time.
function texture(width: number, height: number, density: (u: number, v: number) => number) {
  const image = document.createElement('canvas')
  image.width = width
  image.height = height
  const ctx = image.getContext('2d')!
  const pixels = ctx.createImageData(width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4
      const light = density(x / (width - 1), 2 * y / (height - 1) - 1)
      pixels.data[i] = 255
      pixels.data[i + 1] = 202 + light * 39
      pixels.data[i + 2] = 137 + light * 80
      pixels.data[i + 3] = 255 * light
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return image
}

export function createLightCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const glow = texture(256, 256, (u, v) => {
    const r = Math.hypot(2 * u - 1, v)
    return Math.max(0, 1 - r) ** 2 / (1 + 4 * r * r)
  })
  const beam = texture(512, 128, (u, v) => {
    const edge = v / (0.025 + u)
    return Math.exp(-5 * edge * edge) * (1 - u ** 2) ** 2 * Math.min(1, 80 * u)
  })
  // Continuous filament between the two hot ends. The center scatters
  // slightly more, but never fades to zero before it reaches the lock.
  const filament = texture(256, 96, (u, v) => {
    const width = 0.53 + 0.47 * Math.sin(Math.PI * u)
    const falloff = v / width
    return (0.78 * Math.exp(-128 * falloff ** 2) + 0.22 * Math.exp(-5 * falloff ** 2)) / width
  })

  const beginFrame = () => {
    // The largest layers are deliberately soft. Bound the fill cost on HiDPI
    // screens and keep the actual key and typography at native resolution.
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    const scale = Math.min(devicePixelRatio, 1.5, 1440 / Math.max(w, h))
    const width = Math.round(w * scale)
    const height = Math.round(h * scale)
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 1
  }

  const pool = (x: number, y: number, w: number, h: number, alpha: number) => {
    ctx.globalAlpha = Math.min(1, alpha)
    ctx.drawImage(glow, x - w, y - h, w * 2, h * 2)
  }

  // Rays always emanate from the local origin. Rotate the axis, never the
  // source, so the illuminated area stays pinned to the key or the lock.
  const ray = (angle: number, length: number, spread: number, alpha: number) => {
    ctx.save()
    ctx.rotate(angle)
    ctx.globalAlpha = Math.min(1, alpha)
    ctx.drawImage(beam, 0, -spread, length, spread * 2)
    ctx.restore()
  }

  const connect = (length: number, spread: number, alpha: number) => {
    ctx.globalAlpha = Math.min(1, alpha)
    ctx.drawImage(filament, 0, -spread, length, spread * 2)
  }

  return { ctx, beginFrame, pool, ray, connect }
}

export type LightCanvas = NonNullable<ReturnType<typeof createLightCanvas>>
