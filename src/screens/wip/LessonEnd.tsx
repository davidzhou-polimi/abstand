import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { Button } from '../../components/Button'
import { WebGrid } from '../../components/WebGrid'
import { demo, demoModule, lessonState, markLessonToday } from '../../data/programme'
import { Close } from './glyphs'
import { Cover } from './Cover'
import s from './LessonEnd.module.css'

/* Schermata WIP: fine della lezione (mock fine14, ?r=none) con la griglia del brand, come tutti
   i checkpoint (David, 21 dic). Due domande facoltative, un solo pulsante che dice cosa viene
   dopo: la lezione dopo se è già aperta, altrimenti la challenge (dopo la seconda lezione)
   o l'Exposure di oggi (la lezione dopo si apre domani). */
const POLLS: [string, string[]][] = [
  ['How was this lesson?', ['Unclear', 'Clear', 'Very clear']],
  ['How do you feel now?', ['Unsettled', 'Curious', 'Ready']],
]

export function LessonEnd() {
  const { number = '' } = useParams()
  const module = demoModule()
  const all = module.weeks.flatMap((w) => w.lessons)
  const i = all.findIndex((l) => l.number === number)
  const [picks, setPicks] = useState<(number | null)[]>([null, null])
  useEffect(() => {
    if (i >= 0 && lessonState(module, number) !== 'done') markLessonToday(number)
  }, [i, module, number])
  if (i < 0) return <Navigate to="/training" replace />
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

  return (
    <div className={s.page}>
      <WebGrid margin="--space-12" cols={4} />
      <div className={s.bar}>
        <span style={{ width: 24 }} />
        <span className="t-overline outline">{module.title}</span>
        <Link to="/training" aria-label="Close">
          <Close />
        </Link>
      </div>
      <Cover>
        <p className={`t-overline outline ${s.sec}`}>Lesson {lesson.number} complete</p>
        <h1 className="t-heading-h2 outline">{lesson.title}</h1>
      </Cover>
      <div className={s.polls}>
        {POLLS.map(([q, opts], k) => (
          <div key={q} className={s.poll}>
            <div className={s.h}>
              <p className="t-heading-h6 outline">{q}</p>
              <span className={`t-label-small outline ${s.sec}`}>Optional</span>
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
        <Button to={cta.to}>{cta.label}</Button>
      </div>
    </div>
  )
}
