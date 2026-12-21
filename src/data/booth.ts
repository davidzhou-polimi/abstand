/* I cinque video della persona, letti dal QR della cabina (docs/QR.md), nella forma che serve al
   referto a step. Qui non c'è niente di inventato.

   Il QR della cabina di dicembre (cabina.html, reportUrl) porta, per ogni video: quanto ha reagito
   la pelle (P) e il volto (V), la variazione della pelle in %, l'espressione dominante. Le curve al
   secondo arrivano SOLO per il video che ha avuto più effetto, o per nessuno se il QR è troppo
   fitto. Quindi i cinque video si raccontano con il loro momento più forte, tutti allo stesso modo,
   e l'unica curva vera sta nell'ultimo step.

   Le soglie sono quelle di muting.py (CFG, 21 dic 2026): se cambiano lì, vanno cambiate qui.
   Grafici: 0,04 = riposo, 0,20 = limite. */
import { FILM_ORDER, type Emotion } from './report'
import { cabinPayload } from './payload'

export type Curve = (t: number) => number
export type BoothVideo = {
  film: Emotion
  /* Volto: altezza del momento più forte sulla scala dei grafici; null = volto non visto. */
  face: number | null
  /* Espressione dominante; null se la cabina non la manda. */
  emotion: Emotion | null
  faceOver: boolean
  /* Pelle: picco sopra il riposo, in %; null = nessun dato. */
  pct: number | null
  body: number | null
  bodyOver: boolean
}
/* Il video che ha avuto più effetto, secondo per secondo. */
export type BoothCurve = {
  film: Emotion
  part: 'face' | 'body'
  emotion: Emotion | null
  fn: Curve
  span: number
  over: boolean
  first: number | null
  seconds: number
}
export type Booth = { videos: BoothVideo[]; curve: BoothCurve | null }

export const REST = 0.04
export const LIMIT = 0.2
const CFG = { P_DEAD: 0.05, P_FULL: 0.45, TH_P: 0.35, V_DEAD: 0.3, V_FULL: 0.9, TH_V: 0.45 }
/* Il limite nelle unità di partenza: pelle +19% sopra il riposo, volto +0,57 di espressione. */
const SKIN_LIMIT = 100 * (CFG.P_DEAD + CFG.TH_P * (CFG.P_FULL - CFG.P_DEAD))
const FACE_SPAN = CFG.V_FULL - CFG.V_DEAD
const FACE_LIMIT = CFG.V_DEAD + CFG.TH_V * FACE_SPAN
const scale = (ratio: number) => REST + (LIMIT - REST) * Math.max(-0.12, ratio)
const NO_DATA = 255

/* Nomi interni della cabina e nomi di Abstand. */
const ALIAS: Record<string, Emotion> = {
  joy: 'joy', anger: 'anger', sadness: 'sadness', disgust: 'disgust', fear: 'fear',
  euphoria: 'joy', rage: 'anger', despair: 'sadness', revulsion: 'disgust', panic: 'fear',
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : null
}

type Point = [t: number, v: number]
type Segments = ([number | null, number | null, number, string] | null)[]

/* Curva morbida che passa per i punti senza superarli (cubica monotona di Fritsch e Carlson). */
function smooth(points: Point[]): Curve {
  const n = points.length
  if (n === 1) return () => points[0][1]
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]))
  const tangent = points.map((_, i) => {
    const [a, b] = [slope[i - 1], slope[i]]
    if (a === undefined || b === undefined || a * b <= 0) return 0
    return (2 * a * b) / (a + b)
  })
  return (t) => {
    if (t <= points[0][0]) return points[0][1]
    if (t >= points[n - 1][0]) return points[n - 1][1]
    let i = 0
    while (points[i + 1][0] < t) i++
    const h = points[i + 1][0] - points[i][0]
    const u = (t - points[i][0]) / h
    const [v0, v1] = [points[i][1], points[i + 1][1]]
    return (
      v0 * (1 + 2 * u) * (1 - u) ** 2 + tangent[i] * h * u * (1 - u) ** 2 +
      v1 * u * u * (3 - 2 * u) + tangent[i + 1] * h * u * u * (u - 1)
    )
  }
}

/* Media di due secondi, come la finestra della cabina (V_WIN_S); i secondi senza dato si saltano. */
function pairs(raw: Point[]): Point[] {
  const out: Point[] = []
  raw.forEach(([t, v], i) => {
    const next = raw[i + 1]
    if (next && next[0] - t <= 1) out.push([(t + next[0]) / 2, (v + next[1]) / 2])
  })
  return out.length ? out : raw
}

export function above(fn: Curve, from: number, to: number) {
  let seconds = 0
  let first: number | null = null
  for (let t = from; t <= to; t += 0.05) {
    if (fn(t) > LIMIT) {
      seconds += 0.05
      first ??= t
    }
  }
  return { seconds, first }
}

