import { useEffect, useState } from 'react'
import { profile } from '../../content/portfolio'
import { Keyhole } from '../Keyhole/Keyhole'
import './Hero.css'

const fonts = ['Inter', 'Cinzel', 'Anton', 'Bodoni Moda', 'Orbitron'] as const
const [firstName, lastName] = profile.name.split(' ')
const lastA = firstName.toLowerCase().lastIndexOf('a')

export function Hero() {
  const [index, setIndex] = useState(0)
  const font = fonts[index]

  useEffect(() => {
    // Warm the next face so the keyhole doesn't move twice on the first tap.
    const next = fonts[(index + 1) % fonts.length]
    void document.fonts.load(`1em "${next}"`).catch(() => {})
  }, [index])

  return (
    <section className="hero" aria-labelledby="intro" data-font={font}>
      <h1 id="intro" className="display-type" aria-label={profile.name}>
        <span>
          <button
            type="button"
            className="font-switch"
            aria-label={`Change name font, ${font}, ${index + 1} of ${fonts.length}`}
            onClick={() => setIndex(current => (current + 1) % fonts.length)}
          >
            {firstName[0]}
          </button>
          {lastA <= 0 ? firstName.slice(1) : (
            <>
              {firstName.slice(1, lastA)}
              <Keyhole />
              {firstName.slice(lastA + 1)}
            </>
          )}
        </span>{' '}
        <span>{lastName}</span>
      </h1>
    </section>
  )
}
