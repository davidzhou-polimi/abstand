import { FILM_ORDER } from '../../data/report'
import { userProfile } from '../../data/payload'
import { PROFILES, type ProfileId } from '../../data/profiles'
import { PLATES } from '../../data/plates'
import euphoria from '../../assets/exposure/euphoria.webp'
import rage from '../../assets/exposure/rage.webp'
import despair from '../../assets/exposure/despair.webp'
import revulsion from '../../assets/exposure/revulsion.webp'
import panic from '../../assets/exposure/panic.webp'
import { FACE_MAX, FitCanvas, LIMIT, SAND, SPAN, above, bodyAdd, bodyRelStats, faceFn, heap, segW, segX, videoName, videos } from '../ReportSix'
import s from './mock.module.css'

/* Mock del 24 dic (David: «non ci interessa che emozione hai mostrato ma solo se hai reagito»).
   Il volto diventa una curva sola: in ogni istante l'espressione più forte, qualunque sia. */
export type Part = 'face' | 'body'
/* Fotogrammi di Exposure, provvisori: quelli dei video della cabina non sono ancora scelti. */
export const FRAMES = [euphoria, rage, despair, revulsion, panic]

const faceAny = (k: number) => (t: number) => Math.max(...FILM_ORDER.map((e) => faceFn(k, e)(t)))
/* Volto e corpo alla stessa altezza massima, così si confrontano a occhio. */
/* Il volto è una media di tre secondi: qui conta la reazione, non il passaggio da un'espressione
   all'altra. Sotto il limite la sabbia resta quasi piatta: la risposta è no. */
const faceSoft = (k: number) => {
  const f = faceAny(k)
  return (t: number) => {
    let sum = 0
    for (let d = -1.5; d <= 1.5; d += 0.5) sum += f(t + d) - Math.sin((t + d) * 2.3 + k) * 0.008
    return sum / 7
  }
}
const curve = (part: Part, k: number) => {
  const raw = part === 'face' ? (t: number) => (faceSoft(k)(t) / FACE_MAX) * 0.8 : bodyAdd(k)
  const m = stats(part, k).reacted ? 1 : 0.2
  return (t: number) => 0.04 + (raw(t) - 0.04) * m
}

export function stats(part: Part, k: number) {
  const st = part === 'face' ? above(faceAny(k)) : bodyRelStats(k)
  return { ...st, reacted: st.seconds >= 0.5 }
}
export const ALL = [0, 1, 2, 3, 4]
export const count = (part: Part) => ALL.filter((k) => stats(part, k).reacted).length

/* Il video che ha avuto più effetto, volto e corpo insieme: è l'unico di cui il QR porta la curva. */
export function strongest() {
  const effect = (k: number) => videos()[k].body.pct / 100 + Math.max(0, ...videos()[k].face.map((f) => f.a))
  return ALL.reduce((best, k) => (effect(k) > effect(best) ? k : best), 0)
}
export const anyReaction = () => count('face') + count('body') > 0

const font = (g: CanvasRenderingContext2D) => {
  const css = getComputedStyle(document.documentElement)
  g.font = `300 12px ${css.getPropertyValue('--font-sans')}`
  return (n: number) => css.getPropertyValue(`--brand-neutral-${n}`).trim()
}

