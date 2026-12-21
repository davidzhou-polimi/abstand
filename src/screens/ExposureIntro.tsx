import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { BottomNav } from '../components/BottomNav'
import { Button } from '../components/Button'
import { FEED, exposureSeen, markExposureSeen, mmss } from '../data/exposure'
import styles from './ExposureIntro.module.css'

/* Primo ingresso in Exposure (decisore feed, giro 12, scelta A): fondo nero pieno, sopra tre
   video del feed a ventaglio, le scritte in basso. «Exposure» compare solo nel titolo e nel menu.
   Il pulsante segna la spiegazione come vista e apre il feed. */
export function ExposureIntro() {
  const navigate = useNavigate()
  /* Dalla seconda volta il menu porta dritto al feed; ?intro=1 la mostra di nuovo. */
  const [params] = useSearchParams()
  if (exposureSeen() && !params.has('intro')) return <Navigate to="/exposure/feed" replace />
  const [front, left, right] = [FEED[1], FEED[2], FEED[4]]
  const start = () => {
    markExposureSeen()
    navigate('/exposure/feed')
  }
  return (
    <div className={styles.page} data-tone="dark">
      <div className={styles.fan} aria-hidden="true">
        <img src={left.frame} alt="" className={`${styles.card} ${styles.left}`} />
        <img src={right.frame} alt="" className={`${styles.card} ${styles.right}`} />
        <span className={`${styles.card} ${styles.front}`}>
          <img src={front.frame} alt="" />
          <span className={styles.cardLabel}>
            <span className="t-label-default">{front.emotion}</span>
            <span className={`${styles.muted} t-label-small`}>{mmss(front.seconds)}</span>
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
        <Button tone="inverse" onClick={start}>
          Start watching
        </Button>
      </main>
      <BottomNav active="exposure" tone="dark" />
    </div>
  )
}
