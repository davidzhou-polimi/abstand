/* La quota dei pulsanti, uguale in tutte le schermate (David, 22 dic): sulla griglia della prima
   schermata il pulsante sta nell'ultimo modulo, allineato in alto, cioè il bordo alto è a space/8
   sotto la linea. L'ultimo modulo è quello più in basso in cui il pulsante intero sta sopra
   l'area sicura, anche se il bordo dello schermo lo taglia. Dove la griglia non si vede vale la
   stessa quota.

   Griglia: quattro colonne quadrate fra i margini space/12, righe a partire dal filo della
   testata. Le schermate usano --action-bottom, la distanza dal fondo. Fa eccezione
   l'introduzione di Exposure: lì a quella quota c'è il menu. */
export const COLS = 4

export type ActionLine = { width: number; screen: number; safe: number; margin: number; head: number; module: number; bottom: number }

let probe: HTMLElement | null = null
let full: HTMLElement | null = null

/* Un elemento nascosto alto quanto lo schermo con le barre del browser aperte (svh), così la
   quota non cambia mentre si scorre; i margini interni portano la testata e le aree sicure. */
export function actionLine(): ActionLine {
  if (!probe) {
    probe = document.createElement('div')
    probe.setAttribute('aria-hidden', 'true')
    probe.style.cssText =
      'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none;box-sizing:border-box;' +
      'padding-top:calc(var(--header-height) + var(--safe-top));padding-bottom:var(--safe-bottom)'
    full = document.createElement('div')
    full.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none'
    document.body.append(probe, full)
  }
  const css = getComputedStyle(probe)
  const px = (name: string) => parseFloat(css.getPropertyValue(name)) || 0
  const s8 = px('--space-8')
  const margin = px('--space-12')
  const screen = probe.offsetHeight
  /* In Safari l'area sicura compare solo quando le barre si chiudono, cioè sotto i 100svh: lì non
     conta. Vale dove barre non ce ne sono (app sulla schermata Home). */
  const bars = (full?.offsetHeight ?? screen) - screen
  const safe = Math.max(0, parseFloat(css.paddingBottom) - bars)
  const head = parseFloat(css.paddingTop)
  const width = document.getElementById('root')?.offsetWidth || document.documentElement.clientWidth
  const module = (width - 2 * margin) / COLS
  const button = px('--button-height')
  const lowest = screen - Math.max(safe, px('--space-4')) - button - s8
  const line = head + Math.floor((lowest - head) / module) * module
  /* bottom = bordo basso del pulsante, dall'alto dello schermo. */
  return { width, screen, safe, margin, head, module, bottom: line + s8 + button }
}

/* Chiama update adesso e ogni volta che cambiano lo schermo (svh, area sicura) o la larghezza. */
export function onScreenChange(update: () => void) {
  update()
  const ro = new ResizeObserver(update)
  if (probe) ro.observe(probe)
  window.addEventListener('resize', update)
  return () => {
    ro.disconnect()
    window.removeEventListener('resize', update)
  }
}

/* La distanza resta fissa mentre le barre del browser si aprono e si chiudono: le schermate sono
   alte 100svh, e lo spazio in più a barre chiuse resta fuori dalla pagina, col colore del fondo.
   Se si accorcia solo l'altezza è la tastiera, e la quota non cambia.
   Le schermate più lunghe dello schermo finiscono a barre chiuse, dove in basso c'è l'indicatore
   della Home: sotto al pulsante restano almeno space/40, sempre gli stessi. */
const KEYBOARD = 120

export function watchActionLine(root: HTMLElement) {
  let last: ActionLine | null = null
  let bottom = 0
  const style = document.documentElement.style
  const fit = () => {
    const page = root.firstElementChild
    if (!page || !last) return
    const natural = page.getBoundingClientRect().height - (parseFloat(style.getPropertyValue('--action-bottom')) - bottom)
    const end = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--space-40'))
    style.setProperty('--action-bottom', `${natural > last.screen + 1 ? Math.max(bottom, end) : bottom}px`)
  }
  const ro = new ResizeObserver(fit)
  onScreenChange(() => {
    const now = actionLine()
    if (last && now.width === last.width && now.screen < last.screen - KEYBOARD) return
    last = now
    bottom = now.screen - now.bottom
    style.setProperty('--action-line', `${bottom}px`)
    style.setProperty('--action-bottom', `${bottom}px`)
    fit()
  })
  new MutationObserver(() => {
    ro.disconnect()
    if (root.firstElementChild) ro.observe(root.firstElementChild)
    fit()
  }).observe(root, { childList: true })
}
