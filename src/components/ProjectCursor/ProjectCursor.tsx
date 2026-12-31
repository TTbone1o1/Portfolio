import { useEffect, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { projectIconPath, projects } from '../../content/portfolio'
import { KeyCursor } from '../KeyCursor/KeyCursor'
import crochetHats from './crochet-hats.webp'
import './ProjectCursor.css'

const apps = projects
  .filter(project => project.platform === 'iOS')
  .map(app => ({ id: app.id, src: projectIconPath(app), className: 'cursor-app' }))

const hats = [
  { id: 'straw', src: crochetHats, className: 'cursor-hat straw' },
  { id: 'sorcerer', src: crochetHats, className: 'cursor-hat sorcerer' },
]

interface ProjectCursorProps {
  isAbout: boolean
  dialogOpen: boolean
}

export function ProjectCursor({ isAbout, dialogOpen }: ProjectCursorProps) {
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
    let portrait: Element | null = null

    function hide() {
      cursor.hidden = true
      portrait = null
      setActive(undefined)
    }

    function fitHat() {
      if (portrait) cursor.style.setProperty('--portrait-width', `${portrait.clientWidth}px`)
    }

    function updateIcon(target: Element | null) {
      if (target?.hasAttribute('data-cursor-hat')) {
        // Pick once per entry, including when the photo scrolls under the mouse.
        if (target !== portrait) {
          portrait = target
          fitHat()
          setActive(hats[Math.floor(Math.random() * hats.length)].id)
        }
        return
      }
      portrait = null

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
    window.addEventListener('resize', fitHat, { signal })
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
      {(isAbout ? hats : apps).map(icon => (
        <img
          key={icon.id}
          className={`cursor-icon ${icon.className}`}
          src={icon.src}
          alt=""
          data-active={!dialogOpen && active === icon.id}
          onLoad={event => { event.currentTarget.dataset.ready = 'true' }}
        />
      ))}
    </>,
    cursor,
  )
}
