import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { ProfileRings } from '../components/ProfileRings'
import { WebGrid } from '../components/WebGrid'
import { PROFILES } from '../data/profiles'
import { cabinResult } from '../data/payload'
import styles from './TestResult.module.css'

/* Figma: «Test result — Exposed / Disguised / Dramatic / Absolute · H Griglia alleggerita»
   (1101:10569, 1101:10627, 1101:10685, 1101:10743). Griglia del Brand book dietro,
   una maschera per ogni testo. */
export function TestResult() {
  /* Senza QR si mostra il profilo del mock, Disguised. */
  const id = cabinResult()?.profile ?? 2
  const profile = PROFILES[id]
  return (
    <div className={styles.page}>
      <WebGrid />
      <AppHeader label="Emotional profile" inset="grid" />
      <main className={styles.screen}>
        <div className={styles.content}>
          <div className={styles.symbol}>
            <ProfileRings profile={id} />
          </div>
          <div className={styles.heading}>
            <p className="t-caption">
              <span className="mask">Your emotional profile</span>
            </p>
            <h1 className="t-heading-h2">
              <span className="mask">{profile.name}</span>
            </h1>
          </div>
          <p className={`${styles.description} t-body-default mask`}>{profile.description}</p>
        </div>
        <div className={styles.end}>
          <hr className={styles.rule} />
          <p className={`${styles.closing} t-label-default mask`}>
            {profile.closing[0]}
            <br />
            {profile.closing[1]}
          </p>
          <Button to="/report">View your results</Button>
        </div>
      </main>
    </div>
  )
}
