import './LightGuide.css'

export function LightGuide() {
  return (
    <div className="light-guide" aria-hidden="true">
      <div className="light-trail">
        <canvas />
        <div className="light-beacon" />
      </div>
      <div className="light-hint">
        <span className="light-seed" />
        <span className="light-words">Follow the light</span>
      </div>
      <div className="unlock-flare">
        <span />
      </div>
    </div>
  )
}
