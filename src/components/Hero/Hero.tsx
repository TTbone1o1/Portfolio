import { useEffect, useState } from 'react'
import { profile } from '../../content/portfolio'
import { nameFonts } from '../../intro'
import { Keyhole } from '../Keyhole/Keyhole'
import './Hero.css'

const [firstName, lastName] = profile.name.split(' ')
const lastA = firstName.toLowerCase().lastIndexOf('a')

export function Hero() {
  const [index, setIndex] = useState(0)
  const font = nameFonts[index]

  useEffect(() => {
    // Warm the next face so the keyhole doesn't move twice on the first tap.
    const next = nameFonts[(index + 1) % nameFonts.length]
    void document.fonts.load(`1em "${next}"`).catch(() => {})
  }, [index])

  return (
    <section className="hero" aria-labelledby="intro" data-font={font}>
      <h1 id="intro" className="display-type" aria-label={profile.name}>
        <span>
          <button
            type="button"
            className="font-switch engraving"
            aria-label={`Change name font, ${font}, ${index + 1} of ${nameFonts.length}`}
            onClick={() => setIndex(current => (current + 1) % nameFonts.length)}
          >
            {firstName[0]}
          </button>
          {lastA <= 0 ? firstName.slice(1) : (
            <>
              <span className="engraving">{firstName.slice(1, lastA)}</span>
              <Keyhole />
              <span className="engraving">{firstName.slice(lastA + 1)}</span>
            </>
          )}
        </span>{' '}
        <span><span className="engraving">{lastName}</span></span>
      </h1>
    </section>
  )
}
