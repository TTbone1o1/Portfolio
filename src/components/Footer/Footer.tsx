import { profile } from '../../content/portfolio'
import './Footer.css'

export function Footer() {
  return (
    <footer className="site-footer page-width">
      <ul aria-label="Technologies">
        {profile.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
      <a href="#top" className="text-link" aria-label="Back to top">
        {profile.name}
      </a>
    </footer>
  )
}
