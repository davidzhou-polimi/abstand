import { useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { BottomNav } from '../../components/BottomNav'
import { Icon } from '../../components/Icon'
import { ModuleRings, ProfileRingsSmall } from '../../components/PathIcons'
import { Logo } from '../../site/components/Logo'
import { videoName } from '../ReportSix'
import { ALL, FRAMES, FiveVideos, Mirror, WORD, count, profile, stats, strongest } from './reaction'
import s from './mock.module.css'

/* Tab Report: si consulta, non si sfoglia. Tre idee, stesso menu e stesse righe in fondo. */
const Head = () => (
  <div className={s.head}>
    <Logo height={8.736} />
    <span className="t-overline">Your report</span>
  </div>
)

function Row({ icon, title, text, to }: { icon: ReactNode; title: string; text: string; to?: string }) {
  const body = (
    <>
      <span className={s.sq}>{icon}</span>
      <span className={s.stack}>
        <span className="t-heading-h6">{title}</span>
        <span className={`${s.sec} t-label-default`}>{text}</span>
      </span>
      {to && <Icon name="arrow-right" />}
    </>
  )
  return to ? <Link to={to} className={s.row}>{body}</Link> : <div className={s.row}>{body}</div>
}

const Foot = () => (
  <section className={s.rows}>
    <Row icon={<ModuleRings name="absolute" />} title="Next Assessment" text="After three months, at the centre" />
    <Row icon={<Icon name="play" />} title="Your report, step by step" text="As you saw it after the Assessment" to="/mock/stories?way=a" />
  </section>
)

function summary() {
  const [f, b] = [count('face'), count('body')]
  if (!f && !b) return 'Five videos, and neither your face nor your body reacted.'
  if (!b) return `Your face reacted in ${WORD[f]} videos. Your body did not react.`
  if (!f) return `Your body reacted in ${WORD[b]} videos. Your face did not react.`
  return `Your face reacted in ${WORD[f]} videos, your body in ${WORD[b]}.`
}

const Measure = ({ part, title }: { part: 'face' | 'body'; title: string }) => (
  <section className={s.measure}>
    <div className={s.mh}>
      <h2 className="t-heading-h5">{title}</h2>
      <span className={`${s.sec} t-label-default`}>{count(part)} of 5</span>
    </div>
    <FiveVideos part={part} />
  </section>
)

function Overall() {
  const { name, plate } = profile()
  return (
    <>
      <div className={s.cover} aria-hidden="true"><img src={plate} alt="" /></div>
      <div className={s.top}>
        <h1 className="t-heading-h1">{name}</h1>
        <p className={`${s.sec} t-body-default`}>{summary()}</p>
      </div>
      <Measure part="face" title="Your face" />
      <Measure part="body" title="Your body" />
      <Foot />
    </>
  )
}

const who = (k: number) => {
  const [f, b] = [stats('face', k).reacted, stats('body', k).reacted]
  return f && b ? 'Face and body' : f ? 'Face only' : b ? 'Body only' : 'No reaction'
}

function Videos() {
  const { id, name } = profile()
  const [k, pick] = useState(strongest())
  return (
    <>
      <div className={`${s.top} ${s.plain}`}>
        <p className={s.who}><ProfileRingsSmall profile={id} /><span className="t-label-large">{name}</span></p>
        <h1 className="t-heading-h2">What reached&nbsp;you</h1>
      </div>
      <figure className={s.big}>
        <img src={FRAMES[k]} alt="" style={{ objectPosition: '50% 21%' }} />
        <figcaption>
          <span className="t-heading-h5">{videoName(k)}</span>
          <span className={`${s.sec} t-label-default`}>{who(k)}</span>
        </figcaption>
      </figure>
      <div className={s.picks}>
        {ALL.map((i) => (
          <button key={i} type="button" aria-pressed={i === k} onClick={() => pick(i)}>
            <img src={FRAMES[i]} alt="" style={{ objectPosition: '50% 18%' }} />
            <span className={s.wave}><Mirror k={i} ends={false} labels={false} up={0.55} /></span>
            <span className="t-label-small">{videoName(i)}</span>
          </button>
        ))}
      </div>
      <div className={s.facts}>
        <div><p className="t-heading-h3">{count('face')} of 5</p><p className={`${s.sec} t-label-default`}>Your face reacted</p></div>
        <div><p className="t-heading-h3">{count('body')} of 5</p><p className={`${s.sec} t-label-default`}>Your body reacted</p></div>
      </div>
      <Foot />
    </>
  )
}

/* Tre mesi dopo: numeri inventati per far vedere il confronto, Exposed → Disguised. */
const FACE_NOW = [0.1, 0.12, 0.2, 0.08, 0.16]
const BODY_NOW = [0.2, 0.3, 0.7, 0.25, 0.6]

function Time({ later }: { later: boolean }) {
  const { id, name } = profile()
  return (
    <>
      <div className={`${s.top} ${s.plain}`}>
        <h1 className="t-heading-h2">{later ? 'From Exposed to\u00a0Disguised' : 'Your first Assessment'}</h1>
        <p className={`${s.sec} t-body-default`}>{later ? 'In three months, your face has stopped reacting. Your body still does, in two videos.' : summary()}</p>
        {later && <p className={`${s.sec} t-label-default`}>The paler sand is your first Assessment.</p>}
      </div>
      {(['face', 'body'] as const).map((part) => (
        <section key={part} className={s.measure}>
          <div className={s.mh}>
            <h2 className="t-heading-h5">Your {part}</h2>
            <span className={`${s.sec} t-label-default`}>{later ? (part === 'face' ? 'From 5 to 0' : 'From 4 to 2') : `${count(part)} of 5`}</span>
          </div>
          <FiveVideos part={part} now={later ? (part === 'face' ? FACE_NOW : BODY_NOW) : undefined} then={later} />
        </section>
      ))}
      <ol className={s.path}>
        <li><span className={s.node}><ModuleRings name="absolute" /></span><p className="t-heading-h5">Next Assessment</p><p className={`${s.sec} t-label-default`}>{later ? 'In June, at the centre' : 'In March, at the centre'}</p></li>
        {later && <li><span className={s.node}><ProfileRingsSmall profile={2} /></span><p className="t-heading-h5">Disguised</p><p className={`${s.sec} t-label-default`}>14 March, after three months</p></li>}
        <li><span className={s.node}><ProfileRingsSmall profile={id} /></span><p className="t-heading-h5">{name}</p><p className={`${s.sec} t-label-default`}>14 December, before the programme</p></li>
      </ol>
    </>
  )
}

export function MockReportTab() {
  const [q] = useSearchParams()
  const way = q.get('way') ?? '1'
  return (
    <div className={s.page} data-tone="dark">
      <Head />
      {way === '1' ? <Overall /> : way === '2' ? <Videos /> : <Time later={way === '3b'} />}
      <BottomNav active="report" tone="dark" />
    </div>
  )
}
