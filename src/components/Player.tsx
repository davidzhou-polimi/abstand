import { useCallback, useEffect, useImperativeHandle, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref } from 'react'
import { useCues } from './captions'
import { Icon } from './Icon'
import type { Video } from '../data/videos'
import styles from './Player.module.css'

/* Player video vero, disegno «A Corso» (decisore feed, giro 9, scelta di David 18 dic; Figma L 1439:7234).
   Costruzione sulla griglia (David, 22 dic): la griglia sta sul fotogramma 16:9, non sullo schermo,
   e cresce con lui: 4 × 2 moduli nella pagina, 8 × 4 quando il telefono è girato, 10 × 6 su uno
   schermo grande. Le colonne e le misure sono in Player.module.css.
   In alto indietro nel primo modulo e titolo dal secondo. Al centro play sull'incrocio di mezzo,
   ±10 s a un quarto e a tre quarti. In basso tempo e durata a sinistra, CC e schermo intero a
   destra (David, 20 dic), sotto la barra col pallino, che si trascina.
   Si mette in pausa solo dal pulsante: toccare il video mostra o nasconde i comandi (David, 22 dic).
   A fine video il player si ferma con i comandi visibili e play lo fa ripartire dall'inizio
   (David, 20 dic: nelle lezioni niente passaggio automatico alla schermata dopo). */
export type PlayerHandle = { seek: (seconds: number) => void }

type Props = {
  video: Video
  label: string
  rounded?: boolean
  /* Elemento in alto a sinistra (nelle lezioni la freccia indietro). */
  lead?: ReactNode
  /* Alla fine del video, dopo essere usciti dallo schermo intero: il programma passa
     all'attivazione (David, 17 dic), le lezioni al completamento (David, 22 dic). */
  onEnded?: () => void
  /* Parte da solo all'arrivo: si usa quando si arriva toccando l'anteprima della lezione, che
     vale già come «play». Se il browser non lo permette, resta fermo sul poster. */
  autoPlay?: boolean
  /* Girando il telefono il video prende tutto lo schermo, anche senza toccare «schermo intero». */
  turn?: boolean
  onTime?: (seconds: number) => void
  ref?: Ref<PlayerHandle>
}

/* Quando i comandi spariscono da soli (David, 22 dic: in prova). HIDE_AFTER conta dall'ultimo tocco
   mentre il video va; HIDE_ON_PLAY da quando si preme play. */
const HIDE_AFTER = 3000
const HIDE_ON_PLAY = 500
const JUMP_FOR = 800

const mmss = (s: number) => {
  const t = Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void; webkitExitFullscreen?: () => void; webkitDisplayingFullscreen?: boolean }

/* TypeScript non conosce ancora il blocco dell'orientamento. */
type LockableOrientation = ScreenOrientation & { lock?: (to: 'landscape') => Promise<void> }

/* Salto di 10 secondi appena fatto: quanto e da che parte. Tocchi vicini si sommano. */
type Jump = { side: -1 | 1; total: number; id: number }

