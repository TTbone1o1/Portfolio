import { useState } from 'react'
import { formatCount, projects } from '../../content/portfolio'
import { revealOnView } from '../../revealOnView'
import { Keyhole } from '../Keyhole/Keyhole'
import { ProjectDetails } from '../ProjectDetails/ProjectDetails'
import './ProjectList.css'

function focusFirstProject(article: HTMLElement | null) {
  if (!article) return
  article.focus({ preventScroll: true })
  article.scrollIntoView({ block: 'start' })
}

export function ProjectList() {
  const [unlocked, setUnlocked] = useState(false)

  return (
    <section id="work" className="project-list" aria-label="Selected work">
      {unlocked ? (
        projects.map((project, index) => {
          const isFirst = index === 0
          return (
            <article
              key={project.id}
              className="project"
              ref={isFirst ? focusFirstProject : revealOnView}
              tabIndex={isFirst ? -1 : undefined}
              data-cursor-app={project.platform === 'iOS' ? project.id : undefined}
              aria-label={project.name}
            >
              <div className="project-index page-width" aria-hidden="true">
                {formatCount(index + 1)} <span>/ {formatCount(projects.length)}</span>
              </div>
              {isFirst && <Keyhole opening />}
              <ProjectDetails project={project} />
            </article>
          )
        })
      ) : (
        <div className="project-locked page-width">
          <button type="button" className="keyhole-button" onClick={() => setUnlocked(true)}>
            <Keyhole />
            <span>Reveal all projects</span>
          </button>
        </div>
      )}
    </section>
  )
}
