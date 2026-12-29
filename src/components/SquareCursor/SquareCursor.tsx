import { useEffect, useLayoutEffect, useState } from 'react'
import './SquareCursor.css'

export function SquareCursor({ dialogOpen }: { dialogOpen: boolean }) {
  const [square] = useState(() => {
    const element = document.createElement('span')
    element.className = 'square-cursor'
    element.setAttribute('aria-hidden', 'true')
    element.hidden = true
    return element
  })

  // A native modal paints above every z-index in the document.
  useLayoutEffect(() => {
    const host = dialogOpen ? document.querySelector('dialog[open]') : document.body
    host?.append(square)
    return () => square.remove()
  }, [dialogOpen, square])

  useEffect(() => {
    function hide() {
      square.hidden = true
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return hide()
      const x = Math.round(event.clientX)
      const y = Math.round(event.clientY)
      square.style.transform = `translate(${x}px, ${y}px)`
      if (square.hidden) square.hidden = false
    }

    const controller = new AbortController()
    const { signal } = controller
    window.addEventListener('pointermove', move, { signal })
    window.addEventListener('pointerdown', move, { signal })
    document.documentElement.addEventListener('pointerleave', hide, { signal })
    window.addEventListener('pointercancel', hide, { signal })
    window.addEventListener('keydown', hide, { signal })
    window.addEventListener('blur', hide, { signal })
    return () => controller.abort()
  }, [square])

  return null
}
