import { useLayoutEffect, useRef, useState } from 'react'
import { formatCount, projects } from '../../content/portfolio'
import { Keyhole } from '../Keyhole/Keyhole'
import { ProjectDetails } from '../ProjectDetails/ProjectDetails'
import './ProjectList.css'

export function ProjectList() {
  const [entry, setEntry] = useState<{ id: string; top: number } | null>(null)
  const selected = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const article = selected.current
    if (!article || !entry) return

    // Keep the selected project in place if earlier previews grow taller on mobile.
    const shift = article.getBoundingClientRect().top - entry.top
    if (shift) window.scrollBy({ top: shift, behavior: 'instant' })
    article.focus({ preventScroll: true })
  }, [entry])

  return (
    <section id="work" aria-label="Selected work">
      {projects.map((project, index) => {
        const isEntry = entry?.id === project.id
        return (
          <article
            key={project.id}
            ref={isEntry ? selected : null}
            className={isEntry ? 'project unlocked' : 'project'}
            tabIndex={isEntry ? -1 : undefined}
            data-cursor-app={entry && project.platform === 'iOS' ? project.id : undefined}
            aria-label={entry ? project.name : `Project ${index + 1}`}
          >
            <div className="project-index page-width" aria-hidden="true">
              <Keyhole />
              {formatCount(index + 1)} <span>/ {formatCount(projects.length)}</span>
            </div>
            {isEntry && <Keyhole opening />}
            {entry ? (
              <ProjectDetails project={project} isEntry={isEntry} />
            ) : (
              <div className="project-locked page-width">
                <button
                  type="button"
                  className="keyhole-button"
                  aria-label={`Click to reveal project ${index + 1} of ${projects.length}`}
                  onClick={(event) => {
                    const article = event.currentTarget.closest('article')
                    if (article) setEntry({ id: project.id, top: article.getBoundingClientRect().top })
                  }}
                >
                  <Keyhole />
                  <span>Click to reveal</span>
                </button>
              </div>
            )}
          </article>
        )
      })}
    </section>
  )
}
