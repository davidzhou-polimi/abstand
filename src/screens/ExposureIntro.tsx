import { BottomNav } from '../components/BottomNav'
import { Button } from '../components/Button'
import { mmss } from '../data/exposure'
import despair from '../assets/exposure/despair.webp'
import euphoria from '../assets/exposure/euphoria.webp'
import panic from '../assets/exposure/panic.webp'
import styles from './ExposureIntro.module.css'

/* Primo ingresso in Exposure (decisore feed, giro 12, scelta A): fondo nero pieno, sopra tre
   fotogrammi a ventaglio (Euphoria, Despair, Panic), le scritte in basso. «Exposure» compare solo
   nel titolo e nel menu. Il feed non ha ancora i video: il pulsante si preme ma non apre niente, e
   ogni ingresso in Exposure porta qui (David, 22 dic). */
export function ExposureIntro() {
  return (
    <div className={styles.page} data-tone="dark">
      <div className={styles.fan} aria-hidden="true">
        <img src={euphoria} alt="" className={`${styles.card} ${styles.left}`} />
        <img src={panic} alt="" className={`${styles.card} ${styles.right}`} />
        <span className={`${styles.card} ${styles.front}`}>
          <img src={despair} alt="" />
          <span className={styles.cardLabel}>
            <span className="t-label-default">Despair</span>
            <span className={`${styles.muted} t-label-small`}>{mmss(72)}</span>
          </span>
        </span>
      </div>
      <main className={styles.screen}>
        <h1 className="t-heading-h2">Exposure</h1>
        <p className={`${styles.muted} ${styles.lead} t-body-small`}>
          Short videos of real people feeling strong emotions. Watch them every day, and your reaction gets smaller and&nbsp;slower.
        </p>
        <div className={styles.facts}>
          <div>
            <p className="t-heading-h5">15 minutes</p>
            <p className={`${styles.muted} t-label-small`}>A day, then keep going</p>
          </div>
          <div>
            <p className="t-heading-h5">Just watch</p>
            <p className={`${styles.muted} t-label-small`}>No task and no score</p>
          </div>
        </div>
        <Button tone="inverse">
          Start watching
        </Button>
      </main>
      <BottomNav active="exposure" tone="dark" />
    </div>
  )
}
