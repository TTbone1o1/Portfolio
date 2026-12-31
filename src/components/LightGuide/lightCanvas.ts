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

// The guide and the unlock never draw at the same time. Share the backing
// store, clear in device pixels, then draw in the key's viewport coordinates.
export function createLightCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const beginFrame = () => {
    const scale = Math.min(2, devicePixelRatio, 2400 / Math.max(innerWidth, innerHeight))
    const width = Math.round(innerWidth * scale)
    const height = Math.round(innerHeight * scale)
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 1
  }

  return { ctx, beginFrame, glow: makeLight(false), star: makeLight(true) }
}

export type LightCanvas = NonNullable<ReturnType<typeof createLightCanvas>>
