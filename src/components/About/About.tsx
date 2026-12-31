import { profile } from '../../content/portfolio'
import { Signature } from '../Signature/Signature'
import './About.css'

export function About() {
  return (
    <section id="about" className="about page-width" aria-labelledby="bio-heading" tabIndex={-1}>
      <div className="about-copy">
        <h1 id="bio-heading">{profile.introduction}</h1>
        {profile.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        <Signature />
      </div>
      <img
        className="about-portrait"
        data-cursor-hat
        draggable={false}
        src="/abraham-may.jpg"
        width="1536"
        height="2048"
        alt="Abraham May with an iced coffee at a café"
      />
    </section>
  )
}
