/* Griglia dello schermo, costruita sul formato del telefono (David, 22 dic): prima i margini, poi i
   moduli si ridimensionano per entrare interi. Quattro colonne fra i margini space/12; le righe
   partono dal filo della testata e finiscono a un margine dal fondo, sopra l'area sicura. Il
   numero di righe è quello che tiene il modulo più vicino al quadrato.

   Il pulsante sta nell'ultimo modulo, allineato in alto, cioè a space/8 sotto la linea. Dove la
   griglia non si vede vale la stessa quota: le schermate usano --action-bottom, la distanza dal
   fondo. Fa eccezione l'introduzione di Exposure: lì a quella quota c'è il menu. */
export const COLS = 4
const COLUMN = 430

export type ScreenGrid = {
  width: number
  screen: number
  margin: number
  head: number
  rows: number
  moduleW: number
  moduleH: number
  /* bordo alto del pulsante, dall'alto dello schermo */
  action: number
}

let probe: HTMLElement | null = null

/* Un elemento nascosto alto quanto lo schermo; i margini interni portano la testata e le aree
   sicure. */
function measure(): ScreenGrid {
  if (!probe) {
    probe = document.createElement('div')
    probe.setAttribute('aria-hidden', 'true')
    probe.style.cssText =
      'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none;box-sizing:border-box;' +
      'padding-top:calc(var(--header-height) + var(--safe-top));padding-bottom:var(--safe-bottom)'
    document.body.append(probe)
  }
  const css = getComputedStyle(probe)
  const px = (name: string) => parseFloat(css.getPropertyValue(name)) || 0
  const s8 = px('--space-8')
  const margin = px('--space-12')
  const width = Math.min(COLUMN, document.documentElement.clientWidth)
  const screen = probe.offsetHeight
  const head = parseFloat(css.paddingTop)
  const moduleW = (width - 2 * margin) / COLS
  const height = screen - Math.max(parseFloat(css.paddingBottom), margin) - head
  const square = (n: number) => Math.abs(Math.log(height / n / moduleW))
  const low = Math.max(1, Math.floor(height / moduleW))
  let rows = square(low + 1) < square(low) ? low + 1 : low
  while (rows > 1 && height / rows < px('--button-height') + 2 * s8) rows--
  const moduleH = height / rows
  return { width, screen, margin, head, rows, moduleW, moduleH, action: Math.round(head + (rows - 1) * moduleH + s8) }
}

/* Una misura sola per tutte le schermate. Cambia con la larghezza o con l'altezza vera dello
   schermo; se si accorcia solo l'altezza è la tastiera, e la griglia resta com'è. */
const KEYBOARD = 120
let grid: ScreenGrid | null = null
const listeners = new Set<() => void>()

function update() {
  const now = measure()
  if (grid && now.width === grid.width && now.screen < grid.screen - KEYBOARD) return
  if (grid && JSON.stringify(now) === JSON.stringify(grid)) return
  grid = now
  const button = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--button-height'))
  document.documentElement.style.setProperty('--action-bottom', `${now.screen - now.action - button}px`)
  listeners.forEach((listener) => listener())
}

export function screenGrid(): ScreenGrid {
  if (!grid) update()
  return grid!
}

export function onScreenGrid(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function watchScreenGrid() {
  update()
  if (probe) new ResizeObserver(update).observe(probe)
  window.addEventListener('resize', update)
}
