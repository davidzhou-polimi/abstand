import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { Icon } from '../components/Icon'
import { Player } from '../components/Player'
import { TEASERS, demoModule, lessonState } from '../data/programme'
import { Button } from '../components/Button'
import { introVideo } from '../data/videos'
import styles from './VideoPlayer.module.css'

/* Player delle lezioni, direzione «A Corso» (decisore feed, giro 9, scelta di David 18 dic):
   video in alto con comandi, tempi e barra DENTRO il video; sotto settimana, titolo, azioni,
   descrizione e due schede, «Chapters» e «Up next». Icone del set del Brand book; Save,
   Transcript e Download disegnate con le stesse regole (tratto 1,5, angoli vivi).
   Il video è il player vero (Player). Lezione 01 di ogni modulo = il teaser di Chiara (David,
   21 dic); per le altre, finché mancano i video, si vede l'introduzione del profilo. A fine
   video si resta qui: il video si ferma e play lo fa ripartire (David, 20 dic); in fondo allo
   schermo compare «Complete lesson», fermo in basso come «Next» nella fine della lezione,
   e porta alla fine della lezione (schermata WIP; David, 21 dic). */

/* Capitoli dimostrativi della lezione Inner 02, la lezione di prova del decisore. */
const CHAPTERS: Record<string, { title: string; start: string }[]> = {
  'inner-02': [
    { title: 'Staying calm by force', start: '0:00' },
    { title: 'Nothing to do', start: '3:10' },
    { title: 'Why Exposure asks nothing', start: '7:45' },
    { title: 'What changes', start: '10:20' },
  ],
}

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
  const navigate = useNavigate()
  const play = Boolean((useLocation().state as { play?: boolean } | null)?.play)
  const [tab, setTab] = useState<'chapters' | 'next'>('chapters')
  const [ended, setEnded] = useState(false)
  if (number === 'core') return <CorePlayer play={play} />
  const module = demoModule()
  const all = module.weeks.flatMap((w) => w.lessons)
  const i = all.findIndex((l) => l.number === number)
  if (i < 0) return <Navigate to="/training" replace />
  const lesson = all[i]
  const week = Math.floor(i / 2) + 1
  const weekTitle = module.weeks[week - 1].title
  const chapters = CHAPTERS[`${module.id}-${lesson.number}`]
  const upNext = all.slice(i + 1, i + 4)
  const current = tab === 'chapters' && chapters ? 'chapters' : 'next'
  const teaser = lesson.number === '01' ? TEASERS[module.id] : null
  const base = import.meta.env.BASE_URL
  const video = teaser ? { src: base + teaser.src, poster: base + teaser.poster, captions: base + teaser.captions } : introVideo()
  const finished = ended || lessonState(module, lesson.number) === 'done'

  return (
    <main className={styles.page}>
      <div className={styles.video}>
        <Player
          video={video}
          label={`${module.title} – Lesson ${Number(lesson.number)}`}
          onEnded={() => setEnded(true)}
          autoPlay={play}
          lead={
            <Link to="/training" aria-label="Back">
              <Icon name="arrow-left" />
            </Link>
          }
        />
      </div>

      <div className={styles.body}>
        <p className={`${styles.muted} t-overline`}>
          Week {week}, {weekTitle}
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
        <p className={`${styles.muted} ${styles.description} t-body-default`}>{lesson.description}</p>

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
            chapters!.map((chapter, k) => (
              <li key={chapter.title} className={styles.row}>
                <span className={`${styles.square} ${k === 0 ? styles.done : ''} ${k === 1 ? styles.now : ''} t-heading-h5`}>
                  {k === 0 ? <Icon name="check" size={20} /> : String(k + 1).padStart(2, '0')}
                </span>
                <span className={styles.rowText}>
                  <span className="t-heading-h6">{chapter.title}</span>
                  {k === 1 && <span className={`${styles.muted} t-label-default`}>Playing, 1:04 of 4:35</span>}
                </span>
                <span className={`${styles.side} ${styles.muted} t-label-default`}>{chapter.start}</span>
              </li>
            ))}
          {current === 'next' &&
            upNext.map((next) => (
              <li key={next.number} className={styles.row}>
                <span className={`${styles.square} t-heading-h5`}>{next.number}</span>
                <span className={styles.rowText}>
                  <span className="t-heading-h6">{next.title}</span>
                  <span className={`${styles.muted} t-label-default`}>{next.minutes} min</span>
                </span>
              </li>
            ))}
        </ol>
      </div>

      {finished && (
        <div className={styles.complete}>
          <Button onClick={() => navigate(`/training/video/${lesson.number}/complete`)}>Complete lesson</Button>
        </div>
      )}
    </main>
  )
}

/* Core: il video di benvenuto «Where holding is hardest» (teaser di Chiara), poi Explore. */
function CorePlayer({ play }: { play: boolean }) {
  const base = import.meta.env.BASE_URL
  return (
    <main className={styles.page}>
      <div className={styles.video}>
        <Player
          video={{ src: base + TEASERS.core.src, poster: base + TEASERS.core.poster, captions: base + TEASERS.core.captions }}
          label="Core"
          autoPlay={play}
          lead={
            <Link to="/training/core" aria-label="Back">
              <Icon name="arrow-left" />
            </Link>
          }
        />
      </div>
      <div className={styles.body}>
        <p className={`${styles.muted} t-overline`}>This week, 14 December</p>
        <h1 className={`${styles.title} t-heading-h3`}>Where holding is hardest</h1>
        <p className={`${styles.muted} ${styles.description} t-body-default`}>
          Often the people around you feel different things at the same moment, and it can go on for a whole afternoon. Core trains both boundaries together for these&nbsp;situations.
        </p>
      </div>
    </main>
  )
}
