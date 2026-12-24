import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AppHeader } from './AppHeader'
import { COLS, onScreenGrid, screenGrid, type ScreenGrid } from './screenGrid'
import styles from './PlateScreen.module.css'

/* Prima schermata e inizio del programma (decisore «Schermate della web app», giro 25, A «sotto
   il piatto», scelta di David 22 dic): griglia visibile, piatto da linea a linea, sotto i testi a
   sinistra e il pulsante. Alla griglia si allineano i blocchi, a space/8 dalle linee.
   I moduli li dà screenGrid.ts, sul formato del telefono: non sono sempre quadrati, il piatto resta
   un cerchio dentro un blocco di quattro moduli per quattro. Scende a tre o a due se i testi
   arriverebbero al pulsante (telefoni bassi, barre del browser aperte). Se non basta, la schermata
   si allunga di righe intere e scorre. */

type Props = { label: string; plate: ReactNode; heading: ReactNode; text?: ReactNode; action: ReactNode }
type Layout = ScreenGrid & { height: number; plate: number; heading: number; text: number; button: number }

export function PlateScreen({ label, plate, heading, text, action }: Props) {
  const page = useRef<HTMLDivElement>(null)
  const [l, setL] = useState<Layout | null>(null)

  useLayoutEffect(() => {
    const el = page.current
    if (!el) return
    const update = () => {
      const css = getComputedStyle(el)
      const px = (name: string) => parseFloat(css.getPropertyValue(name)) || 0
      const [s8, s16] = ['--space-8', '--space-16'].map(px)
      const part = (name: string) => el.querySelector<HTMLElement>(`[data-part=${name}]`)?.offsetHeight ?? 0
      const grid = screenGrid()
      const line = (k: number) => grid.head + k * grid.moduleH
      const place = (n: number) => {
        const heading = line(n) + s8
        const after = heading + part('heading')
        /* Il testo parte dalla prima linea libera sotto il titolo. */
        const text = part('text') ? line(Math.ceil((after - grid.head) / grid.moduleH)) + s8 : after
        const extra = Math.max(0, Math.ceil((text + part('text') + s16 - grid.action) / grid.moduleH)) * grid.moduleH
        return { plate: n, heading, text, button: grid.action + extra, height: grid.screen + extra }
      }
      const all = [4, 3, 2].map(place)
      setL({ ...grid, ...(all.find((p) => p.height === grid.screen) ?? all[2]) })
    }
    update()
    const stop = onScreenGrid(update)
    const ro = new ResizeObserver(update)
    ro.observe(el)
    el.querySelectorAll('[data-part]').forEach((part) => ro.observe(part))
    return () => {
      stop()
      ro.disconnect()
    }
  }, [])

  const at = (top: number | undefined): CSSProperties => ({ top: top ?? 0 })
  return (
    <div ref={page} className={styles.page} data-tone="dark" style={l ? { height: l.height } : { visibility: 'hidden' }}>
      {l && <Lines {...l} />}
      <div data-part="head" className={styles.head}>
        <AppHeader label={label} />
      </div>
      <main>
        <div
          className={styles.plate}
          style={l ? disc(l) : undefined}
        >
          {plate}
        </div>
        <div data-part="heading" className={styles.block} style={at(l?.heading)}>
          {heading}
        </div>
        {text && (
          <div data-part="text" className={styles.block} style={at(l?.text)}>
            {text}
          </div>
        )}
        <div data-part="action" className={styles.block} style={at(l?.button)}>
          {action}
        </div>
      </main>
    </div>
  )
}

/* Il cerchio più grande nel suo blocco di moduli, a space/8 dalle linee: parte da sinistra come i
   testi; quando occupa tutte le colonne sta in mezzo. */
function disc({ margin, head, moduleW, moduleH, plate }: Layout): CSSProperties {
  const [w, h] = [plate * moduleW, plate * moduleH]
  const side = Math.min(w, h)
  return {
    top: `calc(${head + (h - side) / 2}px + var(--space-8))`,
    left: `calc(${margin + (plate === COLS ? (w - side) / 2 : 0)}px + var(--space-8))`,
    width: `calc(${side}px - 2 * var(--space-8))`,
  }
}

/* Linee da 1 px e pallini 4 × 4 sugli incroci, sui pixel dello schermo, come in WebGrid. */
export function Lines({ width, height, margin, head, rows, moduleW, moduleH, screen }: ScreenGrid & { height: number }) {
  const dpr = window.devicePixelRatio || 1
  const lw = Math.max(1, Math.round(dpr)) / dpr
  const snap = (v: number) => Math.round(v * dpr) / dpr
  const xs = Array.from({ length: COLS + 1 }, (_, i) => snap(margin + i * moduleW - lw / 2) + lw / 2)
  const ys = Array.from({ length: rows + Math.round((height - screen) / moduleH) + 1 }, (_, i) => snap(head + i * moduleH - lw / 2) + lw / 2)
  const d = xs.map((x) => `M${x} 0V${height}`).join('') + ys.map((y) => `M0 ${y}H${width}`).join('')
  return (
    <svg className={styles.grid} width={width} height={height} aria-hidden="true">
      <path d={d} className={styles.line} strokeWidth={lw} />
      {xs.flatMap((x) => ys.map((y) => <rect key={`${x}-${y}`} x={x - 2} y={y - 2} width={4} height={4} rx={1} className={styles.dot} />))}
    </svg>
  )
}
