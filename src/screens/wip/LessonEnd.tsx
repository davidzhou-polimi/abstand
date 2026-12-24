import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { demo, demoModule, lessonReady, lessonState, markLessonToday } from '../../data/programme'
import { Close } from './glyphs'
import { Cover } from './Cover'
import s from './LessonEnd.module.css'

/* Schermata WIP: fine della lezione (mock fine14, ?r=none), senza griglia: la griglia sta
   solo sulle storie del referto e sulla fine della settimana e del modulo (David, 21 dic). Due domande facoltative, un solo pulsante che dice cosa viene
   dopo: la lezione dopo se è già aperta, altrimenti la challenge (dopo la seconda lezione)
   o l'Exposure di oggi (la lezione dopo si apre domani). */
const POLLS: [string, string[]][] = [
  ['How was this lesson?', ['Unclear', 'Clear', 'Very clear']],
  ['How do you feel now?', ['Unsettled', 'Curious', 'Ready']],
]

/* MOCK: con onClose il pulsante invia le risposte e chiude il sondaggio, sull'elenco. */
export function LessonEnd({ sheet = false, onClose }: { sheet?: boolean; onClose?: () => void }) {
  const [sent, setSent] = useState(false)
  const { number = '' } = useParams()
  const module = demoModule()
  const all = module.weeks.flatMap((w) => w.lessons)
  const i = all.findIndex((l) => l.number === number)
  const [picks, setPicks] = useState<(number | null)[]>([null, null])
  useEffect(() => {
    if (i >= 0 && lessonReady(number) && lessonState(module, number) !== 'done') markLessonToday(number)
  }, [i, module, number])
  if (i < 0 || !lessonReady(number)) return <Navigate to="/training" replace />
  const lesson = all[i]
  const week = Math.floor(i / 2) + 1
  const next = all[i + 1]
  const second = i % 2 === 1
  const cta = second
    ? { label: 'Next: this week’s challenge', to: `/training/challenge/${week}` }
    : next && lessonState(module, next.number) === 'open'
      ? { label: `Next: Lesson ${next.number}`, to: `/training/video/${next.number}/player` }
      : demo.exposureDays(demo.week).includes(demo.today)
        ? { label: 'Back to your programme', to: '/training' }
        : { label: 'Next: today’s Exposure', to: '/exposure' }

  const grey = document.documentElement.dataset.pulsante === 'grigio'
  const answered = picks.some((x) => x !== null)
  const send = () => {
    if (!answered) return onClose!()
    setSent(true)
    setTimeout(onClose!, 700)
  }

  return (
    <div className={sheet ? s.sheet : s.page}>
      {sheet ? (
        <div className={s.sheetHead}>
          <div>
            <p className={`t-overline ${s.sec}`}>Lesson {lesson.number} complete</p>
            <h1 className="t-heading-h4">{lesson.title}</h1>
          </div>
          <button type="button" aria-label="Close" onClick={onClose}>
            <Close />
          </button>
        </div>
      ) : (
        <>
          <div className={s.bar}>
            <span className="t-overline">{module.title}</span>
            {onClose ? (
              <button type="button" aria-label="Close" onClick={onClose}>
                <Close />
              </button>
            ) : (
              <Link to="/training" aria-label="Close">
                <Close />
              </Link>
            )}
          </div>
          <Cover>
            <p className={`t-overline ${s.sec}`}>Lesson {lesson.number} complete</p>
            <h1 className="t-heading-h2">{lesson.title}</h1>
          </Cover>
        </>
      )}
      <div className={s.polls}>
        {POLLS.map(([q, opts], k) => (
          <div key={q} className={s.poll}>
            <div className={s.h}>
              <p className="t-heading-h6">{q}</p>
              <span className={`t-label-small ${s.sec}`}>Optional</span>
            </div>
            <div className={`${s.opts} t-label-default`}>
              {opts.map((o, j) => (
                <button
                  key={o}
                  type="button"
                  className={`${s.opt} ${picks[k] === j ? s.on : ''}`}
                  onClick={() => setPicks((p) => p.map((x, m) => (m === k ? j : x)))}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className={s.end}>
        {!onClose ? (
          <Button to={cta.to}>{cta.label}</Button>
        ) : sent ? (
          <div className={`${s.sent} t-label-large`} role="status">
            Sent
            <Icon name="check" />
          </div>
        ) : grey && !answered ? (
          <div className={`${s.wait} t-label-large`}>Send answers</div>
        ) : (
          <Button onClick={send}>{answered ? 'Send answers' : 'Back to lessons'}</Button>
        )}
      </div>
    </div>
  )
}
