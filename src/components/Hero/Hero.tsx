import { formatCount, projects } from '../../content/portfolio'
import { Arrow } from '../Arrow/Arrow'
import './Hero.css'

export function Hero() {
  return (
    <section className="hero page-width" aria-labelledby="intro">
      <h1 id="intro" className="display-type">
        <span>I make</span> apps.
      </h1>
      <div className="hero-meta">
        <p>
          App developer <span>/</span> Web developer
        </p>
        <a href="#work" className="eyebrow">
          Selected work <span>({formatCount(projects.length)})</span>
          <Arrow direction="down" />
        </a>
      </div>
    </section>
  )
}
