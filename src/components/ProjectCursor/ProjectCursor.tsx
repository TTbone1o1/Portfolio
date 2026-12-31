import { useEffect, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { projectIconPath, projects } from '../../content/portfolio'
import { KeyCursor } from '../KeyCursor/KeyCursor'
import './ProjectCursor.css'

const apps = projects.filter(project => project.platform === 'iOS')

export function ProjectCursor({ dialogOpen }: { dialogOpen: boolean }) {
  const [cursor] = useState(() => {
    const element = document.createElement('span')
    element.className = 'project-cursor'
    element.setAttribute('aria-hidden', 'true')
    element.hidden = true
    return element
  })
  const [active, setActive] = useState<string>()

  // Native dialogs paint above every z-index in the document.
  useLayoutEffect(() => {
    const host = dialogOpen ? document.querySelector('dialog[open]') : document.body
    host?.append(cursor)
    return () => cursor.remove()
  }, [dialogOpen, cursor])

  useEffect(() => {
    let x = 0
    let y = 0
    let frame = 0

    function hide() {
      cursor.hidden = true
      setActive(undefined)
    }

    function updateIcon(target: Element | null) {
      const control = target?.closest('button, input, a')
      if (target?.closest('.hero') && (!control || control.matches('.keyhole-button'))) {
        setActive('key')
        return
      }

      // Keep the small, precise square over navigation and playback controls.
      const panel = target?.closest<HTMLElement>('[data-cursor-app]')
      setActive(control ? undefined : panel?.dataset.cursorApp)
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return hide()
      x = Math.round(event.clientX)
      y = Math.round(event.clientY)
      cursor.style.setProperty('--x', `${x}px`)
      cursor.style.setProperty('--y', `${y}px`)
      if (cursor.hidden) cursor.hidden = false
      if (event.target instanceof Element) updateIcon(event.target)
    }

    // A reveal or a scroll can change the project beneath a stationary mouse.
    function refresh() {
      if (frame || cursor.hidden) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!cursor.hidden) updateIcon(document.elementFromPoint(x, y))
      })
    }

    const controller = new AbortController()
    const { signal } = controller
    window.addEventListener('pointermove', move, { signal })
    window.addEventListener('pointerdown', move, { signal })
    window.addEventListener('click', refresh, { signal })
    window.addEventListener('scroll', refresh, { signal })
    window.addEventListener('resize', refresh, { signal })
    document.documentElement.addEventListener('pointerleave', hide, { signal })
    window.addEventListener('pointercancel', hide, { signal })
    window.addEventListener('keydown', hide, { signal })
    window.addEventListener('blur', hide, { signal })
    return () => {
      cancelAnimationFrame(frame)
      controller.abort()
    }
  }, [cursor])

  return createPortal(
    <>
      <span className="cursor-square" />
      {!dialogOpen && active === 'key' && <KeyCursor />}
      {apps.map(app => (
        <img
          key={app.id}
          className="cursor-app"
          src={projectIconPath(app)}
          alt=""
          data-active={!dialogOpen && active === app.id}
          onLoad={event => { event.currentTarget.dataset.ready = 'true' }}
        />
      ))}
    </>,
    cursor,
  )
}
