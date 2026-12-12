import { useEffect, useRef, useState } from 'react'
import { Hero } from './Hero'
import { SandSphere } from './SandSphere'
import { PROFILES, type SandMouse, type SandValues } from './sand/engine'
import styles from './SandStage.module.css'

/* PROTOTIPO (12 dic, idea di David): un solo piatto di sabbia per la hero e per i profili.
   – Entrando nella pagina i granelli compaiono sparsi e convergono da tutte le direzioni a formare il grafico.
   – Nella hero il grafico è Absolute; il mouse è un'emozione che arriva da fuori e lo disturba.
   – Scorrendo, la hero se ne va e il piatto resta fermo: a ogni profilo il grafico muta nei suoi valori;
     alla fine torna ad Absolute e se ne va con la sezione.
   IPOTESI di Claude: la sezione dei profili subito dopo la hero; ordine Disguised, Dramatic, Exposed, poi Absolute
   (il ritorno). Testi dei profili presi dalla pagina How it works; la legenda degli anelli è di Claude. */
const PLATE = { x: 0.84, y: 0.53, r: 0.886 * 0.4 }

type Step = { id: string; name: string; values: SandValues; title: string; text: string; caption?: string }

const STEPS: Step[] = [
  {
    id: 'profiles',
    name: 'What we measure',
    values: PROFILES.absolute,
    title: 'Two boundaries. Four profiles.',
    text: 'Each boundary holds or gives way, so every person reads as one of four profiles. Your report tells you which one is yours.',
    caption: 'Outer ring – your face · Inner ring – your body',
  },
  {
    id: 'disguised',
    name: 'Disguised',
    values: PROFILES.disguised,
    title: 'Disguised',
    text: 'Your face already belongs to you. Your body still belongs to everyone else.',
    caption: 'Face holds · Body gives way',
  },
  {
    id: 'dramatic',
    name: 'Dramatic',
    values: PROFILES.dramatic,
    title: 'Dramatic',
    text: 'Your body keeps its own rhythm. Your face still mirrors the people around you.',
    caption: 'Face gives way · Body holds',
  },
  {
    id: 'exposed',
    name: 'Exposed',
    values: PROFILES.exposed,
    title: 'Exposed',
    text: 'Both boundaries give way. Other people’s emotions move through you freely.',
    caption: 'Face gives way · Body gives way',
  },
  {
    id: 'absolute',
    name: 'Absolute',
    values: PROFILES.absolute,
    title: 'Absolute',
    text: 'Face and body both hold. What you feel is entirely your own.',
    caption: 'Face holds · Body holds',
  },
]

export function SandStage({ tone = 'dark', mouse = 'resonate' }: { tone?: 'light' | 'dark'; mouse?: SandMouse }) {
  const [active, setActive] = useState(-1) // -1 = hero
  const refs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    // il passo attivo è quello che attraversa la metà dello schermo
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const i = refs.current.indexOf(e.target as HTMLDivElement)
          if (i >= 0) setActive(i)
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    // sopra la prima riga dei profili si torna alla hero
    const onScroll = () => {
      const first = refs.current[0]
      if (first && first.getBoundingClientRect().top > window.innerHeight / 2) setActive(-1)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const values = active < 0 ? PROFILES.absolute : STEPS[active].values

  return (
    <div className={styles.stage} data-tone={tone}>
      <div className={styles.layer} aria-hidden="true">
        {/* la tela copre tutto il livello (i granelli arrivano da tutto lo schermo); il piatto sta dove la hero
            lo mette in Figma: centro all'84% e al 53%, diametro 88,6% dell'altezza */}
        <SandSphere className={styles.canvas} tone={tone} plate={PLATE} intro mouse={mouse} profile={values} />
      </div>
      <Hero tone={tone} sand={false} />
      <section className={styles.profiles} aria-label="Profiles">
        {STEPS.map((s, i) => (
          <div
            key={s.id}
            id={s.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            className={styles.step}
            data-active={active === i}
          >
            <div className={styles.text}>
              <p className={`t-overline ${styles.secondary}`}>{i === 0 ? 'Resonance Assessment' : `Profile · ${s.name}`}</p>
              <h2 className={i === 0 ? 't-heading-h1' : 't-display'}>{s.title}</h2>
              <p className={`t-body-default ${styles.secondary}`}>{s.text}</p>
              {s.caption && <p className={`t-label-small ${styles.muted}`}>{s.caption}</p>}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
