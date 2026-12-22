import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { actionLine, COLS, onScreenChange } from './actionLine'
import { AppHeader } from './AppHeader'
import styles from './PlateScreen.module.css'

/* Prima schermata e inizio del programma (decisore «Schermate della web app», giro 25, A «sotto
   il piatto», scelta di David 22 dic): griglia visibile, piatto da linea a linea, sotto i testi a
   sinistra e il pulsante. Alla griglia si allineano i blocchi, a space/8 dalle linee.
   I moduli sono quadrati: quattro colonne fra i margini space/12, righe che partono sotto la
   testata. Il piatto è di quattro moduli e scende a tre o a due se il pulsante uscirebbe dallo
   schermo (telefoni bassi, barre del browser aperte). Se non basta, la schermata scorre.
   Il pulsante sta in alto nell'ultimo modulo: è la quota di tutte le schermate. */

type Props = { label: string; plate: ReactNode; heading: ReactNode; text?: ReactNode; action: ReactNode }
type Layout = { width: number; height: number; margin: number; head: number; module: number; plate: number; heading: number; text: number; action: number }

export function PlateScreen({ label, plate, heading, text, action }: Props) {
  const page = useRef<HTMLDivElement>(null)
  const [l, setL] = useState<Layout | null>(null)

  useLayoutEffect(() => {
    const el = page.current
    if (!el) return
    const update = () => {
      const css = getComputedStyle(el)
      const px = (name: string) => parseFloat(css.getPropertyValue(name)) || 0
      const [s8, s16, s20] = ['--space-8', '--space-16', '--space-20'].map(px)
      const part = (name: string) => el.querySelector<HTMLElement>(`[data-part=${name}]`)?.offsetHeight ?? 0
      const { width, screen, safe, margin, head, module, bottom } = actionLine()
      const line = (k: number) => head + k * module
      const next = (y: number) => Math.ceil((y - head) / module)
      const place = (n: number) => {
        const heading = line(n) + s8
        const after = heading + part('heading')
        const text = part('text') ? line(next(after)) + s8 : after
        const end = part('text') ? text + part('text') : after
        const button = part('action')
        const need = end + s16 + button
        /* Sugli schermi più bassi il testo arriva sotto quella quota: il pulsante scende a space/20
           dal fondo, così resta visibile senza scorrere. */
        const low = screen - safe - s20
        if (need > bottom && need <= low) return { plate: n, heading, text, action: low - button, height: screen }
        const extra = Math.max(0, Math.ceil((need - bottom) / module)) * module
        return { plate: n, heading, text, action: bottom + extra - button, height: screen + extra }
      }
      const all = [4, 3, 2].map(place)
      const fit = all.find((p) => p.height <= screen && p.action === bottom - part('action')) ?? all.find((p) => p.height <= screen) ?? all[1]
      setL({ width, margin, head, module, ...fit })
    }
    const stop = onScreenChange(update)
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
      {/* Due righe in più: a barre del browser chiuse la griglia arriva fino in fondo. */}
      {l && <Lines {...l} height={l.height + 2 * l.module} />}
      <div data-part="head" className={styles.head}>
        <AppHeader label={label} />
      </div>
      <main>
        <div
          className={styles.plate}
          style={l ? { top: `calc(${l.head}px + var(--space-8))`, width: `calc(${l.plate * l.module}px - 2 * var(--space-8))` } : undefined}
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
        <div data-part="action" className={styles.block} style={at(l?.action)}>
          {action}
        </div>
      </main>
    </div>
  )
}

/* Linee da 1 px e pallini 4 × 4 sugli incroci, sui pixel dello schermo, come in WebGrid. */
function Lines({ width, height, margin, head, module }: Layout) {
  const dpr = window.devicePixelRatio || 1
  const lw = Math.max(1, Math.round(dpr)) / dpr
  const snap = (v: number) => Math.round(v * dpr) / dpr
  const xs = Array.from({ length: COLS + 1 }, (_, i) => snap(margin + i * module - lw / 2) + lw / 2)
  const ys = Array.from({ length: Math.floor((height - head) / module) + 1 }, (_, i) => snap(head + i * module - lw / 2) + lw / 2)
  const d = xs.map((x) => `M${x} 0V${height}`).join('') + ys.map((y) => `M0 ${y}H${width}`).join('')
  return (
    <svg className={styles.grid} width={width} height={height} aria-hidden="true">
      <path d={d} className={styles.line} strokeWidth={lw} />
      {xs.flatMap((x) => ys.map((y) => <rect key={`${x}-${y}`} x={x - 2} y={y - 2} width={4} height={4} rx={1} className={styles.dot} />))}
    </svg>
  )
}
