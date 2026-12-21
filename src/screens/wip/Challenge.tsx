import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { demo, demoModule } from '../../data/programme'
import { Arrow, Back, Plus, Tick } from './glyphs'
import { Cover } from './Cover'
import s from './Challenge.module.css'

/* Schermata WIP: challenge della settimana. «I did it» apre un foglio con una domanda e tre
   risposte (si può saltare); salvata la risposta, la challenge è fatta. Se la settimana è
   completa si passa alla chiusura della settimana. */
export function Challenge() {
  const { week = '1' } = useParams()
  const navigate = useNavigate()
  const module = demoModule()
  const w = module.weeks[Number(week) - 1]
  const [ask, setAsk] = useState(false)
  const [pick, setPick] = useState<number | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [, force] = useState(0)
  if (!w) return <Navigate to="/training" replace />
  const c = w.challenge
  const done = demo.challenge(w.number) !== undefined

  const finish = (answer: string | true) => {
    demo.markChallenge(w.number, answer)
    setAsk(false)
    if (demo.weekComplete(module, w.number) && !demo.weekSeen(w.number)) navigate(`/training/week/${w.number}/done`)
    else force((n) => n + 1)
  }

  return (
    <div className={s.page}>
      <div className={s.bar}>
        <Link to="/training" aria-label="Back">
          <Back />
        </Link>
        <span className="t-overline">Week {w.number}</span>
        <span style={{ width: 24 }} />
      </div>
      <Cover>
        <p className={`t-overline ${s.sec} ${s.label}`}>
          {done ? 'Challenge done' : 'Challenge'}
          {done && <Tick size={16} />}
        </p>
        <h1 className={`t-heading-h3 ${s.title}`}>{c.title}</h1>
        <p className={`t-body-default ${s.sec}`}>{c.when}</p>
      </Cover>
      <div className={s.body}>
        <div className={s.s}>
          <h2 className="t-heading-h6">What to do</h2>
          <p className="t-body-default">{c.what}</p>
        </div>
        <div className={s.folds}>
          {[
            ['For example', c.example],
            ['Why this week', c.why],
          ].map(([h, t]) => (
            <div key={h}>
              <button type="button" className={`${s.fold} ${open === h ? s.foldOpen : ''}`} onClick={() => setOpen(open === h ? null : h)}>
                <span className="t-heading-h6">{h}</span>
                <Plus open={open === h} />
              </button>
              {open === h && <p className={`t-body-default ${s.ex}`}>{t}</p>}
            </div>
          ))}
        </div>
      </div>
      <div className={s.end}>
        {done ? (
          <span className={`${s.btn} ${s.btnDone} t-label-large`} aria-disabled="true">
            Done
            <Tick />
          </span>
        ) : (
          <button type="button" className={`${s.btn} t-label-large`} onClick={() => setAsk(true)}>
            I did it
            <Arrow />
          </button>
        )}
      </div>
      {ask && (
        <>
          <div className={s.veil} onClick={() => setAsk(false)} />
          <div className={s.sheet} role="dialog" aria-label={c.question}>
            <div className={s.s}>
              <p className={`t-overline ${s.sec}`}>One last thing</p>
              <h2 className="t-heading-h5">{c.question}</h2>
            </div>
            <div className={`${s.choices} t-label-default`}>
              {c.answers.map((a, i) => (
                <button
                  key={a}
                  type="button"
                  className={`${s.choice} ${pick === i ? s.choiceOn : ''}`}
                  onClick={() => {
                    setPick(i)
                    setTimeout(() => finish(a), 350)
                  }}
                >
                  <span>{a}</span>
                  {pick === i && <Tick />}
                </button>
              ))}
            </div>
            <button type="button" className={`${s.skip} t-label-default`} onClick={() => finish(true)}>
              Skip
            </button>
          </div>
        </>
      )}
    </div>
  )
}
