import { profile } from '../../content/portfolio'
import { Arrow } from '../Arrow/Arrow'
import './ContactLinks.css'

export function ContactLinks() {
  return (
    <address className="contact-links">
      <a className="text-link" href={`mailto:${profile.email}`}>{profile.email}</a>
      <a className="text-link" href={`tel:+1${profile.phone.replace(/\D/g, '')}`}>{profile.phone}</a>
      <a className="text-link" href={profile.linkedin} target="_blank" rel="noreferrer">
        LinkedIn <Arrow direction="outward" />
      </a>
      <a className="text-link" href={profile.github} target="_blank" rel="noreferrer">
        GitHub <Arrow direction="outward" />
      </a>
    </address>
  )
}
