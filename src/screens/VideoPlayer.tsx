import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Icon } from '../components/Icon'
import { MetaLabel } from '../components/MetaLabel'
import { CURRENT_MONTH, lessonInMonth, lessonMeta, lessonsOf } from '../data/training'
import styles from './VideoPlayer.module.css'

/* Player delle lezioni, direzione «A Corso» (decisore feed, giro 9, scelta di David 18 dic):
   video in alto con comandi, tempi e barra DENTRO il video; sotto settimana, titolo, azioni,
   descrizione e due schede, «Chapters» e «Up next». Icone del set del Brand book; Save,
   Transcript e Download disegnate con le stesse regole (tratto 1,5, angoli vivi).
   Il video è un segnaposto: play porta a «Lesson complete», che segna la lezione come fatta. */

/* Capitoli dimostrativi della lezione Inner 02, la lezione di prova del decisore. */
const CHAPTERS: Record<string, { title: string; start: string }[]> = {
  'inner-02': [
    { title: 'Staying calm by force', start: '0:00' },
    { title: 'Nothing to do', start: '3:10' },
    { title: 'Why Exposure asks nothing', start: '7:45' },
    { title: 'What changes', start: '10:20' },
  ],
}

const ELAPSED = 254
const TOTAL = 760

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

function Stroke({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="butt" strokeLinejoin="miter" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

const ACTIONS = [
  { label: 'Save', d: 'M6.75 3.75h10.5v16.5L12 16.5l-5.25 3.75z' },
  { label: 'Transcript', d: 'M4 6h16M4 12h16M4 18h10' },
  { label: 'Download', d: 'M12 3.5v12M6.75 10.5L12 15.75l5.25-5.25M4 20.25h16' },
]

export function VideoPlayer() {
  const { number = '' } = useParams()
  const [tab, setTab] = useState<'chapters' | 'next'>('chapters')
  const found = lessonInMonth(number)
  if (!found) return <Navigate to="/training" replace />
  const { module, lesson, week } = found
  const weekTitle = module.weeks[week - 1]?.title ?? ''
  const chapters = CHAPTERS[`${module.id}-${lesson.number}`]
  const all = lessonsOf(module)
  const upNext = all.slice(all.indexOf(lesson) + 1, all.indexOf(lesson) + 4)
  const current = tab === 'chapters' && chapters ? 'chapters' : 'next'

  return (
    <main className={styles.page}>
      <section className={styles.video} data-tone="dark" aria-label="Video player">
        <span className={`${styles.placeholder} t-label-small`}>Video placeholder</span>
        <div className={styles.top}>
          <Link to={`/training/video/${lesson.number}`} className={styles.icon} aria-label="Back">
            <Icon name="arrow-left" />
          </Link>
          <p className="t-label-small">
            {module.title}, lesson {lesson.number}
          </p>
          <button type="button" className={styles.icon} aria-label="Full screen">
            <Icon name="fullscreen" />
          </button>
        </div>
        <div className={styles.controls}>
          <button type="button" className={styles.icon} aria-label="Back 10 seconds">
            <Icon name="rewind-10" size={28} />
          </button>
          <Link to={`/training/video/${lesson.number}/complete`} className={styles.play} aria-label="Play">
            <Icon name="play" />
          </Link>
          <button type="button" className={styles.icon} aria-label="Forward 10 seconds">
            <Icon name="forward-10" size={28} />
          </button>
        </div>
        <div className={styles.timeline}>
          <p className={`${styles.times} t-label-small`}>
            <span>{mmss(ELAPSED)}</span>
            <span className={styles.total}>{mmss(TOTAL)}</span>
          </p>
          <span className={styles.track} style={{ ['--progress' as string]: ELAPSED / TOTAL }} />
        </div>
      </section>

      <div className={styles.body}>
        <p className={`${styles.muted} t-label-small`}>
          WEEK {week}, {weekTitle} <span className="visually-hidden">MONTH {CURRENT_MONTH}</span>
        </p>
        <h1 className={`${styles.title} t-heading-h3`}>{lesson.title}</h1>
        <div className={styles.actions}>
          {ACTIONS.map((action) => (
            <button key={action.label} type="button" className={`${styles.action} t-label-default`}>
              <Stroke d={action.d} />
              {action.label}
            </button>
          ))}
        </div>
        <p className={`${styles.muted} ${styles.description} t-body-small`}>{lesson.inThisLesson}</p>

        <div className={styles.tabs} role="tablist">
          {chapters && (
            <button type="button" role="tab" aria-selected={current === 'chapters'} className={`${styles.tab} t-label-default`} onClick={() => setTab('chapters')}>
              Chapters
            </button>
          )}
          <button type="button" role="tab" aria-selected={current === 'next'} className={`${styles.tab} t-label-default`} onClick={() => setTab('next')}>
            Up next
          </button>
        </div>

        <ol className={styles.list}>
          {current === 'chapters' &&
            chapters!.map((chapter, i) => (
              <li key={chapter.title} className={styles.row}>
                <span className={`${styles.square} ${i === 0 ? styles.done : ''} ${i === 1 ? styles.now : ''} t-label-small`}>
                  {i === 0 ? <Icon name="check" size={16} /> : String(i + 1).padStart(2, '0')}
                </span>
                <span className={styles.rowText}>
                  <span className="t-label-default">{chapter.title}</span>
                  {i === 1 && <span className={`${styles.muted} t-label-small`}>Playing, 1:04 of 4:35</span>}
                </span>
                <span className={`${styles.muted} t-label-small`}>{chapter.start}</span>
              </li>
            ))}
          {current === 'next' &&
            upNext.map((next) => (
              <li key={next.number} className={styles.row}>
                <span className={`${styles.square} t-label-small`}>{next.number}</span>
                <span className={styles.rowText}>
                  <span className="t-label-default">{next.title}</span>
                  <span className={`${styles.muted} t-label-small`}>
                    <MetaLabel text={lessonMeta(module, next)} />
                  </span>
                </span>
              </li>
            ))}
        </ol>
      </div>
    </main>
  )
}
