import { Link } from 'react-router'
import { MorphLink } from '../../components/MorphLink'
import { BottomNav } from '../../components/BottomNav'
import { Logo } from '../../site/components/Logo'
import sand from '../../assets/sand/core-ring.webp'
import reactions from '../../assets/explore/reactions-others-expect.jpg'
import colleague from '../../assets/explore/a-colleague-in-a-panic.jpg'
import { CORE_DESCRIPTION, TEASERS, demo } from '../../data/programme'
import { Arrow, Back, Flag, Lens, Play, Tick } from './glyphs'
import { Cover } from './Cover'
import { Days } from './Days'
import s from './Core.module.css'

const base = import.meta.env.BASE_URL

/* David (21 dic 23:26): solo queste due anteprime vere; le altre restano ritagli di sabbia. */
const PHOTO: Record<string, string> = { 'Reactions others expect': reactions, 'A colleague in a panic': colleague }

/* Schermate WIP di Core (mock core15): in cima l'Exposure della settimana (5 minuti al giorno,
   lo stesso componente dei giorni della lista), la copertina unica col nucleo, il video della
   settimana (per la demo il video di benvenuto, col teaser di Chiara), la challenge e la fila
   di Explore. Explore = il catalogo dei video usciti. Le anteprime del catalogo sono ritagli
   della sabbia, provvisori finché non si decidono le anteprime nel decisore. */
const RAIL: [string, string, boolean][] = [
  ['A colleague in a panic', '7 December', true],
  ['Reactions others expect', '30 November', true],
  ['Several emotions at once', '16 November', false],
]
const FOR_YOU: [string, string, boolean][] = [
  ['Anger in a meeting', '23 November', true],
  ['A colleague in a panic', '7 December', true],
  ['A call in a panic', '9 November', false],
]
const SITUATIONS: [string, number][] = [
  ['At work', 6],
  ['At home', 5],
  ['With friends', 4],
  ['Crowds', 3],
  ['By phone', 3],
  ['Over days', 3],
]
const POS = ['20% 10%', '80% 30%', '40% 80%', '70% 70%', '10% 60%', '55% 20%']

function Thumb({ i, seen, title }: { i: number; seen?: boolean; title?: string }) {
  const photo = title ? PHOTO[title] : undefined
  return (
    <span className={s.thumb}>
      {photo ? (
        <span className={s.sand} style={{ backgroundImage: `url(${photo})`, backgroundPosition: 'center', backgroundSize: 'cover', filter: 'none', inset: 0, opacity: 1 }} />
      ) : (
        <span className={s.sand} style={{ backgroundImage: `url(${sand})`, backgroundPosition: POS[i % POS.length] }} />
      )}
      <span className={`${s.meta} t-label-small`}>
        <span>5 min</span>
        {seen && <Tick />}
      </span>
    </span>
  )
}

function Card({ v, i }: { v: [string, string, boolean]; i: number }) {
  return (
    <div className={s.card}>
      <Thumb i={i} seen={v[2]} title={v[0]} />
      <p className={`t-label-small ${s.sec}`}>{v[1]}</p>
      <p className="t-heading-h6">{v[0]}</p>
    </div>
  )
}

export function Core() {
  const days = demo.exposureDays(demo.week)
  return (
    <div className={s.page}>
      <div className={s.head}>
        <Logo height={8.736} />
        <span className="t-overline">Your programme</span>
      </div>
      <Link to="/exposure" className={s.xs}>
        <span className={s.xh}>
          <span className="t-overline">Exposure this week</span>
          <span className={`t-label-small ${s.sec}`}>{days.length} of 5 days</span>
        </span>
        <span className={s.xr}>
          <Days done={days} today={demo.today} size={28} />
          <span className={`${s.td} t-label-default`}>
            Today, 5 min
            <Arrow size={16} />
          </span>
        </span>
      </Link>
      <Cover ring="core">
        <h1 className="t-heading-h1">Core</h1>
        <p className={`t-body-default ${s.sec} ${s.desc}`}>{CORE_DESCRIPTION}</p>
      </Cover>
      <section className={s.section} style={{ gap: 'var(--space-20)' }}>
        <p className={s.meta2}>
          <span className="t-overline">This week</span>
          <span className={`t-label-small ${s.sec}`}>14 December</span>
        </p>
        <MorphLink to="/training/video/core/player" className={s.vid} play>
          <img src={base + TEASERS.core.poster} alt="" />
          <span className={`${s.tag} t-overline`}>New</span>
          <span className={s.play}>
            <Play />
          </span>
        </MorphLink>
        <div className={s.stack}>
          <h2 className="t-heading-h3">Where holding is hardest</h2>
          <p className={`t-label-default ${s.sec}`}>Video, 5 min</p>
        </div>
        <div className={s.row}>
          <span className={s.sqb}>
            <Flag />
          </span>
          <div className={s.stack}>
            <p className="t-heading-h6">A situation that lasts for days</p>
            <p className={`t-label-default ${s.sec}`}>Challenge, once this week</p>
          </div>
        </div>
      </section>
      <section className={s.section}>
        <div className={s.sh}>
          <h2 className="t-heading-h5">Explore</h2>
          <Link to="/training/core/explore" className={`t-label-small ${s.link}`}>
            See all
            <Arrow size={16} />
          </Link>
        </div>
        <div className={s.scroller}>
          {RAIL.map((v, i) => (
            <Card key={v[0]} v={v} i={i + 1} />
          ))}
        </div>
      </section>
      <BottomNav active="programme" />
    </div>
  )
}

export function CoreExplore() {
  return (
    <div className={s.page}>
      <div className={s.top}>
        <Link to="/training/core" aria-label="Back" className={s.icon}>
          <Back />
        </Link>
        <h1 className="t-heading-h5" style={{ flex: 1 }}>
          Explore
        </h1>
        <span className={s.icon}>
          <Lens />
        </span>
      </div>
      <MorphLink to="/training/video/core/player" className={`${s.vid} ${s.feat}`} play>
        <img src={base + TEASERS.core.poster} alt="" />
        <span className={`${s.tag} t-overline`}>New this week</span>
        <span className={s.play}>
          <Play />
        </span>
      </MorphLink>
      <div className={s.featText}>
        <h2 className="t-heading-h4">Where holding is hardest</h2>
        <p className={`t-label-default ${s.sec}`}>5 min</p>
      </div>
      <section className={s.section}>
        <div className={s.stack}>
          <h2 className="t-heading-h5">For you</h2>
          <p className={`t-body-small ${s.sec}`}>From your last Resonance report: rage and panic.</p>
        </div>
        <div className={s.scroller}>
          {FOR_YOU.map((v, i) => (
            <Card key={v[0]} v={v} i={i + 3} />
          ))}
        </div>
      </section>
      <section className={s.section}>
        <h2 className="t-heading-h5">By situation</h2>
        <div className={s.sits}>
          {SITUATIONS.map(([t, n]) => (
            <div key={t} className={s.sit}>
              <span className="t-heading-h6">{t}</span>
              <span className={`t-label-small ${s.sec} ${s.link}`}>
                {n} videos
                <Arrow size={16} />
              </span>
            </div>
          ))}
        </div>
      </section>
      <BottomNav active="programme" />
    </div>
  )
}
