import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { useState } from 'react'
import { WebGrid } from '../components/WebGrid'
import { gridVars } from '../components/gridLines'
import type { GridMetrics } from '../site/components/grid'
import plate from '../assets/sand/piatto-test.png'
import { PROFILES } from '../data/profiles'
import { cabinResult } from '../data/payload'
import styles from './TestResult.module.css'

/* Figma, versione L: «Test result — Exposed / Disguised / Dramatic / Absolute · K Fondo nero»
   (1666:8160, 1666:8257, 1666:8354, 1666:8451): fondo nero, simbolo del profilo chiaro, pulsante
   chiaro. Differenze volute dalla L (David, 21 dic): niente griglia (sta solo sulle storie del
   referto e sulla fine della settimana e del modulo) e descrizione in Body, cioè in Sans. */
export function TestResult() {
  /* Senza QR si mostra il profilo del mock, Disguised. */
  const id = cabinResult()?.profile ?? 2
  const profile = PROFILES[id]
  const [gm, setGm] = useState<GridMetrics | null>(null)
  return (
    <div className={`${styles.page} ${styles.grid}`} data-tone="dark" data-v={localStorage.getItem('mock-prima') ?? 'now'} style={gridVars(gm)}>
      {/* David (21 dic 23:26): il grafico al posto degli anelli, senza tacche, con la griglia;
         niente divisori che raddoppiano le linee (il filo della testata). */}
      {/* Prova senza griglia visibile (localStorage mock-nogrid): stesse posizioni, linee nascoste. */}
      <div style={localStorage.getItem('mock-nogrid') ? { display: 'none' } : undefined}>
        <WebGrid margin="--space-12" cols={4} onMetrics={setGm} />
      </div>
      <div className={styles.head}>
        <AppHeader label="Your profile" />
      </div>
      <main className={styles.screen}>
        <div className={styles.content}>
          {/* Il piatto della persona su quattro moduli, da linea a linea (righe 1–4). Nel codice
             va generato dai suoi dati con la libreria della sabbia; qui è un render di prova. */}
          <img className={styles.plate} src={plate} alt="" />
          <div className={styles.heading}>
            <p className="t-caption outline">You are</p>
            <h1 className="t-heading-h2 outline">{profile.name}</h1>
          </div>
          <p className={`${styles.description} t-body-default outline`}>{profile.description}</p>
        </div>
        <div className={styles.end}>
          <Button to="/report" tone="inverse">
            View your Resonance report
          </Button>
        </div>
      </main>
    </div>
  )
}
