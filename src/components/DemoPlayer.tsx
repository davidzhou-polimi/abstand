import { Link } from 'react-router'
import { Icon, type IconName } from './Icon'
import styles from './DemoPlayer.module.css'

/* Figma: player della riga G (1101:10200), 402 × 226, e la sua copia ridotta in
   «Personalized program», 354 × 199 con raggio radius/sm. Icone del set «Icona 24 / …». Tutte le misure sono quelle a 402 px
   e scalano con la larghezza del player (unità --u = 1/402 della larghezza). */
type Props = {
  label: string
  /* secondi trascorsi e durata, per il tempo e la barra */
  elapsed: number
  total: number
  /* «Video caricato»: frazione della barra, 148 / 354 nel mock */
  buffered?: number
  rounded?: boolean
  /* Il video è finto: dove c'è, play porta direttamente a questa pagina. */
  playTo?: string
}

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.round(s % 60)).padStart(2, '0')}`

/* Le icone scalano con il player: l'Icon riempie il riquadro da 24 --u. */
function PlayerIcon({ name }: { name: IconName }) {
  return (
    <span className={styles.iconBox}>
      <Icon name={name} className={styles.iconFill} />
    </span>
  )
}

export function DemoPlayer({ label, elapsed, total, buffered = 148 / 354, rounded = false, playTo }: Props) {
  const progress = Math.min(1, Math.max(0, elapsed / total))
  return (
    <section
      className={`${styles.player} ${rounded ? styles.rounded : ''}`}
      aria-label="Video player"
      style={{ ['--progress' as string]: progress, ['--buffered' as string]: buffered }}
    >
      <p className={styles.label}>{label}</p>
      <button type="button" className={styles.cc} aria-pressed="true" aria-label="Subtitles">
        <span>CC</span>
      </button>
      <button type="button" className={styles.settings} aria-label="Settings">
        <PlayerIcon name="settings" />
      </button>
      <button type="button" className={styles.rewind} aria-label="Back 10 seconds">
        <PlayerIcon name="rewind-10" />
        <span className={styles.seconds}>10</span>
      </button>
      {playTo ? (
        <Link to={playTo} className={styles.play} aria-label="Play">
          <PlayerIcon name="play" />
        </Link>
      ) : (
        <button type="button" className={styles.play} aria-label="Play">
          <PlayerIcon name="play" />
        </button>
      )}
      <button type="button" className={styles.forward} aria-label="Forward 10 seconds">
        <PlayerIcon name="forward-10" />
        <span className={styles.seconds}>10</span>
      </button>
      <div className={styles.track}>
        <span className={styles.buffered} />
        <span className={styles.elapsed} />
        <span className={styles.thumb} />
      </div>
      <button type="button" className={styles.volume} aria-label="Volume">
        <PlayerIcon name="volume" />
      </button>
      <p className={styles.time}>
        {mmss(elapsed)} / {mmss(total)}
      </p>
      <button type="button" className={styles.speed} aria-label="Playback speed">
        1×
      </button>
      <button type="button" className={styles.fullscreen} aria-label="Full screen">
        <PlayerIcon name="fullscreen" />
      </button>
    </section>
  )
}
