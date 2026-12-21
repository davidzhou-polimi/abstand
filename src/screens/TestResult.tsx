import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { ProfileRings } from '../components/ProfileRings'
import { PROFILES } from '../data/profiles'
import { cabinResult } from '../data/payload'
import styles from './TestResult.module.css'

/* Figma, versione L: «Test result — Exposed / Disguised / Dramatic / Absolute · K Fondo nero»
   (1666:8160, 1666:8257, 1666:8354, 1666:8451): fondo nero, simbolo del profilo chiaro, pulsante
   chiaro. Differenze volute dalla L (David, 21 dic): niente griglia (sta solo sulle storie del
   referto e sulla fine della settimana e del modulo) e descrizione in Body, cioè in Sans. */
export function TestResult() {
  /* Senza QR si mostra il profilo del mock, Disguised. */
  const id = cabinResult()?.profile ?? 2
  const profile = PROFILES[id]
  return (
    <div className={styles.page} data-tone="dark">
      <AppHeader label="Your profile" />
      <main className={styles.screen}>
        <div className={styles.content}>
          <div className={styles.symbol}>
            <ProfileRings profile={id} />
          </div>
          <div className={styles.heading}>
            <p className="t-caption">You are</p>
            <h1 className="t-heading-h2">{profile.name}</h1>
          </div>
          <p className={`${styles.description} t-body-default`}>{profile.description}</p>
        </div>
        <div className={styles.end}>
          <Button to="/report" tone="inverse">
            View your Resonance report
          </Button>
        </div>
      </main>
    </div>
  )
}
