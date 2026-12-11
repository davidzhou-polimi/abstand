import { useLayoutEffect, useState, type RefObject } from 'react'

/* Regola della griglia del Brand book (cap. Grid, Frame 189 della pagina «Interfaccia v2»):
   prima il margine, 3% del lato corto, su tutti i lati; poi la superficie si riempie di moduli
   vicini a 180 px, ridimensionati perché entrino interi (in larghezza e in altezza separatamente).
   Colonne sempre pari (Brand book, cap. 05 Layout): l'asse centrale cade su una linea, così un
   elemento centrato si aggancia lì e la pagina si divide in due metà uguali. Righe libere. */
export const GRID_MARGIN = 0.03
export const GRID_MODULE = 180

export type GridMetrics = {
  width: number
  height: number
  margin: number
  cols: number
  rows: number
  moduleW: number
  moduleH: number
}

/* margin: margine fisso in px (la web app usa 24, space/24, come nelle schermate Figma);
   senza, il 3% del lato corto. */
export function computeGrid(width: number, height: number, fixedMargin?: number): GridMetrics {
  const margin = fixedMargin ?? GRID_MARGIN * Math.min(width, height)
  const cols = Math.max(2, 2 * Math.round((width - 2 * margin) / GRID_MODULE / 2))
  const rows = Math.max(1, Math.round((height - 2 * margin) / GRID_MODULE))
  return {
    width,
    height,
    margin,
    cols,
    rows,
    moduleW: (width - 2 * margin) / cols,
    moduleH: (height - 2 * margin) / rows,
  }
}

/* Misura l'elemento e ricalcola la griglia a ogni cambio di dimensione. */
export function useGrid(ref: RefObject<HTMLElement | null>, fixedMargin?: number) {
  const [metrics, setMetrics] = useState<GridMetrics | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const { width, height } = el.getBoundingClientRect()
      setMetrics((prev) =>
        prev && prev.width === width && prev.height === height ? prev : computeGrid(width, height, fixedMargin),
      )
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, fixedMargin])
  return metrics
}

/* Variabili CSS con cui le sezioni appoggiano il contenuto sulla griglia. */
export function gridVars(m: GridMetrics | null): Record<string, string> {
  if (!m) return {}
  return {
    '--grid-margin': `${m.margin}px`,
    '--grid-module-w': `${m.moduleW}px`,
    '--grid-module-h': `${m.moduleH}px`,
    '--grid-cols': String(m.cols),
    '--grid-rows': String(m.rows),
  }
}
