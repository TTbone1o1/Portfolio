import { profile, profilePages, type ProfilePage } from '../../content/portfolio'
import './Header.css'

export function Header({ onSelect }: { onSelect: (page: ProfilePage) => void }) {
  return (
    <header className="site-header">
      <div className="header-inner page-width">
        <a className="brand" href="#top" aria-label={`${profile.name} home`}>
          <span className="brand-mark display-type">AM</span>
          <span className="brand-name">{profile.name}</span>
        </a>
        <nav aria-label="Main">
          <a className="text-link" href="#work" aria-current="page">
            Work
          </a>
          {profilePages.map((page) => (
            <button
              key={page}
              className="text-link"
              onClick={() => onSelect(page)}
              aria-haspopup="dialog"
            >
              {page}
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}
