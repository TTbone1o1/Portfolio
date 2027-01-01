import { type Ref, useEffect, useLayoutEffect, useState } from 'react'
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
  keyRef: Ref<HTMLDivElement>
  isAbout: boolean
  dialogOpen: boolean
}

export function ProjectCursor({ keyRef, isAbout, dialogOpen }: ProjectCursorProps) {
  const [cursor] = useState(() => {
    const element = document.createElement('span')
    element.className = 'project-cursor'
    element.setAttribute('aria-hidden', 'true')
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
    let keepKey = false

    function hide() {
      cursor.removeAttribute('data-mouse')
      portrait = null
      keepKey = false
      setActive(undefined)
    }

    function fitHat() {
      if (portrait) cursor.style.setProperty('--portrait-width', `${portrait.clientWidth}px`)
    }

    function updateIcon(target: Element | null, fromPointer = false) {
      // The reveal can put the first project under a stationary key. Wait
      // for pointer input there, or a scroll to another project, to swap icons.
      const stage = target?.closest('.entrance-stage')
      if (stage?.hasAttribute('data-lock')) keepKey = true
      else if (!stage || fromPointer) keepKey = false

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

      const panel = target?.closest<HTMLElement>('[data-cursor-app]')
      setActive(control || keepKey ? undefined : panel?.dataset.cursorApp)
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return hide()
      x = Math.round(event.clientX)
      y = Math.round(event.clientY)
      cursor.style.setProperty('--x', `${x}px`)
      cursor.style.setProperty('--y', `${y}px`)
      cursor.toggleAttribute('data-mouse', true)
      if (event.target instanceof Element) updateIcon(event.target, true)
    }

    // A reveal or a scroll can change the project beneath a stationary mouse.
    function refresh() {
      if (frame || !cursor.hasAttribute('data-mouse')) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (cursor.hasAttribute('data-mouse')) updateIcon(document.elementFromPoint(x, y))
      })
    }

    const controller = new AbortController()
    const { signal } = controller
    window.addEventListener('pointermove', move, { signal })
    window.addEventListener('pointerdown', move, { signal })
    window.addEventListener('pointerover', refresh, { signal })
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
      <KeyCursor keyRef={keyRef} />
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
