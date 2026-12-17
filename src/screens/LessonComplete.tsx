import { useEffect, useState } from 'react'
import { MetaLabel } from '../components/MetaLabel'
import { Navigate, useParams } from 'react-router'
import { Button } from '../components/Button'
import { OutlineButton } from '../components/OutlineButton'
import { TopBar } from '../components/TopBar'
import { Icon } from '../components/Icon'
import sample from '../assets/sand/campione.webp'
import { CURRENT_MONTH, lessonInMonth, lessonMeta, lessonsOf, weekExercises, type Lesson } from '../data/training'
import { completedLessons, markCompleted } from '../data/progress'
import styles from './LessonComplete.module.css'

/* Figma: «Lesson complete · G» (1101:10326). */
const feedbackOptions = ['A little helpful', 'Somewhat helpful', 'Very helpful'] as const

export function LessonComplete() {
  const { number = '' } = useParams()
  const found = lessonInMonth(number)
  /* Variabili Figma «Feedback lezione 01 / utilita/…»: una scelta sola, facoltativa. */
  const [helpful, setHelpful] = useState<(typeof feedbackOptions)[number] | null>(null)
  useEffect(() => {
    if (found) markCompleted(found.lesson.number)
  }, [found])
  if (!found) return <Navigate to="/training" replace />
  const { module, lesson, week, role } = found
  /* Nei moduli si conta il mese e si va alla lezione dopo. In Mind si contano i due
     esercizi della settimana e si va all'altro se manca; dopo un extra non si conta niente. */
  let progress: { done: number; total: number; label: string } | null
  let next: Lesson | undefined
  if (!module.maintenance) {
    const lessons = lessonsOf(module)
    const index = lessons.findIndex((l) => l.number === lesson.number)
    progress = { done: index + 1, total: lessons.length, label: 'LESSONS COMPLETED' }
    next = lessons[index + 1]
  } else if (role === 'exercise') {
    const exercises = weekExercises(module)
    const done = completedLessons()
    const isDone = (l: Lesson) => l.number === lesson.number || done.includes(l.number)
    progress = { done: exercises.filter(isDone).length, total: exercises.length, label: 'EXPOSURE THIS WEEK' }
    next = exercises.find((l) => !isDone(l))
  } else {
    progress = null
    next = undefined
  }
  const nextIsExercise = next?.kind === 'exercise'

  return (
    <main className={styles.page}>
      {/* A lezione finita non si torna al player: la X riporta al percorso, a sinistra niente. */}
      <TopBar
        left={null}
        label={`MONTH ${CURRENT_MONTH} / WEEK ${week}`}
        right={{ close: '/training', label: 'Close and return to your training' }}
      />

      <section className={styles.confirmation}>
        <p className="t-body-default">{lesson.title}</p>
        <div className={styles.badge}>
          <Icon name="lesson-complete" size={48} />
          <h1 className="t-heading-h3">{lesson.kind === 'exercise' ? 'Exposure complete' : 'Lesson complete'}</h1>
        </div>
        {progress && (
          <>
            <p className="t-caption">
              {progress.done} OF {progress.total} {progress.label}
            </p>
            <div className={styles.progress}>
              <span style={{ width: `${(progress.done / progress.total) * 100}%` }} />
            </div>
          </>
        )}
      </section>

      <div className={styles.feedbackWrap}>
        <section className={styles.feedback}>
          <h2 className="t-label-large">
            How helpful was this?<span className={styles.optional}> (Optional)</span>
          </h2>
          <div className={styles.options} role="group" aria-label="How helpful was this?">
            {feedbackOptions.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={helpful === option}
                onClick={() => setHelpful(helpful === option ? null : option)}
                className={`${styles.option} t-label-default`}
              >
                {option}
              </button>
            ))}
          </div>
        </section>
      </div>

      {next && (
        <section className={styles.next}>
          <h2 className="t-label-small">{nextIsExercise ? 'NEXT EXPOSURE' : 'NEXT LESSON'}</h2>
          <div className={styles.nextCard}>
            <span className={styles.nextCover}>
              <img src={sample} alt="" className={styles.nextImage} />
              {!module.maintenance && <span className={`${styles.nextNumber} t-heading-h2`}>{next.number}</span>}
            </span>
            <span className={styles.nextText}>
              <span className={`${styles.nextMeta} t-label-small`}><MetaLabel text={lessonMeta(module, next)} /></span>
              <span className="t-heading-h5">
                {next.nextLessonLines
                  ? next.nextLessonLines.map((line) => (
                      <span key={line} className={styles.nextLine}>
                        {line}
                      </span>
                    ))
                  : next.title}
              </span>
            </span>
          </div>
        </section>
      )}

      <div className={styles.actions}>
        {next && (
          <Button to={`/training/video/${next.number}`}>
            {nextIsExercise ? 'Next Exposure' : 'Next lesson'}
          </Button>
        )}
        <OutlineButton to="/training">
          Back to your programme
        </OutlineButton>
      </div>
    </main>
  )
}
