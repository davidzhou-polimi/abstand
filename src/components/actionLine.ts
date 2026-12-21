/* La quota dei pulsanti, uguale in tutte le schermate (David, 22 dic): sulla griglia della prima
   schermata il pulsante si appoggia al lato inferiore del suo modulo, cioè il bordo basso sta a
   space/8 sopra la linea. Dove la griglia non si vede vale la stessa linea.

   Griglia: quattro colonne quadrate fra i margini space/12, righe a partire dal filo della
   testata. La linea è l'ultima che lascia il pulsante almeno a space/12 dall'area sicura.
   Le schermate la usano con --action-bottom, la distanza dal fondo. Fa eccezione l'introduzione
   di Exposure: lì a quella quota c'è il menu. */
export const COLS = 4

export type ActionLine = { width: number; screen: number; safe: number; margin: number; head: number; module: number; bottom: number }

let probe: HTMLElement | null = null

/* Un elemento nascosto alto quanto lo schermo con le barre del browser aperte (svh), così la
   quota non cambia mentre si scorre; i margini interni portano la testata e le aree sicure. */
export function actionLine(): ActionLine {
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
  const screen = probe.offsetHeight
  const safe = parseFloat(css.paddingBottom)
  const head = parseFloat(css.paddingTop)
  const width = document.getElementById('root')?.offsetWidth || document.documentElement.clientWidth
  const module = (width - 2 * margin) / COLS
  const lowest = screen - safe - margin + s8
  const line = head + Math.floor((lowest - head) / module) * module
  /* bottom = bordo basso del pulsante, dall'alto dello schermo. */
  return { width, screen, safe, margin, head, module, bottom: line - s8 }
}

/* Con le barre del browser chiuse la pagina è più alta (dvh): la differenza va sotto al pulsante. */
export function watchActionLine() {
  const update = () => {
    const { screen, bottom } = actionLine()
    document.documentElement.style.setProperty('--action-bottom', `calc(100dvh - 100svh + ${screen - bottom}px)`)
  }
  update()
  window.addEventListener('resize', update)
}
