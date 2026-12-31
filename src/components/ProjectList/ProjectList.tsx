import { formatCount, projects } from '../../content/portfolio'
import { revealOnView } from '../../revealOnView'
import { Hero } from '../Hero/Hero'
import { KeyCursor } from '../KeyCursor/KeyCursor'
import { animateKeyhole } from '../Keyhole/animateKeyhole'
import { ProjectDetails } from '../ProjectDetails/ProjectDetails'
import './ProjectList.css'

export function ProjectList() {
  const [first, ...rest] = projects.map((project, index) => (
    <article
      key={project.id}
      className="project"
      ref={index === 0 ? undefined : revealOnView}
      data-cursor-app={project.platform === 'iOS' ? project.id : undefined}
      aria-label={project.name}
    >
      <div className="project-index page-width" aria-hidden="true">
        {formatCount(index + 1)} <span>/ {formatCount(projects.length)}</span>
      </div>
      <ProjectDetails project={project} />
    </article>
  ))

  return (
    <section id="work" className="project-list" aria-label="Selected work">
      <div className="entrance" ref={animateKeyhole}>
        <div className="entrance-stage">
          <Hero />
          {first}
          <KeyCursor />
        </div>
      </div>
      {rest}
    </section>
  )
}
