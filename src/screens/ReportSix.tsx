import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { STATUS_BAR, WebGrid } from '../components/WebGrid'
import type { GridMetrics } from '../site/components/grid'
import { AREA_NAME, FILM_ORDER, sampleFilms, type Emotion } from '../data/report'
import styles from './ReportSix.module.css'

/* Referto, giro 6 (17 dic 2026). Commenti di David all'anteprima del giro 5: griglia
   sbagliata (ora quella delle versioni J/K/L: margine space/12, 4 colonne), il testo
   si spostava toccando 01–05, il referto dava solo due dati, la latenza presupponeva di
   sapere quando l'emozione compare nel video. Si dice «video», non «film».
   Approvati (21:26) tre dati per ogni video: con cosa ha risposto il volto, quanto e per
   quanto il corpo, quanto in fretta rispetto agli altri (tempo dall'inizio del video,
   uguale per tutti). Tutti i numeri nascono dalle curve inventate qui sotto. */

const SAND = '#FDFDFD' // brand/neutral/50, come la sabbia dello schermo della macchina
const LIMIT = 0.2
const VIDEO = 20
const PAUSE = 5
const SPAN = VIDEO + PAUSE
const pad = (n: number) => String(n).padStart(2, '0')

function rng(seed: number) {
  let s = seed % 2147483647
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/* ── Dati inventati: per ogni video quando e quanto compare ogni emozione sul volto,
   quando reagisce la pelle, e come si distribuiscono i tempi delle persone già misurate. ── */
type Face = { emotion: Emotion; at: number; seconds: number; a: number }
type Video = { face: Face[]; body: { at: number; pct: number; hold: number }; others: { face: [number, number]; body: [number, number] } }
const VIDEOS: Video[] = [
  { face: [{ emotion: 'joy', at: 9, seconds: 4, a: 0.55 }], body: { at: 11, pct: 18, hold: 4 }, others: { face: [8.5, 2.2], body: [11, 3] } },
  {
    face: [{ emotion: 'disgust', at: 5.5, seconds: 4, a: 0.6 }, { emotion: 'anger', at: 7, seconds: 3, a: 0.5 }],
    body: { at: 7.5, pct: 41, hold: 6 },
    others: { face: [6, 2], body: [9, 3] },
  },
  {
    face: [{ emotion: 'sadness', at: 3.5, seconds: 7, a: 0.8 }, { emotion: 'anger', at: 9, seconds: 5, a: 0.55 }],
    body: { at: 5.5, pct: 96, hold: 11 },
    others: { face: [8, 2], body: [10.5, 3] },
  },
  {
    face: [{ emotion: 'disgust', at: 6.5, seconds: 6, a: 0.65 }, { emotion: 'joy', at: 14, seconds: 2, a: 0.4 }],
    body: { at: 10.5, pct: 27, hold: 3 },
    others: { face: [7, 2], body: [11.5, 3] },
  },
  {
    face: [{ emotion: 'fear', at: 4, seconds: 8, a: 0.75 }, { emotion: 'sadness', at: 11, seconds: 4, a: 0.5 }, { emotion: 'anger', at: 16, seconds: 1.2, a: 0.4 }],
    body: { at: 5, pct: 63, hold: 8 },
    others: { face: [6, 2], body: [8.5, 2.5] },
  },
]

const sig = (x: number) => 1 / (1 + Math.exp(-x))
const faceFn = (k: number, e: Emotion) => (t: number) =>
  0.04 +
  VIDEOS[k].face
    .filter((f) => f.emotion === e)
    .reduce((s, f) => s + f.a * sig((t - f.at) / 0.35) * sig((f.at + f.seconds - t) / 0.5), 0) +
  Math.sin(t * 2.3 + k) * 0.008
/* Pelle in «% sopra il riposo» scalata così che il limite (+25%) cada a 0,2, come il tratteggio della macchina. */
const bodyFn = (k: number) => (t: number) => {
  const { at, pct, hold } = VIDEOS[k].body
  const p = pct / 125
  if (t < at) return 0.04 + Math.sin(t * 1.3 + k) * 0.006
  const up = p * (1 - Math.exp(-(t - at) / 1.1))
  const down = t > at + hold ? Math.exp(-(t - at - hold) / 1.6) : 1
  return 0.04 + up * down
}
const gauss = ([m, sd]: [number, number]) => (t: number) => 0.85 * Math.exp(-((t - m) ** 2) / (2 * sd * sd))

function above(fn: (t: number) => number, t0 = 0, t1 = SPAN) {
  let s = 0
  let first: number | null = null
  for (let t = t0; t <= t1; t += 0.05) {
    if (fn(t) > LIMIT) {
      s += 0.05
      if (first === null) first = t
    }
  }
  return { seconds: s, first }
}
const faceStats = (k: number) => {
  const per = FILM_ORDER.map((e) => ({ e, ...above(faceFn(k, e)) }))
  const firsts = per.map((p) => p.first).filter((x): x is number => x !== null)
  return { per, first: firsts.length ? Math.min(...firsts) : null }
}
const bodyStats = (k: number) => above(bodyFn(k))
const usual = ([m, sd]: [number, number]) => `${Math.round(m - 0.67 * sd)}–${Math.round(m + 0.67 * sd)} s`
const secs = (s: number) => (s < 0.5 ? '–' : `${Math.round(s)} s`)

/* Cumulo di sabbia come sullo schermo della macchina (curves.js, modo «heap»). */
function heap(g: CanvasRenderingContext2D, fn: (t: number) => number, T0: number, T1: number,
  x0: number, y0: number, w: number, h: number, seed: number, limit: number | null = LIMIT) {
  const r = rng(seed)
  g.fillStyle = SAND
  const val = (x: number) => Math.max(0, Math.min(1, fn(T0 + (x / w) * (T1 - T0))))
  for (let x = 0; x <= w; x += 0.5) {
    const H = val(x) * h
    const n = Math.round(1 + H * 0.9)
    for (let i = 0; i < n; i++) {
      const d = H * Math.pow(r(), 2.9)
      g.globalAlpha = (0.35 + r() * 0.55) * (1 - (d / (H + 1)) * 0.6)
      const s = 0.55 + r() * 0.6
      g.fillRect(x0 + x + (r() - 0.5) * 0.8 - s / 2, y0 + h - H + d - s / 2, s, s)
    }
  }
  g.globalAlpha = 1
  g.strokeStyle = SAND
  g.lineWidth = 1.2
  g.beginPath()
  for (let x = 0; x <= w; x += 1) {
    const y = y0 + h - val(x) * h
    if (x === 0) g.moveTo(x0 + x, y)
    else g.lineTo(x0 + x, y)
  }
  g.stroke()
  if (limit !== null) {
    g.globalAlpha = 0.7
    g.lineWidth = 1
    g.setLineDash([3, 3])
    g.beginPath()
    g.moveTo(x0, y0 + h - limit * h)
    g.lineTo(x0 + w, y0 + h - limit * h)
    g.stroke()
    g.setLineDash([])
    g.globalAlpha = 1
  }
}

function vline(g: CanvasRenderingContext2D, x: number, y0: number, y1: number, alpha = 1, dash = false) {
  g.globalAlpha = alpha
  g.strokeStyle = SAND
  g.lineWidth = 1
  if (dash) g.setLineDash([2, 2])
  g.beginPath()
  g.moveTo(Math.round(x) + 0.5, y0)
  g.lineTo(Math.round(x) + 0.5, y1)
  g.stroke()
  g.setLineDash([])
  g.globalAlpha = 1
}

/* Tela che si ridisegna quando cambia la misura o i dati. */
function Canvas({ draw, deps }: { draw: (g: CanvasRenderingContext2D, w: number, h: number) => void; deps: unknown[] }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    const { width, height } = c.getBoundingClientRect()
    c.width = Math.round(width * dpr)
    c.height = Math.round(height * dpr)
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, width, height)
    draw(g, width, height)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return <canvas ref={ref} className={styles.canvas} />
}

