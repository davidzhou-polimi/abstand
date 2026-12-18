import { Link } from 'react-router'
import { MetaLabel } from '../components/MetaLabel'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { BottomNav } from '../components/BottomNav'
import cover from '../assets/sand/copertina.webp'
import sample from '../assets/sand/campione.webp'
import {
  CURRENT_MONTH,
  currentModule,
  isUnlocked,
  lessonMeta,
  moduleSummary,
  releasedExtras,
  weekExercises,
  type Lesson,
  type Module,
} from '../data/training'
import { completedLessons } from '../data/progress'
import styles from './TrainingVideos.module.css'

/* Figma: «Training — Outer · G» (1101:9653) e «Training — Core · G» (1101:10543).
   Lista delle lezioni approvata da David (decisore dei componenti, giro 5, 17 dic): niente
   schede, linee né griglia, separa solo lo spazio. L'immagine c'è una volta sola, sulla
   prossima lezione da fare. Numero nel quadrato 40 radius/sm: pieno se aperta o fatta,
   vuoto se viene dopo (niente lucchetto né grigio); la fatta ha la spunta a destra. */
type State = 'open' | 'done' | 'locked'

export function TrainingVideos() {
  const module = currentModule()
  const done = completedLessons()
  const state = (lesson: Lesson): State =>
    done.includes(lesson.number) ? 'done' : isUnlocked(module, lesson) ? 'open' : 'locked'
  /* La settimana in corso è la prima con una lezione aperta e non ancora fatta. */
  const current = module.weeks.find((w) => w.lessons.some((l) => state(l) === 'open'))?.number
  /* La prossima da fare: la prima lezione aperta e non ancora fatta. */
  const next = module.weeks.flatMap((w) => w.lessons).find((l) => state(l) === 'open')?.number

  return (
    <div className={styles.page}>
      <TopBar left={{ logo: true }} label={`YOUR PROGRAMME / MONTH ${CURRENT_MONTH}`} right={null} />
      <main className={styles.screen}>
        <header className={styles.header}>
          <div className={styles.titleRow}>
            <h1 className="t-heading-h1">{module.title}</h1>
            <img src={sample} alt="" width={708} height={708} className={styles.sample} />
          </div>
          {/* Le due frasi di seguito, senza a capo forzato: con l'a capo restava «you,» da sola. */}
          <p className="t-body-default" style={{ textWrap: 'pretty' }}>
            {module.description[0]} {module.description[1]}
          </p>
          <p className={`${styles.summary} t-caption`}>{moduleSummary(module)}</p>
        </header>
        <div className={styles.collection}>
          {module.maintenance ? (
            <Maintenance module={module} done={done} />
          ) : (
            module.weeks.map((week) => (
              <section key={week.number} className={styles.week}>
                <SectionHeader
                  current={week.number === current}
                  title={`WEEK ${week.number} OF ${module.weeks.length}`}
                  count={`${week.lessons.filter((l) => done.includes(l.number)).length} / ${week.lessons.length} DONE`}
                />
                <div className={styles.lessons}>
                  {week.lessons.map((lesson) => (
                    <LessonRow
                      key={lesson.number}
                      lesson={lesson}
                      state={state(lesson)}
                      meta={lessonMeta(module, lesson)}
                      next={lesson.number === next}
                      numbered
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </main>
      <BottomNav active="programme" />
    </div>
  )
}

/* «Allenamento / Intestazione sezione»: Label/Small. La settimana in corso ha la
   freccia da 12 e il testo color/text/primary, le altre color/text/secondary. */
function SectionHeader({ title, count, current }: { title: string; count?: string; current: boolean }) {
  return (
    <h2 className={`${styles.sectionHeader} ${current ? styles.current : ''} t-label-small`}>
      <span className={styles.sectionTitle}>
        {current && <Icon name="arrow-right" size={12} />}
        {title}
      </span>
      {count && <span>{count}</span>}
    </h2>
  )
}

/* Core, il mantenimento: in cima lo status, che verifica solo il test al centro; sotto
   i due esercizi della settimana e gli extra facoltativi. Chi arriva dal QR ha appena
   fatto il test. */
function Maintenance({ module, done }: { module: Module; done: string[] }) {
  const exercises = weekExercises(module)
  const doneCount = exercises.filter((l) => done.includes(l.number)).length
  const extras = releasedExtras(module)
  return (
    <>
      <section className={styles.status}>
        <p className="t-label-small">YOUR STATUS, VERIFIED AT THE CENTRE</p>
        <p className="t-heading-h3">Absolute</p>
        <p className="t-body-small">Last assessment today.</p>
        <p className={`${styles.statusNext} t-label-small`}>NEXT ASSESSMENT IN 12 WEEKS</p>
        <span className={styles.statusTrack} aria-hidden="true" />
      </section>
      <section className={styles.week}>
        <SectionHeader current title="THIS WEEK" count={`${doneCount} / ${exercises.length} DONE`} />
        <div className={styles.lessons}>
          {exercises.map((lesson) => (
            <LessonRow
              key={lesson.number}
              lesson={lesson}
              state={done.includes(lesson.number) ? 'done' : 'open'}
              meta={lessonMeta(module, lesson)}
              numbered={false}
            />
          ))}
        </div>
      </section>
      <section className={styles.week}>
        <SectionHeader current={false} title="EXTRA" />
        <div>
          {extras.map((lesson, i) => (
            <Link key={lesson.number} to={`/training/video/${lesson.number}`} className={styles.extra}>
              <span className={styles.extraCover}>
                <Icon name="play" size={20} />
              </span>
              <span className={styles.extraText}>
                <span className={`${styles.extraMeta} t-label-small`}>
                  <MetaLabel text={lessonMeta(module, lesson)} />
                  {i === 0 && <span className={`${styles.tag} t-label-small`}>NEW</span>}
                </span>
                <span className="t-heading-h5">{lesson.title}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

/* In Figma il «·» della riga meta ha due spazi per parte. */

function LessonRow({
  lesson,
  state,
  meta,
  next = false,
  numbered,
}: {
  lesson: Lesson
  state: State
  meta: string
  next?: boolean
  numbered: boolean
}) {
  const image = lesson.kind === 'exercise' ? sample : cover
  const row = (
    <span className={styles.rowLine}>
      {numbered && (
        <span className={`${styles.number} ${state === 'locked' ? styles.numberLater : ''} t-heading-h5`}>
          {lesson.number}
        </span>
      )}
      <span className={styles.text}>
        <span className={`${styles.meta} t-label-small`}><MetaLabel text={meta} /></span>
        <span className="t-heading-h6">{lesson.title}</span>
      </span>
      {state === 'done' && (
        <span className={styles.check}>
          <Icon name="check" size={20} />
          <span className="visually-hidden">Completed</span>
        </span>
      )}
    </span>
  )
  if (state === 'locked')
    return (
      <div className={`${styles.row} ${styles.rowLater}`} aria-disabled="true">
        {row}
      </div>
    )
  return (
    <Link to={`/training/video/${lesson.number}`} className={styles.row}>
      {next && (
        <span className={styles.nextCover}>
          <img src={image} alt="" className={styles.coverImage} />
          <span className={`${styles.nextTag} t-label-small`}>NEXT</span>
        </span>
      )}
      {row}
    </Link>
  )
}
