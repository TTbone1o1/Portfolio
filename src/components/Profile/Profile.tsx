import { profile, projects, type ProfilePage } from '../../content/portfolio'
import { Arrow } from '../Arrow/Arrow'
import { ProjectIcon } from '../ProjectIcon/ProjectIcon'
import { Modal } from '../Modal/Modal'
import './Profile.css'

interface ProfileProps {
  page: ProfilePage
  onClose: () => void
}

export function Profile({ page, onClose }: ProfileProps) {
  return (
    <Modal title={page} header={<span className="eyebrow">{page}</span>} onClose={onClose}>
      <div className="profile">
        <h2 className="display-type">{page === 'Contact' ? 'Get in touch.' : profile.name}</h2>
        {page === 'About' && profile.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {page === 'Résumé' && (
          <>
            <p>
              {profile.role} · {profile.platforms}
              <br />
              {profile.skills.join(' / ')}
            </p>
            <h3 className="eyebrow">Selected projects</h3>
            <ul>
              {projects.map((project) => (
                <li key={project.id}>
                  <ProjectIcon project={project} />
                  <strong>{project.name}</strong>
                  <span>{project.summary}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {page === 'Contact' && (
          <>
            <p>Have a project in mind? Send me a message on LinkedIn.</p>
            {profile.email && (
              <a className="text-link" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            )}
            {profile.phone && (
              <a className="text-link" href={`tel:${profile.phone}`}>
                {profile.phone}
              </a>
            )}
          </>
        )}
        <div className="profile-links">
          {page === 'Résumé' && profile.resumeUrl && (
            <a className="text-link" href={profile.resumeUrl} download>
              Download résumé <Arrow direction="down" />
            </a>
          )}
          <a className="text-link" href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <Arrow direction="outward" />
          </a>
          <a className="text-link" href={profile.github} target="_blank" rel="noreferrer">
            GitHub <Arrow direction="outward" />
          </a>
        </div>
      </div>
    </Modal>
  )
}
