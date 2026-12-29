import { useLayoutEffect, useRef, type ReactNode } from 'react'
import './Modal.css'

interface ModalProps {
  title: string
  header: ReactNode
  children: ReactNode
  onClose: () => void
}

export function Modal({ title, header, children, onClose }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  // Close before React removes the node so the browser can restore focus.
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      className="modal"
      ref={dialog}
      aria-label={title}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-panel">
        <div className="modal-surface">
          <div className="modal-header">
            {header}
            <button className="modal-close" onClick={onClose} aria-label="Close">
              <svg
                width="48%"
                viewBox="0 0 26 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M3 3l20 20M23 3 3 23" />
              </svg>
            </button>
          </div>
          {children}
        </div>
      </div>
    </dialog>
  )
}
