import { useEffect, useRef, useState } from 'react'
import type { Project } from '../../content/portfolio'
import { PreviewControls } from '../PreviewControls/PreviewControls'
import './ProjectPreview.css'

export function ProjectPreview({ project }: { project: Project }) {
  const video = useRef<HTMLVideoElement>(null)
  const pausedByVisitor = useRef(false)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const poster = `/projects/${project.id}.jpg`
  const isWeb = project.platform === 'Web'

  useEffect(() => {
    const player = video.current
    if (!player || !('IntersectionObserver' in window)) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    function syncPlayback() {
      if (!player || document.fullscreenElement === player) return
      if (!visible || document.hidden || motion.matches) player.pause()
      else if (!pausedByVisitor.current) {
        // Browsers can decline autoplay. The visitor can always press play.
        void player.play().catch(() => {})
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.5
        syncPlayback()
      },
      { threshold: 0.5 },
    )

    observer.observe(player)
    motion.addEventListener('change', syncPlayback)
    document.addEventListener('visibilitychange', syncPlayback)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', syncPlayback)
      document.removeEventListener('visibilitychange', syncPlayback)
    }
  }, [failed])

  function seek(time: number) {
    if (video.current) video.current.currentTime = time
  }

  function togglePlayback() {
    const player = video.current
    if (!player) return
    pausedByVisitor.current = !player.paused
    if (player.paused) {
      void player.play().catch((error: Error) => {
        if (error.name === 'NotSupportedError') setFailed(true)
      })
    } else {
      player.pause()
    }
  }

  return (
    <figure
      className="demo"
      data-device={isWeb ? 'browser' : 'phone'}
      aria-label={`${project.name} preview`}
    >
      <div className="demo-frame">
        {isWeb && project.url && (
          <div className="browser-bar" aria-hidden="true">
            {new URL(project.url).hostname}
          </div>
        )}
        {failed ? (
          <img src={poster} alt={project.previewAlt} />
        ) : (
          <video
            ref={video}
            src={`/projects/${project.id}.mp4`}
            poster={poster}
            aria-label={project.previewAlt}
            preload="metadata"
            muted
            loop
            playsInline
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      {!failed && (
        <PreviewControls video={video} playing={playing} onToggle={togglePlayback} onSeek={seek} />
      )}
    </figure>
  )
}
