import { useCallback, useLayoutEffect, useState, type RefObject } from 'react'
import type { GridMetrics } from './grid'
import styles from './GridLines.module.css'
import { tokenPx } from '../styles/tokens'

const DOT_RADIUS = tokenPx('--radius-xs')

/* Componente Figma «Sito / Griglia», versione «staccata»: le linee si interrompono dietro i testi.
   Ogni elemento con data-knockout dentro la sezione apre un varco nelle linee e nasconde i pallini
   che cadono lì: data-knockout="text" usa le righe di testo vere (una per riga),
   gli altri il riquadro dell'elemento (pulsanti). */
type Rect = { left: number; top: number; right: number; bottom: number }

const PAD = 12

function collectRects(root: HTMLElement): Rect[] {
  const base = root.getBoundingClientRect()
  const rects: Rect[] = []
  const push = (r: DOMRect) => {
    if (r.width === 0 || r.height === 0) return
    rects.push({
      left: r.left - base.left - PAD,
      top: r.top - base.top - PAD,
      right: r.right - base.left + PAD,
      bottom: r.bottom - base.top + PAD,
    })
  }
  root.querySelectorAll<HTMLElement>('[data-knockout]').forEach((el) => {
    if (el.dataset.knockout === 'text') {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      const range = document.createRange()
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue
        range.selectNodeContents(node)
        for (const r of range.getClientRects()) push(r)
      }
    } else {
      push(el.getBoundingClientRect())
    }
  })
  return rects
}

/* Tratti di una linea che restano liberi, togliendo gli intervalli coperti. */
function freeSegments(length: number, blocked: [number, number][]): [number, number][] {
  const sorted = blocked
    .map(([a, b]) => [Math.max(0, a), Math.min(length, b)] as [number, number])
    .filter(([a, b]) => b > a)
    .sort((p, q) => p[0] - q[0])
  const out: [number, number][] = []
  let cursor = 0
  for (const [a, b] of sorted) {
    if (a > cursor) out.push([cursor, a])
    cursor = Math.max(cursor, b)
  }
  if (cursor < length) out.push([cursor, length])
  return out
}

type Props = {
  metrics: GridMetrics | null
  containerRef: RefObject<HTMLElement | null>
}

export function GridLines({ metrics, containerRef }: Props) {
  const [rects, setRects] = useState<Rect[]>([])

  const measure = useCallback(() => {
    const el = containerRef.current
    if (el) setRects(collectRects(el))
  }, [containerRef])

  useLayoutEffect(() => {
    measure()
    document.fonts?.ready.then(measure)
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(measure)
    el.querySelectorAll('[data-knockout]').forEach((k) => ro.observe(k))
    return () => ro.disconnect()
  }, [measure, metrics, containerRef])

  if (!metrics) return null
  const { width, height, margin, cols, rows, moduleW, moduleH } = metrics
  /* Linee e pallini sono allineati agli stessi pixel dello schermo: la linea parte da un pixel intero,
     il pallino ha lo stesso centro della linea. Su schermi a densità 1 un pallino di 4 px non può
     essere centrato su una linea di 1 px, quindi lì diventa di 5 px (2 per parte). */
  const dpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1
  const lwDev = Math.max(1, Math.round(dpr))
  let dotDev = Math.round(4 * dpr)
  if ((dotDev - lwDev) % 2) dotDev += 1
  const lw = lwDev / dpr
  const dot = dotDev / dpr
  const snap = (v: number) => Math.round(v * dpr) / dpr
  // posizione del bordo sinistro (o alto) della linea; il centro è a +lw/2
  const xs = Array.from({ length: cols + 1 }, (_, i) => snap(margin + i * moduleW - lw / 2))
  const ys = Array.from({ length: rows + 1 }, (_, i) => snap(margin + i * moduleH - lw / 2))
  const inside = (x: number, y: number) => rects.some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)

  let d = ''
  for (const x of xs) {
    const c = x + lw / 2
    const blocked = rects.filter((r) => c >= r.left && c <= r.right).map((r) => [r.top, r.bottom] as [number, number])
    for (const [a, b] of freeSegments(height, blocked)) d += `M${c} ${a}V${b}`
  }
  for (const y of ys) {
    const c = y + lw / 2
    const blocked = rects.filter((r) => c >= r.top && c <= r.bottom).map((r) => [r.left, r.right] as [number, number])
    for (const [a, b] of freeSegments(width, blocked)) d += `M${a} ${c}H${b}`
  }
  const off = (dot - lw) / 2

  return (
    <svg className={styles.grid} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={d} className={styles.line} strokeWidth={lw} />
      {xs.flatMap((x) =>
        ys.map((y) =>
          inside(x + lw / 2, y + lw / 2) ? null : (
            <rect key={`${x}-${y}`} x={x - off} y={y - off} width={dot} height={dot} rx={DOT_RADIUS} className={styles.dot} />
          ),
        ),
      )}
    </svg>
  )
}
