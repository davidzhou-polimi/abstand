import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router'
import { Button } from '../../components/Button'
import { WebGrid } from '../../components/WebGrid'
import { gridVars } from '../../components/gridLines'
import type { GridMetrics } from '../../site/components/grid'
import outer from '../../assets/sand/outer-ring-clean.webp'
import { demo, demoModule, demoPreset } from '../../data/programme'
import { Days } from './Days'
import { ExposureGlyph, People, Tick } from './glyphs'
import s from './WeekDone.module.css'

/* Schermata WIP: chiusura della settimana e del modulo (mock chiusura21), scura, con la
   griglia del brand come tutti i checkpoint (David, 21 dic). La settimana fatta con le stesse
   righe della lista, tutte piene; poi Continue. Niente scritta sopra il pulsante. */
export function WeekDone() {
  const { n = '1' } = useParams()
  const [params] = useSearchParams()
  if (params.get('demo')) demoPreset(params.get('demo'))
  const [gm, setGm] = useState<GridMetrics | null>(null)
  const module = demoModule()
  const w = module.weeks[Number(n) - 1]
  useEffect(() => {
    if (w) demo.markWeekSeen(w.number)
  }, [w])
  if (!w) return <Navigate to="/training" replace />
  const last = w.number === module.weeks.length
  /* Una riga della settimana per modulo della griglia (righe 3–6): quadrato nella prima
     colonna, testo dalla linea della seconda, tutto a space/8 dalle linee. */
  let r = 3
  const row = (icon: ReactNode, title: string, label?: string, extra?: ReactNode) => (
    <div className={s.row} key={title} style={{ top: `calc(var(--l${r++}) + var(--space-8))` }}>
      <span className={`${s.sq} t-heading-h5`}>{icon}</span>
      <span className={s.txt}>
        {label && <span className={`t-overline outline ${s.sec}`}>{label}</span>}
        <span className={`t-heading-h6 outline ${s.sec}`}>{title}</span>
        {extra}
      </span>
      <span className={`${s.side} ${s.sec}`}>
        <Tick />
      </span>
    </div>
  )
  return (
    <div className={s.page} data-tone="dark" style={gridVars(gm)}>
      {/* David (21 dic 23:43): la griglia solo dove ci sono i contenuti, da sotto la sfumatura
         della sabbia; la prima linea (linea 2) è una linea intera. Variante B del mock
         (localStorage mock-chiusure=b): griglia solo a fine modulo. */}
      <div className={s.gridZone} style={localStorage.getItem('mock-chiusure') === 'b' && !last ? { visibility: 'hidden' } : undefined}>
        <WebGrid margin="--space-12" cols={4} onMetrics={setGm} />
      </div>
      <div className={s.hero} aria-hidden="true">
        <img src={outer} alt="" />
      </div>
      <div className={s.top}>
        <p className={`t-overline outline ${s.sec} ${s.label}`}>
          {last ? `${module.title} done` : `Week ${w.number} done`}
          <Tick size={16} />
          {!last && <span className={s.mod}>{module.title}</span>}
        </p>
        {/* H2: «The mechanism» in H1 andava a capo (David, 22:13). */}
        <h1 className="t-heading-h2 outline">{w.title}</h1>
      </div>
      <div className={s.rows}>
        {w.lessons.map((l) => row(l.number, l.title))}
        {row(<ExposureGlyph />, w.exposure, 'Exposure, 15 min a day', <span className={s.dy}><Days done={demo.exposureDays(w.number)} tone="dark" /></span>)}
        {row(<People />, w.challenge.title, 'Challenge')}
      </div>
      <div className={s.end}>
        <Button
          tone="inverse"
          to="/training"
          onClick={() => {
            if (!last) demo.advanceWeek()
          }}
        >
          Continue
        </Button>
      </div>
    </div>
  )
}
