import { profile } from '../../content/portfolio'
import { revealOnView } from '../../revealOnView'
import { ContactLinks } from '../ContactLinks/ContactLinks'
import { Experience } from '../Experience/Experience'
import { Navigation, type NavigationProps } from '../Navigation/Navigation'
import './Footer.css'

export function Footer(navigation: NavigationProps) {
  const { heading, work, about } = profile.footer

  return (
    <footer ref={revealOnView} className="site-footer page-width">
      {!navigation.isAbout && <Experience />}
      <div className="footer-links">
        <div className="footer-note">
          <h2>{heading}</h2>
          <p>{navigation.isAbout ? about : work}</p>
          <small>
            © <a className="text-link" href="#top" aria-label="Back to top">{profile.name}</a>, 2026
          </small>
        </div>
        <div>
          <h2 className="eyebrow">Contact</h2>
          <ContactLinks />
        </div>
        <div>
          <h2 className="eyebrow">Navigation</h2>
          <Navigation {...navigation} label="Footer" />
        </div>
      </div>
    </footer>
  )
}
