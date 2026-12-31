import type { Ref } from 'react'
import keyViews from './key.webp'
import './KeyCursor.css'

const linkCount = 9

export function KeyCursor({ keyRef }: { keyRef: Ref<HTMLDivElement> }) {
  return (
    <div ref={keyRef} className="cursor-key" aria-hidden="true">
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
        {Array.from({ length: linkCount }, (_, i) => (
          <ellipse
            key={i}
            rx={i % 2 ? 1.2 : 2.4}
            ry="4.9"
            stroke="url(#link-gold)"
            strokeWidth="1.8"
          />
        ))}
        <g fill="url(#charm-gold)">
          <circle cx="-7" cy="-6.5" r="4.7" />
          <circle cx="7" cy="-6.5" r="4.7" />
          <circle r="7.4" />
        </g>
      </svg>
    </div>
  )
}