function decode(data: string) {
  const b64 = data.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)), (c) => c.charCodeAt(0))
}

function read(film: Emotion, order: Emotion[], rows: number[][]): BoothVideo {
  const row = rows[order.indexOf(film)]
  if (!row) return { film, face: null, emotion: null, faceOver: false, pct: null, body: null, bodyOver: false }
  const [P = 0, V = 0, delta = 0, dominant = -1, baseline = 0] = row
  /* Prova senza sensori: la cabina manda P ma non la variazione, che si ricava dalla stessa formula. */
  const pct = baseline > 0 ? Math.max(0, delta) : P > 0 ? 100 * (CFG.P_DEAD + P * (CFG.P_FULL - CFG.P_DEAD)) : null
  const seen = V > 0 || dominant >= 0 || baseline <= 0
  return {
    film,
    face: seen ? scale(V > 0 ? (CFG.V_DEAD + V * FACE_SPAN) / FACE_LIMIT : 0) : null,
    emotion: V > 0 ? (order[dominant] ?? null) : null,
    faceOver: V >= CFG.TH_V,
    pct,
    body: pct === null ? null : scale(pct / SKIN_LIMIT),
    bodyOver: P >= CFG.TH_P,
  }
}

function readCurve(videos: BoothVideo[], order: Emotion[], rows: number[][], segments: Segments): BoothCurve | null {
  /* La cabina ne manda una sola; se ce ne fossero di più, vale la sua regola: media più alta di pelle e volto. */
  const score = (k: number) => (rows[k]?.[0] ?? 0) + (rows[k]?.[1] ?? 0)
  const k = segments.reduce<number>((best, s, i) => (s && order[i] && (best < 0 || score(i) > score(best)) ? i : best), -1)
  const seg = segments[k]
  const video = videos.find((v) => v.film === order[k])
  if (!seg || !video) return null
  let bytes: Uint8Array
  try {
    bytes = decode(seg[3])
  } catch {
    return null
  }
  const n = Math.min(seg[2], Math.floor(bytes.length / 2))
  const from = Math.min(seg[0] ?? 0, Math.max(0, n - 1))
  const span = Math.min(Math.max(seg[1] ?? n, from + 1), n) - from
  const raw = (offset: number): Point[] =>
    Array.from({ length: n }, (_, i): Point => [i + 0.5 - from, bytes[offset + i]]).filter(([, v]) => v !== NO_DATA)
  const [P, V] = rows[k]

  /* Volto. Il QR porta l'espressione più alta di ogni secondo e quanto è salita quella dominante (V):
     dal picco e da V si ricava a che altezza della curva sta il limite usato dalla cabina. */
  const faceCurve = (): Curve | null => {
    const all = raw(n).map(([t, v]): Point => [t, v / 100])
    const points = pairs(all.filter(([t]) => t > 0 && t < span))
    if (points.length < 3) return null
    const peak = Math.max(...points.map(([, v]) => v))
    const rest = Math.min(median(all.filter(([t]) => t < 0 && t > -0.7 * from).map(([, v]) => v)) ?? 0, peak)
    let limit = peak - FACE_SPAN * (V - CFG.TH_V)
    if (V >= 1) limit = Math.min(limit, rest + FACE_LIMIT)
    if (V <= 0) limit = Math.max(limit, rest + FACE_LIMIT)
    if (video.faceOver) limit = Math.max(limit, (rest + peak) / 2)
    const unit = Math.max(0.05, limit - rest)
    return smooth(points.map(([t, v]): Point => [t, scale((v - rest) / unit)]))
  }
  /* Pelle: già in % sopra il riposo di questo video. */
  const bodyCurve = (): Curve | null => {
    const points = pairs(raw(0).filter(([t]) => t > 0 && t < span))
    return points.length < 3 ? null : smooth(points.map(([t, v]): Point => [t, scale((v - 50) / SKIN_LIMIT)]))
  }

  const faceFirst = video.faceOver || (!video.bodyOver && V / CFG.TH_V >= P / CFG.TH_P)
  const face = faceFirst ? faceCurve() : null
  const fn = face ?? bodyCurve() ?? faceCurve()
  if (!fn) return null
  const part = fn === face || !video.body ? 'face' : 'body'
  const over = part === 'face' ? video.faceOver : video.bodyOver
  const a = above(fn, 0, span)
  return { film: video.film, part, emotion: video.emotion, fn, span, over: over && a.first !== null, first: over ? a.first : null, seconds: a.seconds }
}

/* null = web app aperta senza QR: il referto mostra l'esempio. */
export function readBooth(): Booth | null {
  const p = cabinPayload()
  if (!p) return null
  const order = p.emo.split(',').map((name) => ALIAS[name.trim()])
  const videos = FILM_ORDER.map((film) => read(film, order, p.e))
  return { videos, curve: p.s ? readCurve(videos, order, p.e, p.s) : null }
}