/* ── Impaginazione sulla griglia: linee orizzontali visibili (in px della pagina). ── */
function lines(m: GridMetrics) {
  const ys: number[] = []
  for (let i = 0; i <= m.rows; i++) {
    const y = m.margin + i * m.moduleH - STATUS_BAR
    if (y > 1) ys.push(y)
  }
  return ys
}

/* Un riquadro da linea a linea, su fondo pieno: la griglia resta visibile intorno
   (2 px di distacco = mezzo pallino). */
function Block({ m, from, to, children }: { m: GridMetrics; from: number; to: number; children: ReactNode }) {
  const L = lines(m)
  if (L[to] === undefined) return null
  return (
    <div className={styles.block} style={{ top: L[from] + 2, height: L[to] - L[from] - 4, left: m.margin + 2, width: m.width - 2 * m.margin - 4 }}>
      {children}
    </div>
  )
}

/* Testo con maschera space/8 appoggiato a una linea (in alto o in basso del modulo). */
function OnLine({ m, line, edge, children }: { m: GridMetrics; line: number; edge: 'top' | 'bottom'; children: ReactNode }) {
  const L = lines(m)
  if (L[line] === undefined) return null
  const style = edge === 'top' ? { top: L[line] + 8 } : { bottom: `calc(100% - ${L[line] - 8}px)` }
  return (
    <div className={styles.onLine} style={style}>
      {children}
    </div>
  )
}

