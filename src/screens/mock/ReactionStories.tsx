import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { AppHeader } from '../../components/AppHeader'
import { Button } from '../../components/Button'
import { keep, videoName } from '../ReportSix'
import { ALL, FRAMES, FiveVideos, Mirror, WHY, count, profile, reactedLine, stats, strongest, type Part } from './reaction'
import six from '../ReportSix.module.css'
import s from './mock.module.css'

type Story = { kicker: string; title: string; sub?: string; figure: ReactNode; bleed?: boolean }

const Photo = ({ k, children, tall }: { k: number; children?: ReactNode; tall?: boolean }) => (
  <div className={`${s.photo} ${tall ? s.tall : ''}`}>
    <img src={FRAMES[k]} alt="" />
    {children && <div className={s.over}>{children}</div>}
  </div>
)

/* Chiusura comune: dai cinque video al profilo, e dal profilo al programma. */
function why(): Story {
  const { id, plate } = profile()
  const line = (part: Part) => `${count(part)} of 5`
  return {
    kicker: 'Your profile',
    title: WHY[id][0],
    sub: WHY[id][1],
    bleed: true,
    figure: (
      <div className={s.plate}>
        <img src={plate} alt="" />
        <p className={`${s.ringFace} t-label-small`}><span>Face</span><span>{line('face')}</span></p>
        <p className={`${s.ringBody} t-label-small`}><span>Body</span><span>{line('body')}</span></p>
      </div>
    ),
  }
}

const both = (k: number) => {
  const [f, b] = [stats('face', k).reacted, stats('body', k).reacted]
  return f && b ? 'Your face and your body reacted.' : f ? 'Only your face reacted.' : b ? 'Only your body reacted.' : 'Neither your face nor your body reacted.'
}

const secondsWord = (n: number) => `${n}\u00a0${n === 1 ? 'second' : 'seconds'}`

function order(k: number) {
  const [f, b] = [stats('face', k), stats('body', k)]
  if (f.first === null || !f.reacted) return b.reacted ? 'Your body reacted, and nothing showed on your face.' : ''
  if (b.first === null || !b.reacted) return 'It showed on your face, and your body did not react.'
  const d = Math.round(Math.abs(b.first - f.first))
  const [one, two] = f.first <= b.first ? ['face', 'body'] : ['body', 'face']
  return d < 1 ? 'Your face and your body reacted together.' : `Your ${one} reacted first, your ${two} ${secondsWord(d)} later.`
}

function stories(way: string): Story[] {
  const top = strongest()
  const f = stats('face', top)
  const b = stats('body', top)
  if (way === 'b')
    return [
      ...ALL.map((k) => ({ kicker: `${videoName(k)} video`, title: both(k), bleed: true, figure: <Photo k={k}><Mirror k={k} up={0.55} /></Photo> })),
      why(),
    ]
  if (way === 'c')
    return [
      { kicker: `${videoName(top)} video`, title: `${videoName(top)} reached you the most.`, bleed: true, figure: <Photo k={top} tall /> },
      { kicker: `${videoName(top)} video`, title: `After ${secondsWord(Math.round(f.first ?? 0))}, your face reacted.`, bleed: true, figure: <Photo k={top}><Mirror k={top} show={['face']} marks /></Photo> },
      { kicker: `${videoName(top)} video`, title: `${Math.round(b.first ?? 0) - Math.round(f.first ?? 0)} seconds later, your body reacted too.`, bleed: true, figure: <Photo k={top}><Mirror k={top} marks /></Photo> },
      { kicker: `${videoName(top)} video`, title: `Your body took ${secondsWord(Math.round(b.seconds))} to settle.`, bleed: true, figure: <Photo k={top}><Mirror k={top} marks tail /></Photo> },
      why(),
    ]
  const none = count('face') + count('body') === 0
  return [
    { kicker: 'All five videos', title: reactedLine('face'), figure: <FiveVideos part="face" /> },
    { kicker: 'All five videos', title: reactedLine('body'), figure: <FiveVideos part="body" /> },
    ...(none ? [] : [{ kicker: `${videoName(top)} video`, title: `${videoName(top)} reached you the most.`, sub: order(top), figure: <Mirror k={top} /> }]),
    why(),
  ]
}

export function MockStories() {
  const [q, setQ] = useSearchParams()
  const way = q.get('way') ?? 'a'
  const list = stories(way)
  const n = Math.min(list.length, Math.max(1, Number(q.get('n') ?? '1')))
  const st = list[n - 1]
  const go = (i: number) => setQ({ way, n: String(i) })
  return (
    <div className={`${six.page} ${six.steps} ${s.story}`} data-tone="dark">
      <AppHeader label="Resonance report" />
      <nav className={six.progress} aria-label="Steps">
        {list.map((_, i) => (
          <button key={i} type="button" aria-label={`Step ${i + 1}`} onClick={() => go(i + 1)} className={i < n ? six.segOn : ''} />
        ))}
      </nav>
      <p className={`${s.kicker} t-label-default`}>{st.kicker}</p>
      <div className={`${s.figure} ${st.bleed ? s.bleed : ''}`}>{st.figure}</div>
      <div className={s.text}>
        <p className="t-heading-h4">{keep(st.title)}</p>
        {st.sub && <p className={`${s.sec} t-body-small`}>{keep(st.sub)}</p>}
      </div>
      <div className={six.stepCta}>
        {n < list.length ? <Button onClick={() => go(n + 1)} tone="inverse">Next</Button> : <Button to="/profile" tone="inverse">Create my profile</Button>}
      </div>
    </div>
  )
}
