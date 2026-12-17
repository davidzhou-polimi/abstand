import { useSearchParams } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { AREA_NAME, FILM_ORDER, sampleFilms, sampleReport } from '../data/report'
import styles from './ResonanceReport.module.css'

/* Prova del referto nuovo (17 dic 2026): un film alla volta, le emozioni comparse sul volto
   tutte allo stesso livello e la risposta del corpo in % rispetto al riposo.
   ?v=lista (consigliata) | griglia. Niente radar né µS: lo schermo della cabina mostra già
   piatto e curve, i microsiemens sono bocciati per il pubblico. */
const pad = (n: number) => String(n).padStart(2, '0')

function Header() {
  return (
    <header className={styles.header}>
      <p className="t-caption">Resonance report · No. {sampleReport.number}</p>
      <h1 className="t-heading-h3">Film by film</h1>
      <p className={`${styles.lead} t-body-small`}>
        For each film: the emotions that appeared on your face, and how much your body responded.
      </p>
    </header>
  )
}

function List() {
  return (
    <ol className={styles.list}>
      {sampleFilms.map((f, i) => (
        <li key={f.film} className={styles.film}>
          <div className={styles.filmName}>
            <p className="t-label-small">{pad(i + 1)}</p>
            <h2 className="t-heading-h5">{AREA_NAME[f.film]}</h2>
          </div>
          <dl className={styles.rows}>
            <div>
              <dt className="t-label-small">FACE</dt>
              <dd className={`${styles.stack} t-label-large`}>
                {f.face.length === 0
                  ? 'No emotion'
                  : f.face.map((e) => (
                      <span key={e.emotion} className={styles.emo}>
                        {AREA_NAME[e.emotion]} <span className={styles.sec}>{e.seconds}&nbsp;s</span>
                      </span>
                    ))}
              </dd>
            </div>
            <div>
              <dt className="t-label-small">BODY</dt>
              <dd className="t-label-large">+{f.body}% <span className={styles.sec}>from rest</span></dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  )
}

/* Griglia: righe = film, colonne = emozioni sul volto (stesso ordine), ultima colonna = corpo.
   Quadrato pieno dove l'emozione è comparsa, con i secondi; vuoto dove no. */
function Grid() {
  return (
    <div className={styles.gridWrap}>
      <div className={styles.gridHead}>
        <span />
        {FILM_ORDER.map((e) => (
          <span key={e} className={`${styles.colName} t-label-small`}>
            {AREA_NAME[e].toUpperCase()}
          </span>
        ))}
        <span className={`${styles.colName} t-label-small`}>BODY</span>
      </div>
      {sampleFilms.map((f, i) => (
        <div key={f.film} className={styles.gridRow}>
          <p className={`${styles.rowName} t-label-default`}>
            <span className="t-label-small">{pad(i + 1)}</span> {AREA_NAME[f.film]}
          </p>
          {FILM_ORDER.map((e) => {
            const hit = f.face.find((x) => x.emotion === e)
            return (
              <span key={e} className={`${styles.cell} ${hit ? styles.on : ''} t-label-small`}>
                {hit ? `${hit.seconds}s` : ''}
              </span>
            )
          })}
          <span className={`${styles.body} t-label-default`}>+{f.body}%</span>
        </div>
      ))}
      <p className={`${styles.note} t-body-small`}>Seconds each emotion stayed on your face. Body: change from rest.</p>
    </div>
  )
}

export function ResonanceReport() {
  const [params] = useSearchParams()
  const v = params.get('v') ?? 'lista'
  return (
    <div className={styles.page}>
      <AppHeader label="Resonance report" />
      <main className={styles.screen}>
        <div className={styles.content}>
          <Header />
          {v === 'griglia' ? <Grid /> : <List />}
        </div>
        <Button to="/profile">Create my profile</Button>
      </main>
    </div>
  )
}
