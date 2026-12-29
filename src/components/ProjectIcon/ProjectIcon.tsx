import { projectIconPath, type Project } from '../../content/portfolio'
import './ProjectIcon.css'

export function ProjectIcon({ project }: { project: Project }) {
  if (project.id === 'crosi') {
    return (
      <span className="project-icon crosi-icon display-type" aria-hidden="true">
        C
      </span>
    )
  }

  return <img className="project-icon" src={projectIconPath(project)} alt="" />
}
