import { smoothstep } from '../../smoothstep'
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
export type KeyPose = {
  idle?: Point
  radius: number
  unlock?: { lightTime: number, focus: number, release: number }
  center: Point
  approach: number
  turn: number
  size: number
  scroll: number
}

export const restingKey: KeyPose = {
  center: { x: 0, y: 0 }, approach: 0, turn: 0, size: 0.45, scroll: 0, radius: 0,
}

const restingAngle = 51

function shortestTurn(from: number, to: number) {
  const delta = (to - from) * Math.PI / 180
  return Math.atan2(Math.sin(delta), Math.cos(delta)) * 180 / Math.PI
}

export function animateKey(
  key: HTMLElement, motion: MediaQueryList, signal: AbortSignal,
  illuminate: (now: number, pose: KeyPose, x: number, y: number) => void,
) {
  const sheet = key.querySelector('img')!
  const views = sheet.parentElement!
  const chain = key.querySelector('svg')!
  const swingChain = createChain(chain)
  const fine = matchMedia('(any-pointer: fine) and (any-hover: hover) and (forced-colors: none)')
  let pointer: Point | undefined
  let start: Point | undefined
  let pose = restingKey
  let unit = key.offsetWidth / 96
  let swing = 0
  let velocity = 0
  let roll = 0
  let momentum = 0
  let frame = 0
  let previous = 0
  let settled = false
  let heading = restingAngle

  function draw(now: number) {
    frame = 0
    // Once the chain is still, update only the drifting light at half rate.
    // Pointer input wakes the full simulation on the very next frame.
    if (settled && pose.idle) {
      if (now - previous >= 32) {
        const tip = pointer ?? pose.idle
        illuminate(now, pose, tip.x, tip.y)
        previous = now
      }
      frame = requestAnimationFrame(draw)
      return
    }
    const dt = previous && !motion.matches ? Math.min(0.05, (now - previous) / 1000) : 0
    previous = now

    // The tip stays on the mouse. Hand movement and scrolling apply impulses
    // to the grip, which banks, rolls and settles back under spring tension.
    velocity = (velocity - 230 * swing * dt) * Math.exp(-15 * dt)
    swing += velocity * dt
    roll += (momentum - roll) * (1 - Math.exp(-28 * dt))
    momentum *= Math.exp(-9 * dt)

    const { center, approach, turn, unlock } = pose
    const release = unlock?.release ?? 0
    const arc = Math.sin(approach * Math.PI)
    const origin = start ?? pointer ?? pose.idle ?? center
    const dx = center.x - origin.x
    const dy = center.y - origin.y
    const distance = Math.hypot(dx, dy)

    // Aim the shaft along the same axis as the ray. Keep the last bearing
    // inside the aperture, where a single pixel could reverse the key.
    let steering = 0
    if (pose.idle && !unlock) {
      if (distance > pose.radius * 1.2) {
        const target = Math.atan2(dx, -dy) * 180 / Math.PI
        steering = shortestTurn(heading, target)
        heading += steering * (dt ? 1 - Math.exp(-24 * dt) : 1)
      }
    } else if (!unlock || release === 1) {
      heading = restingAngle
    }

    // Run the insertion views in both directions so the guard turns back
    // before the shaft extends. Pull clear even if the mouse hasn't moved.
    const twist = smoothstep(0.45, 1, turn)
    const bank = pose.idle && release < 1 ? 12 : 60
    const bearing = heading + shortestTurn(heading, restingAngle) * release
    const angle = bearing + bank * Math.tanh(swing / 60) * (1 - approach) + 82 * twist
    const radians = angle * Math.PI / 180
    const pull = release > 0 ? 28 * unit * pose.size * arc : 0
    const x = origin.x + dx * approach - pull * Math.sin(radians)
    const y = origin.y + dy * approach + pull * Math.cos(radians)
    illuminate(now, pose, x, y)

    const flightRoll = roll * (1 - approach) + (release > 0 ? 0 : 10 * arc)
    const view = turn > 0 ? 40 + Math.round(23 * turn)
      : Math.max(0, Math.min(39, 20 + Math.round(flightRoll)))
    const scale = pose.size * (1 + 0.08 * arc)
    key.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`
    // Only the stand-in key for touch and keyboard dissolves into the light.
    const opacity = pointer ? 1 : 1 - smoothstep(0.55, 1, unlock?.lightTime ?? 0)
    key.style.setProperty('--key-opacity', String(opacity))
    views.style.maskPosition = `${view % 8 * 100 / 7}% ${Math.floor(view / 8) * 100 / 7}%`
    sheet.style.translate = `${-(view % 8) * 12.5}% ${-Math.floor(view / 8) * 12.5}%`

    // Undo the blade's rotation at its ring, then simulate the links in pixels.
    chain.style.top = `${ringY[view] / 256 * 100}%`
    chain.style.rotate = `${-angle}deg`
    const arm = (ringY[view] - 21) * unit * scale
    const dangling = swingChain(x - arm * Math.sin(radians), y + arm * Math.cos(radians), unit * scale, dt)
    const moving = Math.abs(swing) + Math.abs(velocity) + Math.abs(roll) + Math.abs(momentum)
    settled = !dangling && moving <= 0.15 && Math.abs(steering) < 0.05
    if (unlock) return
    if ((pose.idle || !settled) && !motion.matches) {
      frame = requestAnimationFrame(draw)
    } else {
      swing = velocity = roll = momentum = 0
    }
  }

  function refresh() {
    settled = false
    const visible = unit > 0 && (!!pointer || !!pose.idle)
    key.toggleAttribute('data-visible', visible)
    if (visible && !pose.unlock && sheet.complete) {
      if (!frame) frame = requestAnimationFrame(draw)
    } else {
      cancelAnimationFrame(frame)
      frame = 0
      if (!pose.unlock) previous = swing = velocity = roll = momentum = 0
    }
  }

  function hide() {
    pointer = undefined
    refresh()
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !fine.matches) return hide()
    if (pointer && !motion.matches && (!pose.unlock || pose.unlock.release === 1)) {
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
  sheet.addEventListener('load', refresh, { signal })
  sheet.addEventListener('error', refresh, { signal })
  window.addEventListener('pointermove', move, { signal })
  window.addEventListener('pointerdown', move, { signal })
  window.addEventListener('pointercancel', hide, { signal })
  window.addEventListener('keydown', hide, { signal })
  window.addEventListener('blur', hide, { signal })
  document.documentElement.addEventListener('pointerleave', hide, { signal })
  signal.addEventListener('abort', () => {
    resize.disconnect()
    cancelAnimationFrame(frame)
  })

  return (next: KeyPose) => {
    // The metal catches the light as the guard turns past the bright rim.
    if (next.turn) key.style.setProperty('--exposure', String(1.06 + next.turn * 0.25))
    else if (pose.turn) key.style.removeProperty('--exposure')
    // Only a deliberate unlock directs the pointer into the keyhole. Ordinary
    // wheel and trackpad gestures rock the blade wherever the user holds it.
    if (!next.unlock && pointer && !motion.matches) {
      const delta = Math.max(-100, Math.min(100, next.scroll - pose.scroll))
      velocity += delta * 12
      momentum -= delta * 0.2
    }
    if (next.unlock && !pose.unlock) start = pointer ?? next.idle
    if (!next.unlock || next.unlock.release > 0) start = undefined
    if (!next.idle && pose.idle) illuminate(performance.now(), next, 0, 0)
    key.toggleAttribute('data-lit', !!next.idle)
    key.toggleAttribute('data-turning', !!next.turn)
    pose = next
    refresh()
    // The unlock timeline drives both the seated key and the live cursor.
    if (next.unlock && unit > 0) draw(performance.now())
  }
}
