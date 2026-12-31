// The first 40 views roll the key in flight. The next 24 look down the shaft
// as it slides into the lock and turns. Each entry is the ring's Y in a 96×256 tile.
const ringY = [
  239, 239, 239, 239, 239, 239, 239, 239, 238, 238, 238, 237, 236, 236, 235, 234,
  233, 232, 231, 229, 228, 227, 225, 224, 222, 220, 219, 217, 215, 214, 213, 211,
  210, 209, 208, 208, 207, 207, 207, 208, 228, 218, 209, 198, 188, 178, 167, 157,
  146, 134, 123, 112, 101, 91, 82, 81, 80, 79, 77, 76, 75, 73, 72, 71,
]

export function animateKey(stage: HTMLElement, motion: MediaQueryList, signal: AbortSignal) {
  const key = stage.querySelector<HTMLElement>('.cursor-key')!
  const sheet = key.querySelector('img')!
  const chain = key.querySelector('svg')!
  const fine = matchMedia('(any-pointer: fine) and (any-hover: hover) and (forced-colors: none)')
  let pointer: { x: number, y: number } | undefined
  let aim = false
  let lockX = 0
  let lockY = 0
  let approach = 0
  let turn = 0
  let fade = 1
  let swing = 0
  let velocity = 0
  let roll = 0
  let momentum = 0
  let chainSwing = 0
  let frame = 0
  let previous = 0

  function paint() {
    const visible = fade < 1 && (!!pointer || approach > 0)
    key.toggleAttribute('data-visible', visible)
    key.toggleAttribute('data-pointer', visible && !!pointer)
    key.toggleAttribute('data-aim', visible && aim && !approach)
    if (!visible) return

    const align = aim ? 1 : approach
    const x = lockX + ((pointer?.x ?? lockX - 64) - lockX) * (1 - align)
    const y = lockY + ((pointer?.y ?? lockY + 54) - lockY) * (1 - align)
    const view = turn > 0 ? 40 + Math.round(23 * turn)
      : Math.max(0, Math.min(39, 20 + Math.round(roll * (1 - align))))
    const angle = 51 + 60 * Math.tanh(swing / 60) * (1 - align) + turn * 13
    key.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${1 - fade * 0.72})`
    key.style.opacity = String((pointer ? 1 : approach) * (1 - fade))
    sheet.style.translate = `${-(view % 8) * 12.5}% ${-Math.floor(view / 8) * 12.5}%`
    chain.style.top = `${ringY[view] / 256 * 100}%`
    chain.style.rotate = `${chainSwing * (1 - align) - 26 * turn}deg`
  }

  // Keep the point precise. The grip swings against the motion of the hand
  // and the chain trails a little behind the grip.
  function swingKey(now: number) {
    const dt = Math.min(1 / 30, Math.max(0, now - previous) / 1000)
    previous = now
    velocity = (velocity - 230 * swing * dt) * Math.exp(-15 * dt)
    swing += velocity * dt
    roll += (momentum - roll) * (1 - Math.exp(-28 * dt))
    momentum *= Math.exp(-9 * dt)
    chainSwing += (Math.tanh(swing / 55) * 35 - chainSwing) * (1 - Math.exp(-10 * dt))
    const moving = Math.abs(swing) + Math.abs(velocity) + Math.abs(roll) + Math.abs(momentum) + Math.abs(chainSwing)
    if (moving > 0.15 && pointer && !motion.matches && !signal.aborted) {
      frame = requestAnimationFrame(swingKey)
    } else {
      frame = swing = velocity = roll = momentum = chainSwing = 0
    }
    paint()
  }

  function hide() {
    pointer = undefined
    aim = false
    paint()
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !fine.matches) return hide()
    const target = event.target instanceof Element ? event.target : null
    if (target?.closest('.scroll-cue, .site-header, dialog')) return hide()
    pointer = { x: event.clientX, y: event.clientY }
    aim = !!target?.closest('.keyhole-button') && !motion.matches
    if (fade === 1) return
    if (!motion.matches && !aim && approach === 0) {
      velocity += 14 * (event.movementX - 0.78 * event.movementY)
      momentum += 0.14 * event.movementX + 0.2 * event.movementY
      if (!frame) {
        previous = performance.now()
        frame = requestAnimationFrame(swingKey)
      }
    }
    paint()
  }

  window.addEventListener('pointermove', move, { signal })
  window.addEventListener('pointercancel', hide, { signal })
  window.addEventListener('keydown', hide, { signal })
  window.addEventListener('blur', hide, { signal })
  document.documentElement.addEventListener('pointerleave', hide, { signal })
  signal.addEventListener('abort', () => cancelAnimationFrame(frame))

  return (x: number, y: number, enter: number, twist: number, exit: number) => {
    lockX = x
    lockY = y
    approach = enter
    turn = twist
    fade = exit
    paint()
  }
}
