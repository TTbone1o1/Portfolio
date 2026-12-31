type LockState = 'locked' | 'opening' | 'open'

// Keep the first gesture local to the lock. Once open, scrolling is native
// again until the visitor returns all the way to the beginning.
export function bindLock(stage: HTMLElement, unlock: () => void, hint: () => void, signal: AbortSignal) {
  const hero = stage.querySelector<HTMLElement>('.hero')!
  const button = stage.querySelector<HTMLElement>('.keyhole-button')!
  let state: LockState = 'open'
  let touch: { y: number, onLock: boolean } | undefined

  function onLock(target: EventTarget | null) {
    return target instanceof Node && button.contains(target)
  }

  function scroll(event: WheelEvent) {
    if (state === 'open' || event.ctrlKey || event.metaKey || !event.deltaY) return
    event.preventDefault()
    if (state === 'opening' || event.deltaY < 0) return
    // Trackpads can keep the initial wheel target throughout a gesture.
    if (onLock(document.elementFromPoint(event.clientX, event.clientY))) unlock()
    else hint()
  }

  window.addEventListener('touchstart', event => {
    const first = event.touches[0]
    touch = state === 'locked' && event.touches.length === 1
      ? { y: first.clientY, onLock: onLock(first.target) }
      : undefined
  }, { signal, passive: true })
  window.addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1 || touch.y - event.touches[0].clientY < 12) return
    if (touch.onLock) unlock()
    else hint()
    touch = undefined
  }, { signal, passive: true })

  button.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    unlock()
  }, { signal })

  window.addEventListener('keydown', event => {
    if (state === 'open' || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (event.key === ' ' && event.target instanceof Element && event.target.closest('.font-switch')) return
    if (![' ', 'ArrowDown', 'PageDown', 'End'].includes(event.key)) return
    event.preventDefault()
    if (state === 'opening' || event.repeat) return
    if (onLock(event.target)) unlock()
    else {
      hint()
      button.focus({ preventScroll: true })
    }
  }, { signal })

  return (next: LockState) => {
    if (next === state) return
    touch = undefined
    state = next
    hero.inert = state === 'opening'
    if (state === 'open') {
      stage.removeAttribute('data-lock')
      window.removeEventListener('wheel', scroll)
    } else {
      stage.dataset.lock = state
      window.addEventListener('wheel', scroll, { signal, passive: false })
    }
  }
}