/* Cinque video in fila. Bianco = hai reagito, tenue = no. `then` = la misura di tre mesi fa. */
export function FiveVideos({ part, now, then }: { part: Part; now?: number[]; then?: boolean }) {
  const reacted = (k: number) => (now ? now[k] >= 0.35 : stats(part, k).reacted)
  return (
    <div className={s.five}>
      <div className={s.plot}>
        <FitCanvas
          deps={[part, then, userProfile()]}
          draw={(g, w, h) => {
            for (const k of ALL) {
              const x = segX(k, w)
              if (then) heap(g, curve(part, k), 0, SPAN, x, 0, segW(w), h, 41 + k * 13, null, 0.28)
              const f = curve(part, k)
              const m = now?.[k] ?? 1
              heap(g, (t) => 0.04 + (f(t) - 0.04) * m, 0, SPAN, x, 0, segW(w), h, 91 + k * 13, null, reacted(k) ? 1 : 0.45, then)
            }
          }}
        />
      </div>
      <div className={s.names}>
        {ALL.map((k) => (
          <span key={k} className={reacted(k) ? '' : s.off}>
            <span className="t-label-small">{videoName(k)}</span>
            <span className="t-label-small">{reacted(k) ? 'Yes' : 'No'}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/* Un video solo: sopra la linea il volto, sotto il corpo, sullo stesso tempo. */
export function Mirror({ k, show = ['face', 'body'], ends = true, labels = true, marks = false, tail = false, up = 0.56 }: {
  k: number; show?: Part[]; ends?: boolean; labels?: boolean; marks?: boolean; tail?: boolean; up?: number
}) {
  return (
    <FitCanvas
      deps={[k, show.join(), userProfile(), marks, tail]}
      draw={(g, w, h) => {
        const mid = Math.round(h * up)
        const color = font(g)
        const X = (t: number) => (t / SPAN) * w
        for (const part of ['face', 'body'] as Part[]) {
          const on = show.includes(part)
          const fade = on ? (stats(part, k).reacted ? 1 : 0.5) : 0.28
          const fn = on ? curve(part, k) : (t: number) => 0.04 + Math.sin(t * 1.3 + k) * 0.006
          g.save()
          g.translate(0, part === 'face' ? mid - 1 : mid + 1)
          if (part === 'body') g.scale(1, -1)
          const hh = part === 'face' ? mid - 20 : h - mid - 20
          heap(g, fn, 0, SPAN, 0, -hh, w, hh, 21 + k * 7 + (part === 'face' ? 0 : 3), null, fade)
          g.restore()
        }
        g.textAlign = 'left'
        if (labels) {
          g.fillStyle = color(200)
          g.globalAlpha = show.includes('face') ? 1 : 0.5
          g.fillText('Face', 0, mid - 24)
          g.globalAlpha = show.includes('body') ? 1 : 0.5
          g.fillText('Body', 0, mid + 34)
          g.globalAlpha = 1
        }
        if (ends) {
          g.fillStyle = color(400)
          g.fillText('Video starts', 0, h - 4)
          g.textAlign = 'right'
          g.fillText('Ends', w, h - 4)
        }
        const mark = (t: number, y0: number, y1: number, text: string, below: boolean) => {
          const x = Math.round(X(t)) + 0.5
          g.strokeStyle = SAND
          g.lineWidth = 1
          g.beginPath()
          g.moveTo(x, y0)
          g.lineTo(x, y1)
          g.stroke()
          g.fillStyle = SAND
          g.textAlign = 'right'
          g.fillText(text, x - 6, below ? y1 - 2 : y0 + 10)
        }
        if (marks) {
          const f = stats('face', k)
          const b = stats('body', k)
          if (f.first !== null && show.includes('face')) mark(f.first, 4, mid, `${Math.round(f.first)} s`, false)
          if (b.first !== null && show.includes('body')) mark(b.first, mid, h - 24, `${Math.round(b.first)} s`, true)
          if (tail && b.first !== null) mark(b.first + b.seconds, mid, h - 24, `${Math.round(b.first + b.seconds)} s`, true)
        }
      }}
    />
  )
}
export { LIMIT }

export const WORD = ['none', 'one', 'two', 'three', 'four', 'all five']
const TIMES = (part: Part) => (count(part) === 5 ? 'in all five videos' : `in ${WORD[count(part)]} of the five videos`)
export const reactedLine = (part: Part) =>
  count(part) === 0 ? `Your ${part} did not react to any of the videos.` : `Your ${part} reacted ${TIMES(part)}.`

export const WHY: Record<ProfileId, [string, string]> = {
  1: ['Neither boundary gave way. That makes you Absolute.', 'Your programme trains both, so that they keep holding.'],
  2: ['Only your body gave way. That makes you Disguised.', 'Your programme starts there.'],
  3: ['Only your face gave way. That makes you Dramatic.', 'Your programme starts there.'],
  4: ['Both your boundaries gave way. That makes you Exposed.', 'Your programme trains your face first, then your body.'],
}
export const profile = () => ({ id: userProfile(), name: PROFILES[userProfile()].name, plate: PLATES[userProfile()] })
