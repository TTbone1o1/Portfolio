import { profile } from '../../content/portfolio'
import { Arrow } from '../Arrow/Arrow'
import { Keyhole } from '../Keyhole/Keyhole'
import './Hero.css'

export function Hero() {
  const [firstName, lastName] = profile.name.split(' ')
  const lastA = firstName.toLowerCase().lastIndexOf('a')

  return (
    <section className="hero" aria-labelledby="intro">
      <h1 id="intro" className="display-type" aria-label={profile.name}>
        <span>
          {lastA < 0 ? firstName : (
            <>
              {firstName.slice(0, lastA)}
              <Keyhole />
              {firstName.slice(lastA + 1)}
            </>
          )}
        </span>{' '}
        <span>{lastName}</span>
      </h1>
      <button type="button" className="scroll-cue" aria-label="Show how to unlock the projects">
        <Arrow direction="down" />
      </button>
    </section>
  )
}
