import { formatCount, projects } from '../../content/portfolio'
import { revealOnView } from '../../revealOnView'
import { Hero, type IntroDesign } from '../Hero/Hero'
import { animateKeyhole } from '../Keyhole/animateKeyhole'
import { ProjectDetails } from '../ProjectDetails/ProjectDetails'
import './ProjectList.css'

export function ProjectList({ design }: { design: IntroDesign }) {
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
          <Hero design={design} />
          {first}
        </div>
      </div>
      {rest}
    </section>
  )
}
