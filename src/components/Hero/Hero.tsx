import { formatCount, profile, projects } from '../../content/portfolio'
import { Arrow } from '../Arrow/Arrow'
import { Keyhole } from '../Keyhole/Keyhole'
import './Hero.css'

const descriptions = {
  signature: 'App developer / Web developer',
  type: 'I make apps for iOS and the web.',
  studio: `${profile.currentJob.title} at\u00a0${profile.currentJob.company}`,
}

export type IntroDesign = keyof typeof descriptions

export function Hero({ design }: { design: IntroDesign }) {
  const [firstName, lastName] = profile.name.split(' ')
  const lastA = firstName.toLowerCase().lastIndexOf('a')

  return (
    <section className="hero page-width" aria-labelledby="intro">
      <h1 id="intro" className="display-type" aria-label={profile.name}>
        <span>
          {lastA < 0 ? firstName : (
            <>
              {firstName.slice(0, lastA)}
              <Keyhole design={design} />
              {firstName.slice(lastA + 1)}
            </>
          )}
        </span>{' '}
        <span>{lastName}</span>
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
