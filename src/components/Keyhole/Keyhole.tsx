import './Keyhole.css'

// Match the cap height, weight and slant of each of the three name treatments.
const glyphs = {
  signature: {
    width: 103,
    outline: 'M0 100 49 0H86L103 100H73L70 81H40L30 100Z',
    placement: 'translate(59 34) scale(17)',
  },
  type: {
    width: 86,
    outline: 'M2 27Q10 0 45 0Q85 0 85 35V98H65V85Q56 100 33 100Q0 100 0 71Q0 39 64 38V34Q64 16 44 16Q25 16 22 32Z',
    placement: 'translate(40 58) scale(14)',
  },
  studio: {
    width: 112,
    outline: 'M0 57C0 24 22 0 53 0Q74 0 85 14L87 3H112L96 100H68L69 91Q57 102 38 102Q0 102 0 57Z',
    placement: 'translate(54 38) scale(19)',
  },
}

// The same path draws the counter and clips the first project. Its circle has
// unit radius and is centered at the origin so the zoom stays inside the letter.
const opening = 'M0 -1A1 1 0 0 1 .38 .925L.7 2.39H-.7L-.38 .925A1 1 0 0 1 0 -1Z'

export function Keyhole({ design }: { design: keyof typeof glyphs }) {
  const glyph = glyphs[design]
  return (
    <a href="#work" className="keyhole-button" aria-label="Reveal all projects">
      a
      <svg aria-hidden="true" viewBox={`0 0 ${glyph.width} 100`}>
        <path d={glyph.outline} fill="currentColor" />
        <path className="keyhole-shape" d={opening} transform={glyph.placement} />
        <defs>
          <clipPath id="keyhole-clip">
            <path d={opening} />
          </clipPath>
        </defs>
      </svg>
    </a>
  )
}
