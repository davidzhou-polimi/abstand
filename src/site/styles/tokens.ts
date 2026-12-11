/* I token di tokens.css letti dal codice che disegna su canvas o in SVG (sabbia, griglia), dove le
   variabili CSS non arrivano: una sola fonte, nessun valore copiato a mano. Si leggono i valori di
   :root (tono chiaro); il tono scuro si sceglie con i nomi dei token. */
import css from './tokens.css?raw'

const start = css.indexOf(':root')
const root = css.slice(start, css.indexOf('}', start))
const raw: Record<string, string> = {}
for (const m of root.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) raw[m[1]] = m[2].trim()

export function token(name: string): string {
  let v = raw[name]
  for (let i = 0; v && v.startsWith('var(') && i < 8; i++) v = raw[v.slice(4, -1).trim()]
  if (!v) throw new Error(`Token mancante in tokens.css: ${name}`)
  return v
}

export const tokenPx = (name: string): number => parseFloat(token(name))

export function tokenRgb(name: string): [number, number, number] {
  const h = token(name).replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}
