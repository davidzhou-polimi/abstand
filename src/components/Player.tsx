import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { Icon } from './Icon'
import type { Video } from '../data/videos'
import styles from './Player.module.css'

/* Player video vero, disegno «A Corso» (decisore feed, giro 9, scelta di David 18 dic; Figma L 1439:7234).
   In alto: indietro (se c'è) e titolo al centro. Al centro: −10 s, play/pausa nel quadrato col
   raggio del logo (40%), +10 s. In basso tutto ciò che riguarda la visione, come nei player che
   si usano già: a sinistra tempo trascorso e durata vicini, a destra CC e schermo intero
   (David, 20 dic), sotto la barra a tutta larghezza. Misure fisse dai token, così il player si
   adatta a ogni larghezza senza rimpicciolire i comandi. Sottotitoli dentro il video, sempre
   visibili quando sono accesi: con i comandi in vista salgono sopra la riga in basso.
   A fine video il player si ferma con i comandi visibili e play lo fa ripartire dall'inizio
   (David, 20 dic: nelle lezioni niente passaggio automatico alla schermata dopo). */
type Props = {
  video: Video
  label: string
  rounded?: boolean
  /* Elemento in alto a sinistra (nelle lezioni la freccia indietro). */
  lead?: ReactNode
  /* Alla fine del video. Solo nel programma, che passa all'attivazione (David, 17 dic);
     nelle lezioni il video si ferma e basta. */
  onEnded?: () => void
  /* Parte da solo all'arrivo: si usa quando si arriva toccando l'anteprima della lezione, che
     vale già come «play». Se il browser non lo permette, resta fermo sul poster. */
  autoPlay?: boolean
}

const HIDE_AFTER = 2500

const mmss = (s: number) => {
  const t = Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

type Cue = { start: number; end: number; lines: string[] }

const seconds = (stamp: string) =>
  stamp
    .trim()
    .split(':')
    .reduce((total, part) => total * 60 + Number(part.replace(',', '.')), 0)

/* Legge i blocchi «00:00:00.940 --> 00:00:03.030» seguiti dalle righe di testo. */
function parseVtt(text: string): Cue[] {
  return text
    .replace(/\r/g, '')
    .split(/\n\n+/)
    .flatMap((block) => {
      const rows = block.split('\n')
      const at = rows.findIndex((row) => row.includes('-->'))
      if (at < 0) return []
      const [from, to] = rows[at].split('-->')
      const lines = rows.slice(at + 1).filter(Boolean)
      return lines.length ? [{ start: seconds(from), end: seconds(to.trim().split(/\s+/)[0]), lines }] : []
    })
}

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

export function Player({ video, label, rounded = false, lead, onEnded, autoPlay = false }: Props) {
  const box = useRef<HTMLElement>(null)
  const media = useRef<HTMLVideoElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const hideTimer = useRef<number | undefined>(undefined)

  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [captionsOn, setCaptionsOn] = useState(true)
  const [controls, setControls] = useState(true)
  const [seeking, setSeeking] = useState(false)
  /* Il poster resta sopra il video finché il video non parte, poi sfuma: niente stacco secco
     fra l'anteprima e il primo fotogramma. */
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (!autoPlay) return
    media.current?.play().catch(() => undefined)
  }, [autoPlay])

  /* I comandi restano finché il video è fermo; durante la riproduzione spariscono. */
  const wake = useCallback(() => {
    setControls(true)
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => {
      if (media.current && !media.current.paused) setControls(false)
    }, HIDE_AFTER)
  }, [])

  useEffect(() => () => window.clearTimeout(hideTimer.current), [])

  /* Sottotitoli: il player legge da sé il file .vtt e disegna il testo dentro il video. Non si
     usa la traccia del browser, che in alcuni casi (tipo del file, altra origine) non carica
     niente e lascia i sottotitoli accesi ma vuoti. La traccia resta solo per lo schermo intero
     dell'iPhone, che disegna da sé i sottotitoli. */
  const [cues, setCues] = useState<Cue[]>([])
  useEffect(() => {
    let alive = true
    setCues([])
    if (!video.captions) return
    fetch(video.captions)
      .then((r) => (r.ok ? r.text() : ''))
      .then((text) => alive && setCues(parseVtt(text)))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [video.captions])

  /* La traccia del browser resta nascosta, altrimenti i sottotitoli comparirebbero due volte. */
  useEffect(() => {
    const textTrack = media.current?.textTracks[0]
    if (textTrack) textTrack.mode = 'hidden'
  }, [video.captions])

  const active = cues.find((c) => time >= c.start && time < c.end)
  const cue = active ? active.lines : []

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
        onPlaying={() => setStarted(true)}
        onPlay={() => {
          setPlaying(true)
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
        {video.captions && <track kind="subtitles" src={video.captions} srcLang="en" label="English" default />}
      </video>
      {video.poster && <img className={`${styles.poster} ${started ? styles.gone : ''}`} src={video.poster} alt="" aria-hidden="true" />}

      {captionsOn && cue.length > 0 && (
        <p className={`${styles.caption} t-label-default`} aria-live="off">
          {cue.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      )}

      <div className={styles.controls} aria-hidden={!showControls}>
        <div className={styles.top}>
          <span className={styles.lead}>{lead}</span>
          <p className={`${styles.label} t-label-small`}>{label}</p>
          <span />
        </div>

        <div className={styles.center}>
          <button type="button" className={styles.skip} aria-label="Back 10 seconds" onClick={() => skip(-10)}>
            <Icon name="rewind-10" size={28} />
          </button>
          <button type="button" className={styles.play} aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          <button type="button" className={styles.skip} aria-label="Forward 10 seconds" onClick={() => skip(10)}>
            <Icon name="forward-10" size={28} />
          </button>
        </div>

        <div className={styles.bottom}>
          <div className={styles.bar}>
            <p className={`${styles.times} t-label-small`}>
              <span>{mmss(time)}</span>
              <span className={styles.total}> / {mmss(duration)}</span>
            </p>
            <span className={styles.tools}>
              <button
                type="button"
                className={styles.icon}
                aria-pressed={captionsOn}
                aria-label="Subtitles"
                onClick={() => {
                  setCaptionsOn((on) => !on)
                  wake()
                }}
              >
                <Icon name={captionsOn ? 'captions-on' : 'captions-off'} />
              </button>
              <button type="button" className={styles.icon} aria-label="Full screen" onClick={fullscreen}>
                <Icon name="fullscreen" />
              </button>
            </span>
          </div>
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
          </div>
        </div>
      </div>
    </section>
  )
}
