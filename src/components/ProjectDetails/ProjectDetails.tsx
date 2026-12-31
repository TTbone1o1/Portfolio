import type { Project } from '../../content/portfolio'
import { revealOnView } from '../../revealOnView'
import { Arrow } from '../Arrow/Arrow'
import { ProjectPreview } from '../ProjectPreview/ProjectPreview'
import './ProjectDetails.css'

export function ProjectDetails({ project }: { project: Project }) {
  const technologies =
    project.platform === 'iOS' ? [project.platform, ...project.technologies] : project.technologies

  return (
    <div className="project-surface">
      <div className="page-width detail-inner">
        <div className="detail-body" data-platform={project.platform}>
          <div className="detail-copy">
            <h2 className="display-type" data-long={project.name.length > 7}>
              {project.name}
            </h2>
            <h3>{project.headline}</h3>
            <p>{project.description}</p>
            <div className="detail-bottom">
              <ul aria-label="Built with">
                {technologies.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
              {project.url ? (
                <a className="text-link" href={project.url} target="_blank" rel="noreferrer">
                  {project.category} <Arrow direction="outward" />
                </a>
              ) : (
                <span>{project.category}</span>
              )}
            </div>
          </div>
          <div ref={revealOnView} className="detail-art">
            <ProjectPreview project={project} />
          </div>
        </div>
      </div>
    </div>
  )
}
