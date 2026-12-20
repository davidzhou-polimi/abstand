import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Icon, type IconName } from './Icon'
import type { Video } from '../data/videos'
import styles from './Player.module.css'

/* Player video vero. Disegno del player della riga G (Figma 1101:10200), 402 × 226, e della
   sua copia ridotta in «Personalized program», 354 × 199 con raggio radius/sm: le misure
   sono quelle a 402 px e scalano con la larghezza (unità --u = 1/402 della larghezza).
   Orizzontale, con i sottotitoli dentro il video e niente fascia sotto (decisione di David).
   Lo stile del player è ancora in discussione: qui cambia solo il funzionamento.
   Durante la riproduzione i comandi spariscono dopo qualche secondo; un tocco sul video
   li fa tornare. I sottotitoli si vedono quando i comandi non ci sono. */
type Props = {
  video: Video
  label: string
  rounded?: boolean
  /* Alla fine del video (nelle lezioni porta a «Lesson complete»). */
  onEnded?: () => void
}

const SPEEDS = [1, 1.25, 1.5, 0.75]
const HIDE_AFTER = 2500

const mmss = (s: number) => {
  const t = Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

/* Le icone scalano con il player: l'Icon riempie il riquadro da 24 --u. */
function PlayerIcon({ name }: { name: IconName }) {
  return (
    <span className={styles.iconBox}>
      <Icon name={name} className={styles.iconFill} />
    </span>
  )
}

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

export function Player({ video, label, rounded = false, onEnded }: Props) {
  const box = useRef<HTMLElement>(null)
  const media = useRef<HTMLVideoElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const hideTimer = useRef<number | undefined>(undefined)

  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [muted, setMuted] = useState(false)
  const [speed, setSpeed] = useState(0)
  const [captionsOn, setCaptionsOn] = useState(true)
  const [cue, setCue] = useState<string[]>([])
  const [controls, setControls] = useState(true)
  const [seeking, setSeeking] = useState(false)

  /* I comandi restano finché il video è fermo; durante la riproduzione spariscono. */
  const wake = useCallback(() => {
    setControls(true)
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => {
      if (media.current && !media.current.paused) setControls(false)
    }, HIDE_AFTER)
  }, [])

  useEffect(() => () => window.clearTimeout(hideTimer.current), [])

  /* Sottotitoli: la traccia resta nascosta e il testo lo disegna il player, dentro il video. */
  useEffect(() => {
    const el = media.current
    if (!el) return
    const textTrack = el.textTracks[0]
    if (!textTrack) return
    textTrack.mode = 'hidden'
    const update = () => {
      const active = textTrack.activeCues
      const text = active && active.length ? (active[0] as VTTCue).text : ''
      setCue(text ? text.split('\n') : [])
    }
    textTrack.addEventListener('cuechange', update)
    return () => textTrack.removeEventListener('cuechange', update)
  }, [video.captions])

  const toggle = () => {
    const el = media.current
    if (!el) return
    if (el.paused) {
      if (el.ended) el.currentTime = 0
      void el.play()
    } else el.pause()
    wake()
  }

  const skip = (seconds: number) => {
    const el = media.current
    if (!el) return
    el.currentTime = Math.min(Math.max(0, el.currentTime + seconds), el.duration || 0)
    wake()
  }

  const seekTo = (clientX: number) => {
    const el = media.current
    const bar = track.current
    if (!el || !bar || !el.duration) return
    const rect = bar.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    el.currentTime = ratio * el.duration
    setTime(el.currentTime)
  }

  const onTrackDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setSeeking(true)
    seekTo(e.clientX)
    wake()
  }

  const fullscreen = () => {
    const el = media.current as WebkitVideo | null
    const container = box.current
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else if (container?.requestFullscreen) {
      void container.requestFullscreen()
    } else if (el?.webkitEnterFullscreen) {
      /* iPhone: lo schermo intero è quello del sistema, che disegna da sé i sottotitoli. */
      const textTrack = el.textTracks[0]
      if (textTrack && captionsOn) textTrack.mode = 'showing'
      el.addEventListener('webkitendfullscreen', () => textTrack && (textTrack.mode = 'hidden'), { once: true })
      el.webkitEnterFullscreen()
    }
    wake()
  }

  const nextSpeed = () => {
    const i = (speed + 1) % SPEEDS.length
    setSpeed(i)
    if (media.current) media.current.playbackRate = SPEEDS[i]
    wake()
  }

  const toggleMute = () => {
    if (!media.current) return
    media.current.muted = !media.current.muted
    setMuted(media.current.muted)
    wake()
  }

  const progress = duration ? time / duration : 0
  const showControls = controls || !playing

  return (
    <section
      ref={box}
      className={`${styles.player} ${rounded ? styles.rounded : ''} ${showControls ? '' : styles.idle}`}
      aria-label="Video player"
      style={{ ['--progress' as string]: progress, ['--buffered' as string]: buffered }}
      onPointerMove={(e) => e.pointerType === 'mouse' && playing && wake()}
    >
      <video
        ref={media}
        className={styles.video}
        src={video.src}
        poster={video.poster}
        preload="metadata"
        playsInline
        onClick={() => (playing && !showControls ? wake() : toggle())}
        onPlay={() => {
          setPlaying(true)
          setStarted(true)
          wake()
        }}
        onPause={() => {
          setPlaying(false)
          setControls(true)
        }}
        onEnded={() => {
          setPlaying(false)
          setControls(true)
          onEnded?.()
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => !seeking && setTime(e.currentTarget.currentTime)}
        onProgress={(e) => {
          const el = e.currentTarget
          if (el.buffered.length && el.duration) setBuffered(el.buffered.end(el.buffered.length - 1) / el.duration)
        }}
      >
        <track kind="subtitles" src={video.captions} srcLang="en" label="English" default />
      </video>

      {captionsOn && cue.length > 0 && (
        <p className={styles.caption} aria-live="off">
          {cue.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      )}

      <div className={styles.controls} aria-hidden={!showControls}>
        {/* Prima del play resta il titolo del video; poi lascia spazio all'immagine. */}
        {!started && <p className={styles.label}>{label}</p>}
        <button
          type="button"
          className={styles.cc}
          aria-pressed={captionsOn}
          aria-label="Subtitles"
          onClick={() => {
            setCaptionsOn((on) => !on)
            wake()
          }}
        >
          <span>CC</span>
        </button>
        <button type="button" className={styles.rewind} aria-label="Back 10 seconds" onClick={() => skip(-10)}>
          <PlayerIcon name="rewind-10" />
          <span className={styles.seconds}>10</span>
        </button>
        <button type="button" className={styles.play} aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
          <PlayerIcon name={playing ? 'pause' : 'play'} />
        </button>
        <button type="button" className={styles.forward} aria-label="Forward 10 seconds" onClick={() => skip(10)}>
          <PlayerIcon name="forward-10" />
          <span className={styles.seconds}>10</span>
        </button>
        <div
          ref={track}
          className={styles.track}
          role="slider"
          tabIndex={0}
          aria-label="Position"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${mmss(time)} of ${mmss(duration)}`}
          onPointerDown={onTrackDown}
          onPointerMove={(e) => seeking && seekTo(e.clientX)}
          onPointerUp={() => setSeeking(false)}
          onPointerCancel={() => setSeeking(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') skip(-5)
            if (e.key === 'ArrowRight') skip(5)
          }}
        >
          <span className={styles.buffered} />
          <span className={styles.elapsed} />
          <span className={styles.thumb} />
        </div>
        <button type="button" className={styles.volume} aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted} onClick={toggleMute}>
          <PlayerIcon name={muted ? 'volume-off' : 'volume'} />
        </button>
        <p className={styles.time}>
          {mmss(time)} / {mmss(duration)}
        </p>
        <button type="button" className={styles.speed} aria-label="Playback speed" onClick={nextSpeed}>
          {SPEEDS[speed]}×
        </button>
        <button type="button" className={styles.fullscreen} aria-label="Full screen" onClick={fullscreen}>
          <PlayerIcon name="fullscreen" />
        </button>
      </div>
    </section>
  )
}
