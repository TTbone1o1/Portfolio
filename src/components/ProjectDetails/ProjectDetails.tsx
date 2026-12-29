import { useEffect, useRef, useState } from 'react'
import type { Project } from '../../content/portfolio'
import { Arrow } from '../Arrow/Arrow'
import { ProjectPreview } from '../ProjectPreview/ProjectPreview'
import './ProjectDetails.css'

interface ProjectDetailsProps {
  project: Project
  isEntry: boolean
}

export function ProjectDetails({ project, isEntry }: ProjectDetailsProps) {
  const panel = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(isEntry || !('IntersectionObserver' in window))

  useEffect(() => {
    // Observe the full article. The clipped panel has zero width before its wipe.
    const article = panel.current?.closest('article')
    if (!article || visible) return

    const observer = new IntersectionObserver(
      ([item]) => {
        if (!item.isIntersecting) return
        setVisible(true)
      },
      { rootMargin: '0px 0px -112px' },
    )

    observer.observe(article)
    return () => observer.disconnect()
  }, [visible])

  const technologies =
    project.platform === 'iOS' ? [project.platform, ...project.technologies] : project.technologies

  return (
    <div className="project-surface" ref={panel} data-revealed={visible}>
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
          <div className="detail-art">
            <ProjectPreview project={project} />
          </div>
        </div>
      </div>
    </div>
  )
}
