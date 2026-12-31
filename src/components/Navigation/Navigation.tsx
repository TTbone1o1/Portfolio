import { profile } from '../../content/portfolio'
import './Navigation.css'

export interface NavigationProps {
  isAbout: boolean
  onContact: () => void
}

export function Navigation({ isAbout, onContact, label }: NavigationProps & { label: string }) {
  return (
    <nav className="navigation" aria-label={label}>
      <a href={isAbout ? '#top' : '#work'} aria-current={!isAbout ? 'page' : undefined}>
        <span>Work</span>
      </a>
      <a href="#about" aria-current={isAbout ? 'page' : undefined}>
        <span>About</span>
      </a>
      <button type="button" onClick={onContact} aria-haspopup="dialog">
        <span>Contact</span>
      </button>
      <a href={profile.resumeUrl} type="application/pdf" target="_blank" rel="noopener noreferrer">
        <span>Resume</span>
      </a>
    </nav>
  )
}
