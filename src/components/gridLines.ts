import type { CSSProperties } from 'react'
import type { GridMetrics } from '../site/components/grid'
import { STATUS_BAR } from './WebGrid'

/* Linee della griglia J/K/L in coordinate della schermata (la status bar di 62 è fuori):
   --l0…--lN orizzontali, --c0…--cN verticali, --mh e --mw il modulo. Le schermate con la
   griglia visibile ci appoggiano grafici (da linea a linea) e testi (linea + space/8). */
export function gridVars(m: GridMetrics | null): CSSProperties {
  if (!m) return {}
  const v: Record<string, string> = { '--mh': `${m.moduleH}px`, '--mw': `${m.moduleW}px` }
  for (let k = 0; k <= m.rows; k++) v[`--l${k}`] = `${m.margin + k * m.moduleH - STATUS_BAR}px`
  for (let i = 0; i <= m.cols; i++) v[`--c${i}`] = `${m.margin + i * m.moduleW}px`
  return v as CSSProperties
}
