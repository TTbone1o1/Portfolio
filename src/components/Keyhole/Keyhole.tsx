import './Keyhole.css'

// The circle is centered at the origin with unit radius. The zoom follows it
// from the full-height mark in "HAM" to the live project behind the name.
const opening = 'M0 -1A1 1 0 0 1 .4 .917L1.08 2.32H-1.08L-.4 .917A1 1 0 0 1 0 -1Z'

export function Keyhole() {
  return (
    <a href="#work" className="keyhole-button" aria-label="Reveal all projects">
      a
      <svg aria-hidden="true" viewBox="-1.44 -1.06 2.88 3.44">
        <defs>
          <linearGradient id="lock-edge" x1="0" x2=".35" y1="0" y2="1">
            <stop stopColor="#fff6d7" />
            <stop offset=".34" stopColor="#b79158" />
            <stop offset=".56" stopColor="#fff6d7" />
            <stop offset=".8" stopColor="#957549" />
            <stop offset="1" stopColor="#ffedc4" />
          </linearGradient>
          <radialGradient id="lock-depth" cx=".5" cy=".3" r=".73">
            <stop stopColor="#4b3218" />
            <stop offset=".6" stopColor="#181006" />
            <stop offset="1" stopColor="#080603" />
          </radialGradient>
          <clipPath id="keyhole-clip">
            <path d={opening} />
          </clipPath>
        </defs>
        <path className="keyhole-shape" d={opening} fill="url(#lock-depth)"
          stroke="url(#lock-edge)" strokeWidth=".115" strokeLinejoin="round" />
      </svg>
    </a>
  )
}
