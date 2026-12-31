import { formatCount, profile, projects } from '../../content/portfolio'
import { Arrow } from '../Arrow/Arrow'
import './Hero.css'

const descriptions = {
  signature: 'App developer / Web developer',
  type: 'I make apps for iOS and the web.',
  studio: `${profile.currentJob.title} at\u00a0${profile.currentJob.company}`,
}

export function Hero({ design }: { design: keyof typeof descriptions }) {
  const [firstName, lastName] = profile.name.split(' ')

  return (
    <section className="hero page-width" aria-labelledby="intro">
      <h1 id="intro" className="display-type" aria-label={profile.name}>
        <span>{firstName}</span> <span>{lastName}</span>
      </h1>
      <div className="hero-meta">
        <p>{descriptions[design]}</p>
        <a href="#work" className="eyebrow">
          Selected work <span>({formatCount(projects.length)})</span>
          <Arrow direction="down" />
        </a>
      </div>
    </section>
  )
}
