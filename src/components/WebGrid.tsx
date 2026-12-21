import { useLayoutEffect, useRef, useState } from 'react'
import { computeGrid, type GridMetrics } from '../site/components/grid'
import styles from './WebGrid.module.css'

/* Griglia del Brand book (cap. 05 «Layout») nelle schermate della web app, come nella riga H
   «Griglia alleggerita»: margine space/12 (3% del lato corto, come nella versione J), poi moduli
   vicini a 180 px che entrano interi. I testi stanno a space/20 dal bordo (margine 12 + maschera 8). Linee da 1 px fino al bordo e un pallino
   4 × 4 (raggio radius/xs) su ogni incrocio; colori dai token --grid-line e --grid-dot,
   che cambiano sulle schermate scure (data-tone="dark").
   Linee e pallini cadono sui pixel dello schermo, come nel sito. La griglia sta dietro
   al contenuto; i testi hanno la loro maschera (classe .mask). */
/* Le schermate Figma comprendono la status bar iOS (alta 62), che la web app non disegna:
   la griglia si calcola sul frame Figma intero, spostato in alto di 62, così le linee cadono
   negli stessi punti rispetto alla testata e al contenuto (la linea del margine in alto
   resta fuori, dove in Figma passa sopra la status bar). */
export const STATUS_BAR = 62

function tokenPx(el: HTMLElement, name: string) {
  return parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0
}

/* Varianti: senza props la griglia H (margine space/24, moduli vicini a 180).
   cols + margin: griglia della versione J/K/L (margine space/12 = 3% del lato corto,
   4 colonne, righe quadrate quanto entrano). onMetrics passa le misure alla schermata,
   che ci appoggia il contenuto. */
type Props = {
  margin?: string
  cols?: number
  onMetrics?: (m: GridMetrics) => void
}

export function WebGrid({ margin = '--space-24', cols, onMetrics }: Props = {}) {
  const ref = useRef<HTMLDivElement>(null)
  const [m, setM] = useState<GridMetrics | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      /* Con lo zoom CSS (registrazioni dei video) le misure arrivano già moltiplicate. */
      const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1
      const r = el.getBoundingClientRect()
      const width = r.width / z
      const height = r.height / z
      setM((prev) => {
        if (prev && prev.width === width && prev.height === height + STATUS_BAR) return prev
        const H = height + STATUS_BAR
        const mg = tokenPx(el, margin)
        if (!cols) return computeGrid(width, H, mg)
        const moduleW = (width - 2 * mg) / cols
        const rows = Math.max(1, Math.round((H - 2 * mg) / moduleW))
        return { width, height: H, margin: mg, cols, rows, moduleW, moduleH: (H - 2 * mg) / rows }
      })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [margin, cols])

  useLayoutEffect(() => {
    if (m && onMetrics) onMetrics(m)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m])

  let svg = null
  if (m) {
    const { width, margin, cols, rows, moduleW, moduleH } = m
    const height = m.height - STATUS_BAR
    const dpr = window.devicePixelRatio || 1
    const lwDev = Math.max(1, Math.round(dpr))
    let dotDev = Math.round(4 * dpr)
    if ((dotDev - lwDev) % 2) dotDev += 1
    const lw = lwDev / dpr
    const dot = dotDev / dpr
    const snap = (v: number) => Math.round(v * dpr) / dpr
    const xs = Array.from({ length: cols + 1 }, (_, i) => snap(margin + i * moduleW - lw / 2))
    const ys = Array.from({ length: rows + 1 }, (_, i) => snap(margin + i * moduleH - lw / 2 - STATUS_BAR)).filter(
      (y) => y > -lw,
    )
    let d = ''
    for (const x of xs) d += `M${x + lw / 2} 0V${height}`
    for (const y of ys) d += `M0 ${y + lw / 2}H${width}`
    const off = (dot - lw) / 2
    const r = ref.current ? tokenPx(ref.current, '--radius-xs') : 0
    svg = (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <path d={d} className={styles.line} strokeWidth={lw} />
        {xs.flatMap((x) =>
          ys.map((y) => (
            <rect key={`${x}-${y}`} x={x - off} y={y - off} width={dot} height={dot} rx={r} className={styles.dot} />
          )),
        )}
      </svg>
    )
  }

  return (
    <div ref={ref} className={styles.grid} aria-hidden="true">
      {svg}
    </div>
  )
}
