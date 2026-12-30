import { profile } from '../../content/portfolio'
import './Experience.css'

export function Experience() {
  const { company, title, location } = profile.currentJob

  return (
    <dl id="experience" className="experience">
      <div>
        <dt>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path fillRule="evenodd" d="M9 2a3 3 0 0 0-3 3v2H4a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h16a3 3 0 0 0 3-3v-9a3 3 0 0 0-3-3h-2V5a3 3 0 0 0-3-3H9Zm0 3h6v2H9V5Z" />
          </svg>
          Current Role
        </dt>
        <dd>{title} at {company}</dd>
      </div>
      <div>
        <dt>
          <svg aria-hidden="true" viewBox="0 0 16 24">
            <path fillRule="evenodd" d="M8 1a8 8 0 0 0-8 8c0 4 4.5 11 6.6 13.4a1.85 1.85 0 0 0 2.8 0C11.5 20 16 13 16 9a8 8 0 0 0-8-8Zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
          </svg>
          Location
        </dt>
        <dd>{location}</dd>
      </div>
    </dl>
  )
}
