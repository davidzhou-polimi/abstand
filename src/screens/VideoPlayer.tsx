import { Navigate, useParams } from 'react-router'
import { MetaLabel } from '../components/MetaLabel'
import { DemoPlayer } from '../components/DemoPlayer'
import { TopBar } from '../components/TopBar'
import { CURRENT_MONTH, lessonInMonth, lessonMeta } from '../data/training'
import styles from './VideoPlayer.module.css'

/* Figma: «Player · G» (1101:10197). Il player è dimostrativo:
   tempi e avanzamento sono quelli del mock (02:34 su 15:00). */
const subtitles = [
  { lines: ['Your body reacts', 'before you notice.'], active: false },
  { lines: ['Then you decide,', 'but not on your own.'], active: true },
  { lines: ['Each day of Exposure makes', 'the reaction smaller and slower.'], active: false },
]

export function VideoPlayer() {
  const { number = '' } = useParams()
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

      {/* Il video è dimostrativo: play porta a «Lesson complete», che segna la lezione come fatta. */}
      <DemoPlayer label="Demo video" elapsed={154} total={900} playTo={`/training/video/${lesson.number}/complete`} />

      <div className={styles.details}>
        <h1 className="t-heading-h4">{lesson.title}</h1>
        <p className="t-caption">
          <MetaLabel text={lessonMeta(module, lesson)} />
        </p>
      </div>

      <section className={styles.subtitles} aria-label="Subtitles">
        <div className={styles.subtitlesHeader}>
          <p className="t-label-small">SUBTITLES</p>
          <p className="t-label-small">ENGLISH</p>
        </div>
        <div className={styles.lines}>
          {subtitles.map((subtitle) => (
            <p key={subtitle.lines[0]} className={`${styles.line} ${subtitle.active ? styles.active : ''} t-heading-h4`}>
              {subtitle.lines.map((line) => (
                <span key={line} className={styles.subtitleLine}>
                  {line}
                </span>
              ))}
            </p>
          ))}
        </div>
        <span aria-hidden="true" />
      </section>
    </main>
  )
}