/* Colonne interne ai riquadri, uguali in tutti: etichetta a sinistra, valore a destra,
   così la linea del tempo cade nello stesso punto in ogni grafico. */
const LABEL_W = 72
const VALUE_W = 52

function Row({ label, value, sub, h, children }: { label: string; value: ReactNode; sub?: string; h: number; children: ReactNode }) {
  return (
    <div className={styles.row} style={{ height: h }}>
      <span className={`${styles.rowLabel} t-micro`} style={{ width: LABEL_W }}>{label}</span>
      <div className={styles.rowPlot}>{children}</div>
      <span className={styles.rowValue} style={{ width: VALUE_W }}>
        <span className="t-label-small">{value}</span>
        {sub && <span className={`${styles.sub} t-micro`}>{sub}</span>}
      </span>
    </div>
  )
}

/* ── Schermata 1 · Il volto lungo i cinque video ── */
function Overview({ m }: { m: GridMetrics }) {
  const L = lines(m)
  const counts = FILM_ORDER.map((e) => VIDEOS.filter((_, k) => above(faceFn(k, e)).seconds >= 0.5).length)
  const total = FILM_ORDER.map((e) => VIDEOS.reduce((s, _, k) => s + above(faceFn(k, e)).seconds, 0))
  let top = 0
  FILM_ORDER.forEach((_, i) => {
    if (counts[i] > counts[top] || (counts[i] === counts[top] && total[i] > total[top])) top = i
  })
  const T = 5 * SPAN
  const sessionFn = (e: Emotion) => (t: number) => {
    const k = Math.min(4, Math.floor(t / SPAN))
    const local = t - k * SPAN
    return local > VIDEO + 1 ? 0.04 : faceFn(k, e)(local)
  }
  const blockH = L[6] !== undefined ? L[6] - L[1] - 4 : 0
  const rowH = Math.floor((blockH - 20 - 8 - 28) / 5)
  return (
    <>
      <OnLine m={m} line={1} edge="bottom">
        <p className="t-heading-h4"><span className={styles.mask}>{AREA_NAME[FILM_ORDER[top]]} appeared in {counts[top]} of the 5 videos.</span></p>
      </OnLine>
      <Block m={m} from={1} to={6}>
        <p className={`${styles.cap} t-micro`}>Expressive boundary · face</p>
        {FILM_ORDER.map((e, i) => (
          <Row key={e} label={AREA_NAME[e].toUpperCase()} value={`${counts[i]}/5`} h={rowH}>
            <Canvas deps={[m.width, rowH]} draw={(g, w, h) => heap(g, sessionFn(e), 0, T, 0, 4, w, h - 6, 11 + i)} />
          </Row>
        ))}
        <div className={styles.row} style={{ height: 28 }}>
          <span style={{ width: LABEL_W }} />
          <div className={styles.rowPlot}>
            {VIDEOS.map((_, k) => (
              <Link
                key={k}
                to={`/report/sei?s=2&v=${k + 1}`}
                className={`${styles.bracket} t-micro`}
                style={{ left: `${((k * SPAN) / T) * 100}%`, width: `${(VIDEO / T) * 100}%` }}
              >
                {pad(k + 1)}
              </Link>
            ))}
          </div>
          <span style={{ width: VALUE_W }} />
        </div>
      </Block>
      <OnLine m={m} line={6} edge="top">
        <p className="t-micro"><span className={styles.mask}>Tap a video to see it closely · - - - Limit</span></p>
      </OnLine>
    </>
  )
}

