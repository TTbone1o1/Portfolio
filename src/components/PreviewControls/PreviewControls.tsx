import { useEffect, useState, type RefObject } from 'react'
import './PreviewControls.css'

type Player = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

interface PreviewControlsProps {
  video: RefObject<Player | null>
  playing: boolean
  onToggle: () => void
  onSeek: (time: number) => void
}

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}

export function PreviewControls({ video, playing, onToggle, onSeek }: PreviewControlsProps) {
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [canExpand, setCanExpand] = useState(false)

  useEffect(() => {
    const player = video.current
    if (!player) return
    const updateTime = () => setTime(player.currentTime)
    const updateDuration = () => {
      if (Number.isFinite(player.duration)) setDuration(player.duration)
      setCanExpand(document.fullscreenEnabled || !!player.webkitEnterFullscreen)
    }
    const updateControls = () => {
      player.controls = document.fullscreenElement === player
    }
    updateDuration()
    player.addEventListener('durationchange', updateDuration)
    player.addEventListener('timeupdate', updateTime)
    player.addEventListener('fullscreenchange', updateControls)
    return () => {
      player.removeEventListener('durationchange', updateDuration)
      player.removeEventListener('timeupdate', updateTime)
      player.removeEventListener('fullscreenchange', updateControls)
    }
  }, [video])

  function expand() {
    const player = video.current
    if (!player) return
    if (document.fullscreenEnabled) {
      void player.requestFullscreen().catch(() => setCanExpand(false))
    } else {
      player.webkitEnterFullscreen?.()
    }
  }

  return (
    <figcaption className="preview-controls">
      <button
        className="playback"
        type="button"
        aria-label={playing ? 'Pause preview' : 'Play preview'}
        onClick={onToggle}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19">
          <path fill="currentColor" d={playing ? 'M6 4h4v16H6zm8 0h4v16h-4z' : 'M6 3v18l15-9z'} />
        </svg>
      </button>
      <input
        type="range"
        aria-label="Seek preview"
        aria-valuetext={`${clock(time)} of ${clock(duration)}`}
        min={0}
        max={duration}
        disabled={!duration}
        step="0.05"
        value={time}
        style={{ backgroundSize: `${duration ? 100 * time / duration : 0}% 2px, 100% 2px` }}
        onChange={event => {
          const next = event.currentTarget.valueAsNumber
          onSeek(next)
          setTime(next)
        }}
      />
      <span aria-hidden="true">{duration ? clock(Math.ceil(duration - time)) : '–:––'}</span>
      {canExpand && (
        <button type="button" aria-label="Full screen" onClick={expand}>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6" />
          </svg>
        </button>
      )}
    </figcaption>
  )
}
