import './Keyhole.css'

// The circle is centered at the origin with unit radius. The zoom follows it
// from the full-height mark in "HAM" to the live project behind the name.
const opening = 'M0 -1A1 1 0 0 1 .4 .917L1.08 2.32H-1.08L-.4 .917A1 1 0 0 1 0 -1Z'

export function Keyhole() {
  return (
    <a href="#work" className="keyhole-button" aria-label="Reveal all projects">
      a
      <svg aria-hidden="true" viewBox="-1.44 -1 2.88 3.32">
        <path className="keyhole-shape" d={opening} fill="currentColor" />
        <defs>
          <clipPath id="keyhole-clip">
            <path d={opening} />
          </clipPath>
        </defs>
      </svg>
    </a>
  )
}
