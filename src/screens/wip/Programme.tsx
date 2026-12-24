import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { MorphLink } from '../../components/MorphLink'
import { BottomNav } from '../../components/BottomNav'
import { Logo } from '../../site/components/Logo'
import { TEASERS, demo, demoModule, demoPreset, lessonReady, lessonState, startsWithCore, type ProgModule, type ProgWeek } from '../../data/programme'
import { Chevron, ExposureGlyph, People, Play, Tick } from './glyphs'
import { CLOSED_PREVIEW } from './previews'
import { Cover } from './Cover'
import { Days } from './Days'
import s from './Programme.module.css'

const base = import.meta.env.BASE_URL

/* Schermata WIP: lista del modulo (mock lista22). Settimana in corso aperta: lezioni, Exposure,
   challenge. Settimane fatte chiuse con «Done» (si aprono al tocco), quelle dopo in grigio. */
export function Programme() {
  const [params] = useSearchParams()
  const preset = params.get('demo')
  if (preset) demoPreset(preset)
  const module = demoModule()
  const [open, setOpen] = useState<number[]>([])
  const toggle = (n: number) => setOpen((o) => (o.includes(n) ? o.filter((x) => x !== n) : [...o, n]))
  /* Absolute non ha moduli da fare prima: il suo programma è Core. */
  if (startsWithCore()) return <Navigate to="/training/core" replace />

  return (
    <div className={s.page}>
      <div className={s.head}>
        <Logo height={8.736} />
        <span className="t-overline">Your programme</span>
      </div>
      <Cover>
        <h1 className="t-heading-h1">{module.title}</h1>
        <p className={`t-body-default ${s.sec} ${s.desc}`}>{module.description}</p>
      </Cover>
      <div className={s.weeks}>
        {module.weeks.map((w) =>
          w.number === demo.week || (w.number < demo.week && open.includes(w.number)) ? (
            <OpenWeek key={w.number} module={module} week={w} onToggle={w.number < demo.week ? () => toggle(w.number) : undefined} />
          ) : (
            <button key={w.number} type="button" className={`${s.closed} ${w.number > demo.week ? s.later : ''}`} onClick={w.number < demo.week ? () => toggle(w.number) : undefined}>
              <span className={s.t}>
                <span className="t-overline">Week {w.number}</span>
                <span className="t-heading-h6">{w.title}</span>
              </span>
              <span className={`${s.r} t-label-small`}>
                {w.number < demo.week ? (
                  <>
                    Done
                    <Chevron />
                  </>
                ) : w.number === demo.week + 1 ? (
                  'Monday'
                ) : null}
              </span>
            </button>
          ),
        )}
      </div>
      <BottomNav active="programme" />
    </div>
  )
}

