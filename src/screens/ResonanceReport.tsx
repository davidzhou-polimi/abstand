import { useSearchParams } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { AREA_NAME, FILM_ORDER, sampleFilms, sampleReport } from '../data/report'

/* Limite oltre il quale un confine cede (ipotesi per il mock): pelle +25% dal riposo,
   volto: qualsiasi emozione sopra il limite 0,20 dello schermo. */
const BODY_LIMIT = 25
import styles from './ResonanceReport.module.css'

/* Piatti di sabbia per film (giro 3): resi con la libreria della cabina (abstand-sand.js),
   spicchi del volto accesi dove l'emozione è comparsa, anello interno = pelle. */
const plates = import.meta.glob('../assets/sand/referto/*.png', { eager: true, import: 'default' }) as Record<string, string>
const plate = (tone: 'dark' | 'light', film: string) => plates[`../assets/sand/referto/${tone}-${film}.png`]
const SLUG: Record<string, string> = { joy: 'euphoria', anger: 'rage', sadness: 'despair', disgust: 'revulsion', fear: 'panic' }

/* Prova del referto nuovo (17 dic 2026): un film alla volta, le emozioni comparse sul volto
   tutte allo stesso livello e la risposta del corpo in % rispetto al riposo.
   ?v=lista (consigliata) | griglia. Niente radar né µS: lo schermo della cabina mostra già
   piatto e curve, i microsiemens sono bocciati per il pubblico. */
const pad = (n: number) => String(n).padStart(2, '0')