export function Player({ video, label, rounded = false, lead, onEnded, autoPlay = false, turn = false, onTime, ref }: Props) {
  const box = useRef<HTMLElement>(null)
  const media = useRef<HTMLVideoElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const hideTimer = useRef<number | undefined>(undefined)
  /* Il video è arrivato alla fine col dito ancora sulla barra. */
  const endedInDrag = useRef(false)

  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [captionsOn, setCaptionsOn] = useState(true)
  const [controls, setControls] = useState(!autoPlay)
  /* Prima di cominciare ci sono solo play e la freccia; gli altri comandi arrivano al primo tocco. */
  const [bare, setBare] = useState(true)
  const [seeking, setSeeking] = useState(false)
  const [full, setFull] = useState(false)
  const [jump, setJump] = useState<Jump | null>(null)
  const jumpTimer = useRef<number | undefined>(undefined)
  /* Il poster resta sopra il video finché il video non parte, poi sfuma: niente stacco secco
     fra l'anteprima e il primo fotogramma. */
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (!autoPlay) return
    /* Se il browser non lo lascia partire da solo, resta fermo con il play. */
    media.current?.play().catch(() => setControls(true))
  }, [autoPlay])

  /* I comandi compaiono solo quando li chiede chi guarda. Mentre il video va spariscono da soli;
     in pausa restano, finché un tocco sul video non li nasconde. */
  const hideIn = useCallback((ms: number) => {
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => {
      if (media.current && !media.current.paused) setControls(false)
    }, ms)
  }, [])
  const wake = useCallback(() => {
    setBare(false)
    setControls(true)
    hideIn(HIDE_AFTER)
  }, [hideIn])

  useEffect(
    () => () => {
      window.clearTimeout(hideTimer.current)
      window.clearTimeout(jumpTimer.current)
    },
    [],
  )

  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === box.current)
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [])

  /* La barra segue il video a ogni fotogramma: gli aggiornamenti del browser sono quattro al
     secondo e il pallino andrebbe a scatti. */
  const paint = useCallback(() => {
    const el = media.current
    if (el?.duration) box.current?.style.setProperty('--progress', String(el.currentTime / el.duration))
  }, [])
  useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function step() {
      paint()
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, paint])

  /* Sottotitoli disegnati dentro il video. La traccia del browser serve solo allo schermo intero
     dell'iPhone, che disegna da sé i sottotitoli. */
  const cues = useCues(video.captions)

  /* La traccia del browser resta nascosta, altrimenti i sottotitoli comparirebbero due volte. */
  useEffect(() => {
    const textTrack = media.current?.textTracks[0]
    if (textTrack) textTrack.mode = 'hidden'
  }, [video.captions])

  const active = cues.find((c) => time >= c.start && time < c.end)
  const cue = active ? active.lines : []

  const showControls = controls || seeking

  const toggle = () => {
    const el = media.current
    if (!el) return
    if (el.paused) {
      if (el.ended) el.currentTime = 0
      void el.play().catch(() => setControls(true))
    } else el.pause()
  }

  const moveTo = (seconds: number) => {
    const el = media.current
    if (!el?.duration) return
    el.currentTime = Math.min(Math.max(0, seconds), el.duration)
    setTime(el.currentTime)
    onTime?.(el.currentTime)
    paint()
  }

  useImperativeHandle(ref, () => ({ seek: moveTo }))

  const skip = (seconds: number) => {
    const el = media.current
    if (!el?.duration) return
    const from = el.currentTime
    moveTo(from + seconds)
    const side = seconds < 0 ? -1 : 1
    const moved = Math.round(Math.abs(el.currentTime - from))
    setJump((last) => ({ side, total: (last?.side === side ? last.total : 0) + moved, id: (last?.id ?? 0) + 1 }))
    window.clearTimeout(jumpTimer.current)
    jumpTimer.current = window.setTimeout(() => setJump(null), JUMP_FOR)
    wake()
  }

  const seekTo = (clientX: number) => {
    const el = media.current
    const bar = track.current
    if (!el || !bar) return
    const rect = bar.getBoundingClientRect()
    moveTo(((clientX - rect.left) / rect.width) * el.duration)
    wake()
  }

  /* Fine del video: si esce dallo schermo intero e poi si va avanti. */
  const finish = async () => {
    const el = media.current as WebkitVideo | null
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined)
    else if (el?.webkitDisplayingFullscreen) el.webkitExitFullscreen?.()
    onEnded?.()
  }

  const onTrackDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    endedInDrag.current = false
    setSeeking(true)
    seekTo(e.clientX)
  }

  /* Finché il dito è sulla barra non si va da nessuna parte: conta dove la lascia. In fondo, il
     video è finito; più indietro, riprende da lì. */
  const onTrackUp = () => {
    const el = media.current
    setSeeking(false)
    wake()
    if (el?.ended) void finish()
    else if (endedInDrag.current) void el?.play().catch(() => undefined)
  }

  /* Schermo intero: su Android gira anche il telefono, con i nostri comandi. Su iPhone Safari non
     lo permette e si apre il player del sistema, che disegna da sé comandi e sottotitoli. */
  const fullscreen = async () => {
    const el = media.current as WebkitVideo | null
    const container = box.current
    hideIn(HIDE_AFTER)
    if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else if (container?.requestFullscreen) {
      try {
        await container.requestFullscreen({ navigationUI: 'hide' })
        await (screen.orientation as LockableOrientation | undefined)?.lock?.('landscape')
      } catch {
        /* I computer non girano lo schermo: resta lo schermo intero. */
      }
    } else if (el?.webkitEnterFullscreen) {
      const textTrack = el.textTracks[0]
      if (textTrack && captionsOn) textTrack.mode = 'showing'
      el.addEventListener('webkitendfullscreen', () => textTrack && (textTrack.mode = 'hidden'), { once: true })
      el.webkitEnterFullscreen()
    }
  }

  /* Tocco sul video, fuori dai pulsanti: mostra o nasconde i comandi. Prima di cominciare vale
     ancora come play. In pausa il tocco non fa mai ripartire il video. */
  const tap = () => {
    if (!started && !playing) toggle()
    else if (showControls) setControls(false)
    else wake()
  }

  const skipButton = (side: -1 | 1) => (
    <button
      type="button"
      className={`${styles.skip} ${side < 0 ? styles.back : styles.forward}`}
      aria-label={side < 0 ? 'Back 10 seconds' : 'Forward 10 seconds'}
      onClick={() => skip(side * 10)}
    >
      <span key={jump?.side === side ? jump.id : 0} className={`${styles.glyph} ${jump?.side === side ? styles.hit : ''}`}>
        <Icon name={side < 0 ? 'rewind-10' : 'forward-10'} />
      </span>
      {jump?.side === side && (
        <span className={styles.jump} aria-hidden="true">
          {jump.total ? `${side < 0 ? '−' : '+'}${jump.total} s` : side < 0 ? 'Start' : 'End'}
        </span>
      )}
    </button>
  )

  return (
    <section
      ref={box}
      className={[styles.player, rounded && styles.rounded, turn && styles.turn, !showControls && styles.idle, bare && styles.bare, seeking && styles.seeking].filter(Boolean).join(' ')}
      aria-label="Video player"
      style={{ ['--buffered' as string]: buffered }}
      onPointerMove={(e) => e.pointerType === 'mouse' && started && wake()}
      onClick={(e) => !(e.target as Element).closest('button, a, [role=slider]') && tap()}
    >
      <div className={styles.frame}>
        <video
          ref={media}
          className={styles.video}
          src={video.src}
          poster={video.poster}
          preload="metadata"
          playsInline
          onPlaying={() => {
            setStarted(true)
            if (bare) setControls(false)
          }}
          onPlay={() => {
            setPlaying(true)
            if (!bare) hideIn(endedInDrag.current ? HIDE_AFTER : HIDE_ON_PLAY)
            endedInDrag.current = false
          }}
          onPause={() => {
            setPlaying(false)
            if (started) setBare(false)
            setControls(true)
          }}
          onEnded={() => {
            setPlaying(false)
            setControls(true)
            if (seeking) endedInDrag.current = true
            else void finish()
          }}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => {
            if (seeking) return
            setTime(e.currentTarget.currentTime)
            onTime?.(e.currentTarget.currentTime)
            paint()
          }}
          onProgress={(e) => {
            const el = e.currentTarget
            if (el.buffered.length && el.duration) setBuffered(el.buffered.end(el.buffered.length - 1) / el.duration)
          }}
        >
          {video.captions && <track kind="subtitles" src={video.captions} srcLang="en" label="English" default />}
        </video>
        {video.poster && <img className={`${styles.poster} ${started ? styles.gone : ''}`} src={video.poster} alt="" aria-hidden="true" />}

        <div className={styles.veil} />

        {captionsOn && cue.length > 0 && (
          <p className={styles.caption} aria-live="off">
            {cue.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
        )}
      </div>

      <div className={styles.screen}>
        <div className={styles.controls} aria-hidden={!showControls}>
          <div className={`${styles.top} ${lead ? styles.withLead : ''}`}>
            {lead && <span className={styles.lead}>{lead}</span>}
            <p className={styles.label}>{label}</p>
          </div>

          {skipButton(-1)}
          <button type="button" className={styles.play} aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
            <Icon name={playing ? 'pause' : 'play'} />
          </button>
          {skipButton(1)}

          <div className={styles.bar}>
            <p className={styles.times}>
              <span>{mmss(time)}</span>
              <span className={styles.total}> / {mmss(duration)}</span>
            </p>
            <span className={styles.tools}>
              <button
                type="button"
                className={styles.tool}
                aria-pressed={captionsOn}
                aria-label="Subtitles"
                onClick={() => {
                  setCaptionsOn((on) => !on)
                  wake()
                }}
              >
                <Icon name={captionsOn ? 'captions-on' : 'captions-off'} />
              </button>
              <button type="button" className={styles.tool} aria-label={full ? 'Exit full screen' : 'Full screen'} onClick={() => void fullscreen()}>
                <Icon name={full ? 'fullscreen-exit' : 'fullscreen'} />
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
            onPointerUp={onTrackUp}
            onPointerCancel={onTrackUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') skip(-5)
              if (e.key === 'ArrowRight') skip(5)
            }}
          >
            <span className={styles.rail}>
              <span className={styles.buffered} />
              <span className={styles.elapsed} />
            </span>
            <span className={styles.knob} />
            <span className={styles.bubble} aria-hidden="true">
              {mmss(time)}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
