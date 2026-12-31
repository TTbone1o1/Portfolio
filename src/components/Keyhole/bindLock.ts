import { createLightGuide } from '../LightGuide/createLightGuide'

type LockState = 'locked' | 'opening' | 'open'

// Keep the first gesture local to the lock. Once open, scrolling is native
// again until the visitor returns all the way to the beginning.
export function bindLock(stage: HTMLElement, hole: SVGPathElement, unlock: () => void, signal: AbortSignal) {
  const button = stage.querySelector<HTMLElement>('.keyhole-button')!
  const cue = stage.querySelector<HTMLElement>('.scroll-cue')!
  const light = createLightGuide(stage.querySelector<HTMLElement>('.light-guide')!, hole, signal)
  let state: LockState = 'open'
  let touch: { x: number, y: number, onLock: boolean } | undefined

  function onLock(target: EventTarget | null) {
    return target instanceof Node && button.contains(target)
  }

  function scroll(event: WheelEvent) {
    if (state === 'open' || event.ctrlKey || event.metaKey || !event.deltaY) return
    event.preventDefault()
    if (state === 'opening' || event.deltaY < 0) return
    // Trackpads can keep the initial wheel target throughout a gesture.
    if (onLock(document.elementFromPoint(event.clientX, event.clientY))) unlock()
    else light.hint(event.clientX, event.clientY)
  }

  window.addEventListener('pointermove', event => {
    if (state !== 'locked' || event.pointerType !== 'mouse') return
    if (onLock(event.target)) light.hide()
    else light.trace(event.clientX, event.clientY)
  }, { signal })
  window.addEventListener('touchstart', event => {
    const first = event.touches[0]
    touch = state === 'locked' && event.touches.length === 1
      ? { x: first.clientX, y: first.clientY, onLock: onLock(first.target) }
      : undefined
  }, { signal, passive: true })
  window.addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1 || touch.y - event.touches[0].clientY < 12) return
    if (touch.onLock) unlock()
    else light.hint(touch.x, touch.y)
    touch = undefined
  }, { signal, passive: true })

  button.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    unlock()
  }, { signal })

  function showDirection() {
    if (state !== 'locked') return
    const rect = cue.getBoundingClientRect()
    light.hint(rect.x + rect.width / 2, rect.y + rect.height / 2)
  }
  cue.addEventListener('click', showDirection, { signal })
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') light.hide()
    if (state === 'open' || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (![' ', 'ArrowDown', 'PageDown', 'End'].includes(event.key)) return
    event.preventDefault()
    if (state === 'opening' || event.repeat) return
    if (onLock(event.target)) unlock()
    else {
      showDirection()
      button.focus({ preventScroll: true })
    }
  }, { signal })

  return (next: LockState, cx: number, cy: number, radius = 0, progress = 0) => {
    if (next !== state) {
      light.hide()
      touch = undefined
      state = next
      if (state === 'open') {
        stage.removeAttribute('data-lock')
        window.removeEventListener('wheel', scroll)
      } else {
        stage.dataset.lock = state
        window.addEventListener('wheel', scroll, { signal, passive: false })
      }
    }
    light.position(cx, cy, radius, progress)
  }
}