function Header({ serious = false }: { serious?: boolean }) {
  return (
    <header className={styles.header}>
      <p className="t-caption">Resonance report · No. {sampleReport.number}</p>
      <h1 className="t-heading-h3">{serious ? 'How other people\u2019s emotions reached you' : 'Video by video'}</h1>
      {!serious && (
        <p className={`${styles.lead} t-body-small`}>
          For each film: the emotions that appeared on your face, and how much your body responded.
        </p>
      )}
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


/* Versione «centro serio» (17 dic, sera): prima il riepilogo (quanto ti condizionano
   le emozioni degli altri), poi la tabella come un referto di laboratorio: filetti sottili,
   numeri in mono, segno ● ceduto / ○ retto come sullo schermo della cabina. */
function Serious() {
  const faceGave = sampleFilms.filter((f) => f.face.length > 0).length
  const other = sampleFilms.filter((f) => f.face.some((e) => e.emotion !== f.film)).length
  const bodyGave = sampleFilms.filter((f) => f.body > BODY_LIMIT).length
  const maxBody = sampleFilms.reduce((a, b) => (b.body > a.body ? b : a))
  return (
    <div className={styles.serious}>
      <section className={styles.summary}>
        <p className="t-label-small">SUMMARY</p>
        <dl className={styles.facts}>
          <div>
            <dt className="t-heading-h4">{faceGave}<span className={styles.of}>/5</span></dt>
            <dd className="t-body-small">videos in which your face reacted. In {other}, with an emotion other than the one on screen.</dd>
          </div>
          <div>
            <dt className="t-heading-h4">{bodyGave}<span className={styles.of}>/5</span></dt>
            <dd className="t-body-small">films in which your body went past its limit. Highest: {AREA_NAME[maxBody.film]}, +{maxBody.body}% from rest.</dd>
          </div>
        </dl>
      </section>

      <section>
        <p className={`${styles.tableTitle} t-label-small`}>RESULTS BY FILM</p>
        <div className={styles.tHead}>
          <span className="t-label-small">FILM</span>
          {FILM_ORDER.map((e) => (
            <span key={e} className={`${styles.tCol} t-micro`}>{AREA_NAME[e].slice(0, 3).toUpperCase()}</span>
          ))}
          <span className={`${styles.tBody} t-label-small`}>BODY</span>
        </div>
        {sampleFilms.map((f, i) => (
          <div key={f.film} className={styles.tRow}>
            <span className="t-label-default">
              <span className={styles.muted}>{pad(i + 1)}</span> {AREA_NAME[f.film]}
            </span>
            {FILM_ORDER.map((e) => {
              const hit = f.face.find((x) => x.emotion === e)
              return (
                <span key={e} className={`${styles.tCell} ${e === f.film ? styles.diag : ''} t-body-small`}>
                  {hit ? `${hit.seconds}s` : '–'}
                </span>
              )
            })}
            <span className={`${styles.tBody} t-body-small`}>
              +{f.body}% <span className={styles.mark}>{f.body > BODY_LIMIT ? '●' : '○'}</span>
            </span>
          </div>
        ))}
        <div className={styles.legendBox}>
          <p className="t-micro">FACE · seconds each emotion stayed on your face, above the limit. EUP Euphoria, RAG Rage, DES Despair, REV Revulsion, PAN Panic. Shaded: the emotion of the video.</p>
          <p className="t-micro">BODY · change in skin response from rest before the video. ● past the limit (+{BODY_LIMIT}%) ○ within.</p>
        </div>
      </section>
    </div>
  )
}


/* A · Panoramica: i cinque piatti nei moduli della griglia (2 × 3), il sesto modulo
   è il riepilogo. Testi minimi in maschera. */
function Plates() {
  const other = sampleFilms.filter((f) => f.face.some((e) => e.emotion !== f.film)).length
  const cells = 6
  return (
    <div className={styles.pGrid}>
      {sampleFilms.map((f, i) => (
        <figure key={f.film} className={styles.pCell}>
          <img src={plate('dark', SLUG[f.film])} alt="" className={styles.pImg} />
          <figcaption className={styles.pCap}>
            <span className="t-label-small mask">{pad(i + 1)} {AREA_NAME[f.film]}</span>
          </figcaption>
          <p className={`${styles.pFace} t-micro`}>
            <span className="mask">
              {f.face.map((e) => `${AREA_NAME[e.emotion]} ${e.seconds}s`).join(' · ')}
            </span>
          </p>
        </figure>
      ))}
      <div className={`${styles.pCell} ${styles.pSum}`}>
        <p className="t-heading-h2">{other}<span className={styles.ofDark}>/5</span></p>
        <p className="t-label-small">videos in which your face showed another emotion</p>
      </div>
      {Array.from({ length: 4 * 3 }, (_, k) => (
        <span
          key={k}
          className={styles.pDot}
          style={{ left: `${(k % 3) * 50}%`, top: `${Math.floor(k / 3) * (100 / 3)}%` }}
        />
      ))}
      <span className={styles.pCount} hidden>{cells}</span>
    </div>
  )
}

/* B · Un film per schermata: piatto grande con i nomi degli spicchi intorno (come sullo
   schermo della cabina), sotto le emozioni comparse e il corpo. Qui il film 03. */
const AROUND: [string, number, number][] = [
  ['EUPHORIA', 50, 1], ['RAGE', 97, 36], ['DESPAIR', 80, 93], ['REVULSION', 20, 93], ['PANIC', 3, 36],
]
function OneFilm() {
  const i = 2
  const f = sampleFilms[i]
  return (
    <div className={styles.one}>
      <div className={styles.pager}>
        {sampleFilms.map((x, k) => (
          <span key={x.film} className={`t-label-small ${k === i ? styles.pagerOn : ''}`}>{pad(k + 1)}</span>
        ))}
      </div>
      <div className={styles.bigWrap}>
        <img src={plate('dark', SLUG[f.film])} alt="" className={styles.bigImg} />
        {AROUND.map(([n, x, y]) => (
          <span key={n} className={`${styles.around} t-micro`} style={{ left: `${x}%`, top: `${y}%` }}>{n}</span>
        ))}
      </div>
      <h2 className="t-heading-h3">{AREA_NAME[f.film]}</h2>
      <dl className={styles.oneRows}>
        <div>
          <dt className="t-label-small">FACE</dt>
          <dd className="t-label-large">
            {f.face.map((e) => (
              <span key={e.emotion}>{AREA_NAME[e.emotion]} <span className={styles.ofDark}>{e.seconds}s</span></span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="t-label-small">BODY</dt>
          <dd className="t-label-large">+{f.body}% <span className={styles.ofDark}>from rest</span></dd>
        </div>
      </dl>
    </div>
  )
}

export function ResonanceReport() {
  const [params] = useSearchParams()
  const v = params.get('v') ?? 'lista'
  const dark = v === 'piatti' || v === 'uno'
  return (
    <div className={styles.page} data-tone={dark ? 'dark' : undefined}>
      <AppHeader label="Resonance report" />
      <main className={styles.screen}>
        <div className={styles.content}>
          {dark ? (
            <header className={styles.header}>
              <p className="t-caption">Resonance report · No. {sampleReport.number}</p>
              <h1 className="t-heading-h3">{v === 'uno' ? 'Video by video' : 'Five videos'}</h1>
            </header>
          ) : (
            <Header serious={v === 'referto'} />
          )}
          {v === 'piatti' ? <Plates /> : v === 'uno' ? <OneFilm /> : v === 'referto' ? <Serious /> : v === 'griglia' ? <Grid /> : <List />}
        </div>
        <Button to="/profile" tone={dark ? 'inverse' : undefined}>Create my profile</Button>
      </main>
    </div>
  )
}