function OpenWeek({ module, week, onToggle }: { module: ProgModule; week: ProgWeek; onToggle?: () => void }) {
  const current = week.number === demo.week
  const days = demo.exposureDays(week.number)
  const expoDone = days.length >= 5
  const challenge = demo.challenge(week.number)
  /* La prossima lezione ha l'anteprima sotto la riga; se si apre domani è un ritaglio di sabbia
     (David, 21 dic 23:26: «tagli liberi», provvisorio) e non si può far partire. */
  const next =
    week.lessons.find((l) => lessonState(module, l.number) === 'open') ??
    week.lessons.find((l) => lessonState(module, l.number) === 'tomorrow')
  return (
    <div className={s.week}>
      <div className={s.wh}>
        <div className={s.t}>
          <p className={`t-overline ${s.sec}`}>Week {week.number}</p>
          <h2 className="t-heading-h5">{week.title}</h2>
        </div>
        {current ? (
          <span className="t-label-small">This week</span>
        ) : (
          <button type="button" className="t-label-small" onClick={onToggle}>
            Done
            <Chevron open />
          </button>
        )}
      </div>
      <div className={s.rows}>
        {week.lessons.map((l) => {
          const st = lessonState(module, l.number)
          const half = l.number === '01' && window.location.search.includes('mock=meta')
          const opens = lessonReady(l.number) && (st === 'open' || st === 'done')
          const row = (
            <Link
              to={opens ? `/training/video/${l.number}/player` : '#'}
              state={{ play: true }}
              onClick={(e) => !opens && e.preventDefault()}
              className={`${s.row} ${st === 'done' ? s.done : ''} ${st === 'done' && !week.lessons.some((x) => x.number > l.number && lessonState(module, x.number) === 'done') ? s.fresh : ''}`}
            >
              <span className={`${s.sq} ${st === 'done' ? s.sqDone : st === 'open' ? '' : s.sqMute} t-heading-h5`}>{l.number}</span>
              <span className={s.txt}>
                <span className={`${s.title} t-heading-h6`}>{l.title}</span>
                {st === 'open' && <span className={`t-label-default ${s.sec}`}>{l.minutes} min</span>}
                {st === 'tomorrow' && <span className={`t-label-default ${s.sec}`}>Available tomorrow</span>}
              </span>
              {st === 'done' && (
                <span className={`${s.side} ${s.sec}`}>
                  <Tick />
                </span>
              )}
            </Link>
          )
          const teaser = l.number === '01' ? TEASERS[module.id] : null
          const poster = teaser ? base + teaser.poster : CLOSED_PREVIEW[l.number]
          return next === l && poster ? (
            <div key={l.number} className={s.nexte}>
              {row}
              {st === 'open' ? (
                <MorphLink to={`/training/video/${l.number}/player`} className={s.prev} play>
                  <img src={poster} alt="" />
                  <span className={`${s.tag} t-overline`}>{half ? 'Continue' : 'Next'}</span>
                  {half && (
                    <span className={s.half}>
                      <span className={s.group}>
                        <span className={`${s.at} t-label-small`}>
                          {window.location.search.includes('mock=meta-resta') ? '4 min left' : <>04:00<span> / 08:00</span></>}
                        </span>
                        <span className={s.rail} />
                      </span>
                    </span>
                  )}
                  <span className={s.play}>
                    <Play />
                  </span>
                </MorphLink>
              ) : (
                <div className={s.prev}>
                  <img src={poster} alt="" />
                </div>
              )}
            </div>
          ) : (
            <div key={l.number}>{row}</div>
          )
        })}
        <Link to={current ? '/exposure' : '#'} onClick={(e) => !current && e.preventDefault()} className={`${s.row} ${expoDone && !current ? s.done : ''}`}>
          <span className={`${s.sq} ${expoDone ? s.sqDone : ''}`}>
            <ExposureGlyph />
          </span>
          <span className={s.txt}>
            <span className={`t-overline ${s.sec}`}>Exposure, 15 min a day</span>
            <span className={`${s.title} t-heading-h6`}>{week.exposure}</span>
            <span className={s.dy}>
              <Days done={days} today={current ? demo.today : null} />
            </span>
          </span>
          {expoDone ? (
            <span className={`${s.side} ${s.sec}`}>
              <Tick />
            </span>
          ) : (
            <span className={`${s.side} t-label-default ${s.sec}`} style={{ minHeight: 'auto', marginTop: 'var(--space-16)' }}>
              {days.length} of 5
            </span>
          )}
        </Link>
        <Link to={`/training/challenge/${week.number}`} className={`${s.row} ${challenge ? s.done : ''}`}>
          <span className={`${s.sq} ${challenge ? s.sqDone : ''}`}>
            <People />
          </span>
          <span className={s.txt}>
            <span className={`t-overline ${s.sec}`}>Challenge</span>
            <span className={`${s.title} t-heading-h6`}>{week.challenge.title}</span>
          </span>
          {challenge && (
            <span className={`${s.side} ${s.sec}`}>
              <Tick />
            </span>
          )}
        </Link>
      </div>
    </div>
  )
}
