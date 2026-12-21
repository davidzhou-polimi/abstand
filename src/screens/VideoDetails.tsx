import { Navigate, useParams } from 'react-router'
import { MetaLabel } from '../components/MetaLabel'
import { Button } from '../components/Button'
import { TopBar } from '../components/TopBar'
import { lessonReady } from '../data/programme'
import { CURRENT_MONTH, lessonInMonth, lessonMeta } from '../data/training'
import styles from './VideoDetails.module.css'

/* Figma: «Details · G» (1101:10151). In Figma le tre sezioni sono segnaposto (tre volte
   «IN THIS LESSON» con lo stesso testo): qui restano le tre sezioni vere della lezione. */
export function VideoDetails() {
  const { number = '' } = useParams()
  const found = lessonInMonth(number)
  if (!found || !lessonReady(number)) return <Navigate to="/training" replace />
  const { module, lesson, week } = found
  /* Le parole seguono il tipo: l'esposizione si chiama «Exposure» (mai «dose», metafora interna – David 17 dic) in tutte le schermate. */
  const dose = lesson.kind === 'exercise'

  return (
    <main className={styles.page}>
      <TopBar left={{ back: '/training' }} label={`MONTH ${CURRENT_MONTH} / WEEK ${week}`} right={null} />

      <div className={styles.band}>
        {!module.maintenance && <p className="t-heading-h1">{lesson.number}</p>}
        <div className={styles.bandText}>
          <p className="t-caption">
            <MetaLabel text={lessonMeta(module, lesson)} />
          </p>
          <h1 className="t-heading-h4">{lesson.title}</h1>
        </div>
      </div>

      <div className={styles.scroll}>
        <section className={styles.section}>
          <h2 className="t-label-small">{dose ? 'WHAT YOU’LL SEE' : 'IN THIS LESSON'}</h2>
          <p className="t-body-default">{lesson.inThisLesson}</p>
        </section>
        {dose && lesson.whatYoullPractice && (
          <section className={styles.section}>
            <h2 className="t-label-small">HOW IT WORKS</h2>
            <p className="t-body-default">{lesson.whatYoullPractice}</p>
          </section>
        )}
        {dose && lesson.afterTheLesson && (
          <section className={styles.section}>
            <h2 className="t-label-small">AFTER EXPOSURE</h2>
            <p className="t-body-default">{lesson.afterTheLesson}</p>
          </section>
        )}
      </div>

      <div className={styles.action}>
        <Button to={dose ? '/exposure' : `/training/video/${lesson.number}/player`}>
          {dose ? 'Start Exposure' : 'Start lesson'}
        </Button>
      </div>
    </main>
  )
}
