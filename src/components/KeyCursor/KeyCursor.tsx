import keyViews from './key.webp'
import './KeyCursor.css'

// The 8 × 8 sheet is a turntable render, from -64° to +64° about the shaft.
// Move the hilt like a spring while the tip stays exactly on the pointer.
function waveKey(key: HTMLSpanElement) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const image = key.querySelector('img')!
  let frame = 0
  let previous = 0
  let swing = 0
  let velocity = 0
  let roll = 0
  let targetRoll = 0

  function draw(now: number) {
    const dt = Math.min(1 / 30, Math.max(0, now - previous) / 1000)
    previous = now
    velocity = (velocity - 230 * swing * dt) * Math.exp(-15 * dt)
    swing += velocity * dt
    roll += (targetRoll - roll) * (1 - Math.exp(-28 * dt))
    targetRoll *= Math.exp(-9 * dt)

    const moving = Math.abs(swing) + Math.abs(velocity) + Math.abs(roll) + Math.abs(targetRoll) > 0.15
    if (moving && !motion.matches) {
      frame = requestAnimationFrame(draw)
    } else {
      frame = swing = velocity = roll = targetRoll = 0
    }

    const angle = 76 * Math.tanh(swing / 76)
    const view = Math.round(Math.max(0, Math.min(63, 40 + roll)))
    key.style.rotate = `${angle - 36}deg`
    image.style.translate = `${-(view % 8) * 12.5}% ${-Math.floor(view / 8) * 12.5}%`
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || motion.matches) return
    if (event.type === 'pointerdown') {
      velocity = -650
      targetRoll = -70
    } else {
      velocity += 15 * (event.movementX + 0.72 * event.movementY)
      targetRoll += 0.2 * event.movementX - 0.32 * event.movementY
    }
    if (!frame) {
      previous = performance.now()
      frame = requestAnimationFrame(draw)
    }
  }

  window.addEventListener('pointermove', move)
  window.addEventListener('pointerdown', move)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerdown', move)
  }
}

export function KeyCursor() {
  return (
    <span className="cursor-key" ref={waveKey}>
      <img
        src={keyViews}
        alt=""
        draggable={false}
        onLoad={event => { event.currentTarget.dataset.ready = 'true' }}
      />
    </span>
  )
}
