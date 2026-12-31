import keyViews from './key.webp'
import './KeyCursor.css'

// Interleave face-on and edge-on links along the curve from the pommel.
const links = [
  [0, 3, 10], [-3, 9, 38], [-9, 13, 66], [-16, 14, 88], [-23, 14, 97],
  [-30, 12, 111], [-36, 8, 133], [-41, 3, 147], [-44, -3, 161],
]

export function KeyCursor() {
  return (
    <div className="cursor-key" aria-hidden="true">
      <div className="key-views">
        <img
          src={keyViews}
          alt=""
          draggable={false}
          onLoad={event => { event.currentTarget.dataset.ready = 'true' }}
        />
      </div>
      <svg className="key-chain" viewBox="0 0 96 96" fill="none">
        <defs>
          <linearGradient id="link-gold" x2="1" y2="1">
            <stop stopColor="#855000" />
            <stop offset=".34" stopColor="#ffdf4a" />
            <stop offset=".56" stopColor="#e3a400" />
            <stop offset=".86" stopColor="#a96700" />
            <stop offset="1" stopColor="#ffdc24" />
          </linearGradient>
          <radialGradient id="charm-gold" cx=".3" cy=".27" r=".76">
            <stop stopColor="#fffaaa" />
            <stop offset=".24" stopColor="#ffe332" />
            <stop offset=".72" stopColor="#cd8400" />
            <stop offset=".92" stopColor="#935800" />
            <stop offset="1" stopColor="#ffca1a" />
          </radialGradient>
        </defs>
        {links.map(([x, y, angle], i) => (
          <ellipse
            key={x}
            rx={i % 2 ? 1.2 : 2.4}
            ry="4.9"
            stroke="url(#link-gold)"
            strokeWidth="1.8"
            transform={`translate(${x} ${y}) rotate(${angle})`}
          />
        ))}
        <g transform="translate(-47 -13) rotate(-35)" fill="url(#charm-gold)">
          <circle cx="-7" cy="-6.5" r="4.7" />
          <circle cx="7" cy="-6.5" r="4.7" />
          <circle r="7.4" />
        </g>
      </svg>
    </div>
  )
}
