import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { Player } from '../components/Player'
import { Icon } from '../components/Icon'
import cover from '../assets/sand/copertina.webp'
import created from '../assets/sand/profilo-creato.webp'
import { exposureDefinition, moduleSummary, programGoal, userPath } from '../data/training'
import { introVideo } from '../data/videos'
import styles from './PersonalizedProgram.module.css'

/* Figma: «Program — Exposed / Disguised / Dramatic / Absolute · H Griglia alleggerita»
   (1101:10919, 1101:10961, 1101:11002, 1101:11043), con il video introduttivo.
   Le tappe sono quelle del percorso del profilo: solo la prima è aperta. */
export function PersonalizedProgram() {
  const navigate = useNavigate()
  const path = userPath()
  /* I mesi che portano ad Absolute, poi il GOAL; Core viene dopo e non finisce.
     Per Absolute non ci sono mesi prima: Absolute è il punto di partenza. */
  const months: Stage[] = path
    .filter((module) => !module.maintenance)
    .map((module, index) => ({
      label: `MONTH ${index + 1}`,
      title: module.title,
      promise: module.promise,
      stats: [moduleSummary(module)],
      locked: index > 0,
    }))
  const core = path.find((module) => module.maintenance)
  const start = months.length === 0
  const stages: Stage[] = [
    ...months,
    { label: start ? 'START' : programGoal.label, promise: programGoal.text, locked: false },
  ]
  if (core) {
    stages.push({
      label: `FROM MONTH ${months.length + 1}`,
      title: core.title,
      promise: core.promise,
      stats: [moduleSummary(core), 'Back to the centre every 3 months'],
      locked: !start,
    })
  }
  /* L'immagine della schermata successiva si scarica già qui. */
  useEffect(() => {
    new Image().src = created
  }, [])

  return (
    <div className={styles.page}>
      <AppHeader label="Your programme" />
      <main className={styles.screen}>
        <div className={styles.content}>
          <h1 className={`${styles.title} t-heading-h3`}>
            Your Absolute
            <br />
            programme
          </h1>
          {/* Video introduttivo del profilo (Intro … V2). Alla fine si passa all'attivazione
              del programma, come con «Accept your programme» (David, 17 dic). */}
          <Player video={introVideo()} label="Intro video" rounded onEnded={() => navigate('/program/active')} />
          <ol className={styles.schema}>
            {stages.map((stage) => (
              <li key={stage.label} className={styles.stage}>
                {stage.locked ? (
                  <span className={`${styles.marker} ${styles.locked}`}>
                    <Icon name="lock" />
                    <span className="visually-hidden">Locked</span>
                  </span>
                ) : (
                  <img src={cover} alt="" width={689} height={689} className={styles.marker} />
                )}
                <div className={styles.text}>
                  <p className="t-label-small">{stage.label}</p>
                  {stage.title && <h2 className="t-heading-h4">{stage.title}</h2>}
                  <p className="t-body-small">{stage.promise}</p>
                  {stage.stats && (
                    <p className={`${styles.stats} t-caption`}>
                      {stage.stats.map((line, i) => (
                        <span key={line}>
                          {i > 0 && <br />}
                          {line}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <div className={styles.definition}>
            <p className="t-label-small">WHAT IS EXPOSURE</p>
            <p className="t-body-small">{exposureDefinition}</p>
          </div>
        </div>
        <p className={`${styles.closing} t-label-default`}>
          Built on your
          <br />
          Resonance report.
        </p>
        <Button to="/program/active">Accept your programme</Button>
      </main>
    </div>
  )
}

type Stage = { label: string; title?: string; promise: string; stats?: string[]; locked: boolean }
