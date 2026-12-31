import { createChain } from './chain'

// The first 40 views roll the key in flight. The next 24 look down the shaft
// as it slides into the lock and turns. Each entry is the ring's Y in a 96×256 tile.
const ringY = [
  239, 239, 239, 239, 239, 239, 239, 239, 238, 238, 238, 237, 236, 236, 235, 234,
  233, 232, 231, 229, 228, 227, 225, 224, 222, 220, 219, 217, 215, 214, 213, 211,
  210, 209, 208, 208, 207, 207, 207, 208, 228, 218, 209, 198, 188, 178, 167, 157,
  146, 134, 123, 112, 101, 91, 82, 81, 80, 79, 77, 76, 75, 73, 72, 71,
]

type Point = { x: number, y: number }
type KeyPose = {
  center: Point
  approach: number
  turn: number
  fade: number
  scroll: number
  unlocking: boolean
}

export function animateKey(stage: HTMLElement, motion: MediaQueryList, signal: AbortSignal) {
  const key = stage.querySelector<HTMLElement>('.cursor-key')!
  const sheet = key.querySelector('img')!
  const chain = key.querySelector('svg')!
  const swingChain = createChain(chain)
  const fine = matchMedia('(any-pointer: fine) and (any-hover: hover) and (forced-colors: none)')
  let pointer: Point | undefined
  let pose: KeyPose = {
    center: { x: 0, y: 0 }, approach: 0, turn: 0, fade: 1, scroll: 0, unlocking: false,
  }
  let unit = key.offsetWidth / 96
  let swing = 0
  let velocity = 0
  let roll = 0
  let momentum = 0
  let frame = 0
  let previous = 0

  function draw(now: number) {
    frame = 0
    const dt = previous && !motion.matches ? Math.min(0.05, (now - previous) / 1000) : 0
    previous = now

    // The tip stays on the mouse. Hand movement and scrolling apply impulses
    // to the grip, which banks, rolls and settles back under spring tension.
    velocity = (velocity - 230 * swing * dt) * Math.exp(-15 * dt)
    swing += velocity * dt
    roll += (momentum - roll) * (1 - Math.exp(-28 * dt))
    momentum *= Math.exp(-9 * dt)

    const { center, approach, turn, fade } = pose
    const arc = Math.sin(approach * Math.PI)
    const origin = pointer ?? { x: center.x - 130 * unit, y: center.y + 100 * unit }
    const x = origin.x + (center.x - origin.x) * approach - 16 * unit * arc
    const y = origin.y + (center.y - origin.y) * approach - 36 * unit * arc
    const angle = 51 + 60 * Math.tanh(swing / 60) * (1 - approach) - 20 * arc + 13 * turn
    const view = turn > 0 ? 40 + Math.round(23 * turn)
      : Math.max(0, Math.min(39, 20 + Math.round(roll * (1 - approach) + 10 * arc)))
    const scale = 1 - fade * 0.72 + 0.08 * arc
    key.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`
    key.style.opacity = String((pointer ? 1 : Math.min(1, 3 * approach)) * (1 - fade))
    sheet.style.translate = `${-(view % 8) * 12.5}% ${-Math.floor(view / 8) * 12.5}%`

    // Undo the blade's rotation at its ring, then simulate the links in pixels.
    chain.style.top = `${ringY[view] / 256 * 100}%`
    chain.style.rotate = `${-angle}deg`
    const arm = (ringY[view] - 21) * unit * scale
    const radians = angle * Math.PI / 180
    const dangling = swingChain(x - arm * Math.sin(radians), y + arm * Math.cos(radians), unit * scale, dt)
    const moving = Math.abs(swing) + Math.abs(velocity) + Math.abs(roll) + Math.abs(momentum)
    if ((dangling || moving > 0.15) && !motion.matches) {
      frame = requestAnimationFrame(draw)
    } else {
      swing = velocity = roll = momentum = 0
    }
  }

  function refresh() {
    const visible = unit > 0 && pose.fade < 1 && (!!pointer || pose.approach > 0)
    key.toggleAttribute('data-visible', visible)
    key.toggleAttribute('data-pointer', visible && !!pointer)
    if (visible) {
      if (!frame) frame = requestAnimationFrame(draw)
    } else {
      cancelAnimationFrame(frame)
      frame = previous = swing = velocity = roll = momentum = 0
    }
  }

  function hide() {
    pointer = undefined
    refresh()
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !fine.matches) return hide()
    const target = event.target instanceof Element ? event.target : null
    if (target?.closest('.scroll-cue, .site-header, dialog')) return hide()
    if (pointer && pose.fade < 1 && !motion.matches && !pose.unlocking) {
      velocity += 14 * (event.movementX - 0.78 * event.movementY)
      momentum += 0.14 * event.movementX + 0.2 * event.movementY
    }
    pointer = { x: event.clientX, y: event.clientY }
    refresh()
  }

  const resize = new ResizeObserver(([entry]) => {
    unit = entry.contentRect.width / 96
    refresh()
  })
  resize.observe(key)
  window.addEventListener('pointermove', move, { signal })
  window.addEventListener('pointercancel', hide, { signal })
  window.addEventListener('keydown', hide, { signal })
  window.addEventListener('blur', hide, { signal })
  document.documentElement.addEventListener('pointerleave', hide, { signal })
  signal.addEventListener('abort', () => {
    resize.disconnect()
    cancelAnimationFrame(frame)
  })

  return (next: KeyPose) => {
    // Only a deliberate unlock directs the pointer into the keyhole. Ordinary
    // wheel and trackpad gestures rock the blade wherever the user holds it.
    const free = !next.unlocking && fine.matches
    if (free && pointer && next.fade < 1 && !motion.matches) {
      const delta = Math.max(-100, Math.min(100, next.scroll - pose.scroll))
      velocity += delta * 12
      momentum -= delta * 0.2
    }
    pose = free ? { ...next, approach: 0, turn: 0 } : next
    refresh()
  }
}
