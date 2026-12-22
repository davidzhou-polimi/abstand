import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { Icon } from '../components/Icon'
import { Player, type PlayerHandle } from '../components/Player'
import { Transcript } from '../components/Transcript'
import { TEASERS, demoModule, lessonReady, lessonState } from '../data/programme'
import { Button } from '../components/Button'
import { introVideo } from '../data/videos'
import styles from './VideoPlayer.module.css'

/* Player delle lezioni, direzione «A Corso» (decisore feed, giro 9, scelta di David 18 dic):
   video in alto con comandi, tempi e barra DENTRO il video; sotto settimana, titolo, azioni,
   descrizione e due schede, «Chapters» e «Up next». Icone del set del Brand book; Save,
   Transcript e Download disegnate con le stesse regole (tratto 1,5, angoli vivi).
   Transcript apre la trascrizione al posto della descrizione e delle schede, col video fermo in
   alto (David, 22 dic; vecchia schermata «Player and subtitles»). Save porterà alla raccolta dei
   video salvati: la raccolta non c'è ancora.
   Il video è il player vero (Player). Lezione 01 di ogni modulo = il teaser di Chiara (David,
   21 dic); le altre restano chiuse finché mancano i video e portano alla lista. A fine
   video si passa da soli al completamento della lezione (David, 22 dic; prima si restava qui).
   Quando la lezione è fatta, tornando qui c'è «Complete lesson» in fondo allo schermo, fermo come
   «Next» nella fine della lezione, che porta alla stessa schermata. */

/* Capitoli dimostrativi della lezione Inner 02, la lezione di prova del decisore. */
const CHAPTERS: Record<string, { title: string; start: string }[]> = {
  'inner-02': [
    { title: 'Staying calm by force', start: '0:00' },
    { title: 'Nothing to do', start: '3:10' },
    { title: 'Why Exposure asks nothing', start: '7:45' },
    { title: 'What changes', start: '10:20' },
  ],
}

const ACTIONS = [
  { label: 'Save', icon: 'save' as const },
  { label: 'Transcript', icon: 'transcript' as const },
  { label: 'Download', icon: 'download' as const },
]

/* Chi arriva dalla lezione ha già toccato «play»: il video parte da solo, una volta. Il segnale si
   toglie subito dalla cronologia, così ricaricando la pagina il video resta fermo. */
function usePlayOnce() {
  const { pathname, search, state } = useLocation()
  const navigate = useNavigate()
  const asked = Boolean((state as { play?: boolean } | null)?.play)
  const [play] = useState(asked)
  useEffect(() => {
    if (asked) navigate(pathname + search, { replace: true, state: null })
  }, [asked, navigate, pathname, search])
  return play
}

export function VideoPlayer() {
  const { number = '' } = useParams()
  const navigate = useNavigate()
  const play = usePlayOnce()
  const [tab, setTab] = useState<'chapters' | 'next'>('chapters')
  const [reading, setReading] = useState(false)
  const [time, setTime] = useState(0)
  const player = useRef<PlayerHandle>(null)
  if (number === 'core') return <CorePlayer play={play} />
  const module = demoModule()
  const all = module.weeks.flatMap((w) => w.lessons)
  const i = all.findIndex((l) => l.number === number)
  if (i < 0 || !lessonReady(number)) return <Navigate to="/training" replace />
  const lesson = all[i]
  const week = Math.floor(i / 2) + 1
  const weekTitle = module.weeks[week - 1].title
  const chapters = CHAPTERS[`${module.id}-${lesson.number}`]
  const upNext = all.slice(i + 1, i + 4)
  const current = tab === 'chapters' && chapters ? 'chapters' : 'next'
  const teaser = lesson.number === '01' ? TEASERS[module.id] : null
  const base = import.meta.env.BASE_URL
  const video = teaser ? { src: base + teaser.src, poster: base + teaser.poster, captions: base + teaser.captions } : introVideo()
  const mock = new URLSearchParams(window.location.search).get('mock')
  const finished = lessonState(module, lesson.number) === 'done'

  return (
    <main className={styles.page}>
      <div className={`${styles.video} ${reading ? styles.pinned : ''}`}>
        <Player
          ref={player}
          turn
          onTime={setTime}
          video={video}
          label={`${module.title} – Lesson ${Number(lesson.number)}`}
          onEnded={() => navigate(`/training/video/${lesson.number}/complete`)}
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
        <h1 className={`${styles.title} t-heading-h4`}>{lesson.title}</h1>
        <div className={styles.actions}>
          {ACTIONS.map((action) => (
            <button
              key={action.label}
              type="button"
              className={`${styles.action} t-label-default`}
              aria-pressed={action.label === 'Transcript' ? reading : undefined}
              onClick={action.label === 'Transcript' ? () => setReading((on) => !on) : undefined}
            >
              <Icon name={action.icon} size={20} />
              {action.label}
            </button>
          ))}
        </div>
        {reading ? (
          <Transcript src={video.captions} time={time} onPick={(at) => player.current?.seek(at)} />
        ) : (
          <>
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
          </>
        )}
      </div>

      {(finished || mock) && (
        <div className={styles.complete}>
          {mock === 'riga' ? (
            <p className={`${styles.wait} t-body-default`}>{window.location.search.includes('frase=2') ? 'Today’s Exposure comes after this lesson.' : 'Watch to the end. Today’s Exposure follows.'}</p>
          ) : mock === 'attesa' ? (
            <div className={`${styles.waitButton} t-label-large`}>
              <span>Complete lesson</span>
              <span>4 min left</span>
            </div>
          ) : (
            <Button onClick={() => navigate(`/training/video/${lesson.number}/complete`)}>Complete lesson</Button>
          )}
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
          turn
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
        <h1 className={`${styles.title} t-heading-h4`}>Where holding is hardest</h1>
        <p className={`${styles.muted} ${styles.description} t-body-default`}>
          Often the people around you feel different things at the same moment, and it can go on for a whole afternoon. Core trains both boundaries together for these&nbsp;situations.
        </p>
      </div>
    </main>
  )
}
