import { Navigate, useNavigate, useParams } from 'react-router'
import { MetaLabel } from '../components/MetaLabel'
import { Player } from '../components/Player'
import { TopBar } from '../components/TopBar'
import { CURRENT_MONTH, lessonInMonth, lessonMeta } from '../data/training'
import { introVideo } from '../data/videos'
import styles from './VideoPlayer.module.css'

/* Figma: «Player · G» (1101:10197). Il player è orizzontale, con i sottotitoli dentro il
   video: la fascia dei sottotitoli sotto il video non c'è più (decisione di David, 17 dic).
   Finché mancano i video delle lezioni si vede l'introduzione del profilo; alla fine del
   video si passa a «Lesson complete», che segna la lezione come fatta. */
export function VideoPlayer() {
  const { number = '' } = useParams()
  const navigate = useNavigate()
  const found = lessonInMonth(number)
  if (!found) return <Navigate to="/training" replace />
  const { module, lesson, week } = found

  return (
    <main className={styles.page}>
      <TopBar
        left={{ back: `/training/video/${lesson.number}` }}
        label={`MONTH ${CURRENT_MONTH} / WEEK ${week}`}
        right={null}
      />

      <Player
        video={introVideo()}
        label={lesson.kind === 'exercise' ? 'Exercise' : 'Lesson'}
        onEnded={() => navigate(`/training/video/${lesson.number}/complete`)}
      />

      <div className={styles.details}>
        <h1 className="t-heading-h4">{lesson.title}</h1>
        <p className="t-caption">
          <MetaLabel text={lessonMeta(module, lesson)} />
        </p>
      </div>
    </main>
  )
}
