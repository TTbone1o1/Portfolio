import './LightGuide.css'

export function LightGuide() {
  return (
    <div className="light-guide" aria-hidden="true">
      <div className="light-hint">Follow the light</div>
      <div className="light-trail">
        <svg fill="none" strokeLinecap="round">
          <defs><path id="light-path" pathLength="1" /></defs>
          <use href="#light-path" className="light-baseline" />
          <use href="#light-path" className="pulse light-tail" />
          <use href="#light-path" className="pulse light-thread" />
          <use href="#light-path" className="pulse light-spark" />
        </svg>
        <div className="light-beacon" />
      </div>
      <div className="unlock-flare">
        <span />
      </div>
    </div>
  )
}
