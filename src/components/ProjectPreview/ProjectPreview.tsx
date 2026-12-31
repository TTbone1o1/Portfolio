import { useEffect, useRef, useState } from 'react'
import type { Project } from '../../content/portfolio'
import { PreviewControls } from '../PreviewControls/PreviewControls'
import './ProjectPreview.css'

export function ProjectPreview({ project }: { project: Project }) {
  const video = useRef<HTMLVideoElement>(null)
  const pausedByVisitor = useRef(false)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const poster = `/projects/${project.id}.jpg`
  const isWeb = project.platform === 'Web'

  useEffect(() => {
    const player = video.current
    if (!player || !('IntersectionObserver' in window)) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    function syncPlayback() {
      if (!player || document.fullscreenElement === player) return
      if (!visible || document.hidden || motion.matches) {
        player.pause()
        player.muted = true
      } else if (!pausedByVisitor.current) {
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

  function play(player: HTMLVideoElement) {
    pausedByVisitor.current = false
    void player.play().catch((error: Error) => {
      if (error.name === 'NotSupportedError') setFailed(true)
    })
  }

  function togglePlayback() {
    const player = video.current
    if (!player) return
    if (player.paused) {
      play(player)
    } else {
      pausedByVisitor.current = true
      player.pause()
    }
  }

  function toggleSound() {
    const player = video.current
    if (!player) return
    if (player.muted) {
      // A visitor might join the silent loop halfway through the sentence.
      player.currentTime = 0
      player.muted = false
      play(player)
    } else {
      player.muted = true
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
            <span>{new URL(project.url).hostname}</span>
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
            muted={muted}
            loop={!project.hasMemo || muted}
            playsInline
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onVolumeChange={event => setMuted(event.currentTarget.muted)}
            onEnded={event => { event.currentTarget.muted = true }}
            onError={event => {
              if (event.target === event.currentTarget) setFailed(true)
            }}
          >
            {project.hasMemo && (
              <track
                kind="captions"
                src={`/projects/${project.id}.vtt`}
                srcLang="en"
                label="English"
                default
              />
            )}
          </video>
        )}
      </div>
      {!failed && (
        <PreviewControls
          video={video}
          playing={playing}
          onToggle={togglePlayback}
          onSeek={seek}
          muted={muted}
          onSound={project.hasMemo ? toggleSound : undefined}
        />
      )}
    </figure>
  )
}
