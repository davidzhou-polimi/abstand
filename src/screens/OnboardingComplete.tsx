import { useEffect, useRef, useState } from 'react'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { WebGrid } from '../components/WebGrid'
import { gridVars } from '../components/gridLines'
import type { GridMetrics } from '../site/components/grid'
import { cabinResult } from '../data/payload'
import styles from './OnboardingComplete.module.css'

/* Figma L: «Onboarding complete» (1666:8548), con la griglia. David (21 dic 23:43): la griglia
   resta, il piatto va su moduli interi e si anima. Il piatto è quello della persona e, appena si
   apre la schermata, tutta la sabbia si muove insieme verso Absolute (come «insieme» in
   sabbia/brulica-figma): il programma che comincia. Libreria della sabbia in public/. */
type Sand = { set: (v: Record<string, number>) => void; jump?: (v: Record<string, number>) => void; destroy?: () => void }
declare global {
  interface Window {
    AbstandSand?: { mount: (c: HTMLCanvasElement, o: Record<string, unknown>) => Sand }
  }
}

const START = { euphoria: 0.18, rage: 0.41, despair: 0.96, revulsion: 0.27, panic: 0.63, skin: 0.86 }
const GOAL = { euphoria: 0.05, rage: 0.05, despair: 0.05, revulsion: 0.05, panic: 0.05, skin: 0.05 }

function loadSand() {
  return new Promise<void>((ok) => {
    if (window.AbstandSand) return ok()
    const s = document.createElement('script')
    s.src = import.meta.env.BASE_URL + 'abstand-sand.js'
    s.onload = () => ok()
    document.head.appendChild(s)
  })
}

export function OnboardingComplete() {
  const [gm, setGm] = useState<GridMetrics | null>(null)
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let sand: Sand | null = null
    let t = 0
    loadSand().then(() => {
      if (!ref.current || !window.AbstandSand) return
      /* Per il mock i valori del profilo Exposed della demo; nel codice vengono dal QR. */
      void cabinResult
      const start = START
      sand = window.AbstandSand.mount(ref.current, { tone: 'dark', smoothing: 1.6, values: start })
      sand.jump?.(start)
      t = window.setTimeout(() => sand?.set(GOAL), 500)
    })
    return () => {
      window.clearTimeout(t)
      sand?.destroy?.()
    }
  }, [])
  return (
    <div className={styles.page} data-tone="dark" data-v={localStorage.getItem('mock-prima') ?? 'now'} style={gridVars(gm)}>
      <WebGrid margin="--space-12" cols={4} onMetrics={setGm} />
      <div className={styles.head}>
        <AppHeader label="Membership" />
      </div>
      {/* Il disco della sabbia su quattro moduli (righe 1–4), nero pieno; fuori si vede la griglia. */}
      <div className={styles.disc}>
        <canvas ref={ref} className={styles.canvas} />
      </div>
      <div className={styles.message}>
        <p className="t-caption outline">Membership confirmed</p>
        <h1 className="t-heading-h2 outline">
          Your programme
          <br />
          starts today
        </h1>
      </div>
      <div className={styles.end}>
        <Button to="/training" tone="inverse">
          Go to your programme
        </Button>
      </div>
    </div>
  )
}