/* ── Schermata 2 · Un video: con cosa, quanto, quanto in fretta ── */
function OneVideo({ m, k, setK }: { m: GridMetrics; k: number; setK: (k: number) => void }) {
  const L = lines(m)
  const v = VIDEOS[k]
  const f = faceStats(k)
  const b = bodyStats(k)
  const name = AREA_NAME[sampleFilms[k].film]
  const h = (a: number, z: number) => (L[z] !== undefined ? L[z] - L[a] - 4 : 0)
  const faceRow = Math.floor((h(1, 3) - 20 - 8) / 5)
  const bodyRow = h(3, 4) - 20 - 8
  const fastRow = Math.floor((h(4, 6) - 20 - 8 - 16) / 2)
  const videoEnd = (w: number) => (VIDEO / SPAN) * w
  return (
    <>
      <OnLine m={m} line={0} edge="top">
        <div className={styles.tabs}>
          {VIDEOS.map((_, i) => (
            <button key={i} type="button" onClick={() => setK(i)} className={`${styles.tab} ${styles.mask} t-label-small ${i === k ? styles.tabOn : ''}`}>
              {pad(i + 1)}
            </button>
          ))}
        </div>
      </OnLine>
      <OnLine m={m} line={1} edge="bottom">
        <p className="t-heading-h4"><span className={styles.mask}>{name}</span></p>
      </OnLine>

      <Block m={m} from={1} to={3}>
        <p className={`${styles.cap} t-micro`}>With what · Expressive boundary, face</p>
        {FILM_ORDER.map((e, i) => (
          <Row key={e} label={AREA_NAME[e].toUpperCase()} value={secs(f.per[i].seconds)} h={faceRow}>
            <Canvas
              deps={[m.width, faceRow, k]}
              draw={(g, w, hh) => {
                vline(g, videoEnd(w), 0, hh, 0.35)
                heap(g, faceFn(k, e), 0, SPAN, 0, 3, w, hh - 4, 21 + i + k * 7)
              }}
            />
          </Row>
        ))}
      </Block>

      <Block m={m} from={3} to={4}>
        <p className={`${styles.cap} t-micro`}>How much, how long · Physiological boundary, skin</p>
        <Row label="SKIN" value={`+${v.body.pct}%`} sub={b.seconds >= 0.5 ? `${Math.round(b.seconds)} s over` : 'Under limit'} h={bodyRow}>
          <Canvas
            deps={[m.width, bodyRow, k]}
            draw={(g, w, hh) => {
              vline(g, videoEnd(w), 0, hh, 0.35)
              heap(g, bodyFn(k), 0, SPAN, 0, 3, w, hh - 4, 41 + k)
            }}
          />
        </Row>
      </Block>

      <Block m={m} from={4} to={6}>
        <p className={`${styles.cap} t-micro`}>How fast · You and the people assessed before you</p>
        {([
          ['FACE', f.first, v.others.face, 51],
          ['SKIN', b.first, v.others.body, 61],
        ] as const).map(([label, you, others, seed]) => (
          <Row key={label} label={label} value={you === null ? '–' : `${you.toFixed(1)} s`} sub={`Most ${usual(others)}`} h={fastRow}>
            <Canvas
              deps={[m.width, fastRow, k]}
              draw={(g, w, hh) => {
                vline(g, videoEnd(w), 0, hh, 0.35)
                heap(g, gauss(others), 0, SPAN, 0, 3, w, hh - 4, seed + k, null)
                if (you !== null) vline(g, (you / SPAN) * w, 0, hh)
              }}
            />
          </Row>
        ))}
        <div className={styles.row} style={{ height: 16 }}>
          <span style={{ width: LABEL_W }} />
          <div className={`${styles.rowPlot} ${styles.axis} t-micro`}>
            {[0, 5, 10, 15, 20].map((t) => (
              <span key={t} style={{ left: `${(t / SPAN) * 100}%` }}>{t === 0 ? '0 s' : t}</span>
            ))}
            <span className={styles.pause} style={{ left: `${(VIDEO / SPAN) * 100}%`, width: `${(PAUSE / SPAN) * 100}%` }}>Pause</span>
          </div>
          <span style={{ width: VALUE_W }} />
        </div>
      </Block>

      <OnLine m={m} line={6} edge="top">
        <p className="t-micro"><span className={styles.mask}>Seconds from the start of the video, the same for everyone.</span></p>
      </OnLine>
    </>
  )
}

export function ReportSix() {
  const [q, setQ] = useSearchParams()
  const s = q.get('s') ?? '1'
  const k = Math.min(4, Math.max(0, Number(q.get('v') ?? '3') - 1))
  const [m, setM] = useState<GridMetrics | null>(null)
  const L = m ? lines(m) : []
  const last = L[L.length - 1]
  return (
    <div className={styles.page} data-tone="dark">
      <WebGrid margin="--space-12" cols={4} onMetrics={setM} />
      <AppHeader label={`Resonance report · ${s === '2' ? 2 : 1}/2`} inset="j" />
      {m && (s === '2' ? <OneVideo m={m} k={k} setK={(i) => setQ({ s: '2', v: String(i + 1) }, { replace: true })} /> : <Overview m={m} />)}
      {m && last !== undefined && (
        <div className={styles.cta} style={{ bottom: `calc(100% - ${last - 8}px)`, left: m.margin + 8, right: m.margin + 8 }}>
          <Button to={s === '2' ? '/profile' : '/report/sei?s=2&v=1'} tone="inverse">{s === '2' ? 'Create my profile' : 'See each video'}</Button>
        </div>
      )}
    </div>
  )
}
