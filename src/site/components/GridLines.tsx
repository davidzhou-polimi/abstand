import { useCallback, useLayoutEffect, useState, type RefObject } from 'react'
import type { GridMetrics } from './grid'
import styles from './GridLines.module.css'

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
  const xs = Array.from({ length: cols + 1 }, (_, i) => Math.round(margin + i * moduleW))
  const ys = Array.from({ length: rows + 1 }, (_, i) => Math.round(margin + i * moduleH))
  const inside = (x: number, y: number) => rects.some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)

  let d = ''
  for (const x of xs) {
    const blocked = rects.filter((r) => x >= r.left && x <= r.right).map((r) => [r.top, r.bottom] as [number, number])
    for (const [a, b] of freeSegments(height, blocked)) d += `M${x - 0.5} ${a}V${b}`
  }
  for (const y of ys) {
    const blocked = rects.filter((r) => y >= r.top && y <= r.bottom).map((r) => [r.left, r.right] as [number, number])
    for (const [a, b] of freeSegments(width, blocked)) d += `M${a} ${y - 0.5}H${b}`
  }

  return (
    <svg className={styles.grid} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={d} className={styles.line} />
      {xs.flatMap((x) =>
        ys.map((y) =>
          inside(x, y) ? null : (
            <rect key={`${x}-${y}`} x={x - 2} y={y - 2} width={4} height={4} rx={1.6} className={styles.dot} />
          ),
        ),
      )}
    </svg>
  )
}
