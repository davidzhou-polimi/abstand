import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { STATUS_BAR, WebGrid } from '../components/WebGrid'
import type { GridMetrics } from '../site/components/grid'
import { readBooth, type Booth, type BoothCurve, type BoothVideo, type Curve } from '../data/booth'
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
/* Soglia relativa del corpo (prova, David 23:45 «prova»; obiezione di una collega): la pelle
   accumula, quindi ogni video parte dal livello in cui il corpo era già (START) e il limite sta
   +25% sopra quel livello, non a 0,2 fisso. Così l'agitazione rimasta dal video prima non conta. */
const START = [0.04, 0.07, 0.1, 0.3, 0.16]
const REL = LIMIT - 0.04
const relLimit = (k: number) => START[k] + REL
const bodyRel = (k: number) => (t: number) => {
  const { at, pct, hold } = VIDEOS[k].body
  const next = k < 4 ? START[k + 1] : START[k]
  const drift = Math.min(1, Math.max(0, (t - 17) / 8))
  const base = START[k] + (next - START[k]) * drift * drift * (3 - 2 * drift)
  if (t < at) return base + Math.sin(t * 1.3 + k) * 0.006
  const p = pct / 125
  const up = p * (1 - Math.exp(-(t - at) / 1.1))
  const down = t > at + hold ? Math.exp(-(t - at - hold) / 1.6) : 1
  return base + up * down
}
/* Solo quanto il video ha aggiunto: la curva meno il livello di partenza (niente linea visibile). */
const bodyAdd = (k: number) => (t: number) => {
  const { at, pct, hold } = VIDEOS[k].body
  if (t < at) return 0.04 + Math.sin(t * 1.3 + k) * 0.006
  const up = (pct / 125) * (1 - Math.exp(-(t - at) / 1.1))
  const down = t > at + hold ? Math.exp(-(t - at - hold) / 1.6) : 1
  return 0.04 + up * down + (t > at + hold + 3 ? Math.sin(t * 1.3 + k) * 0.006 : 0)
}
const bodyRelStats = (k: number) => above((t) => bodyRel(k)(t) - relLimit(k) + LIMIT, 0, 20)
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

/* Cumulo di sabbia come sullo schermo della macchina (curves.js, modo «heap»). */
function heap(g: CanvasRenderingContext2D, fn: (t: number) => number, T0: number, T1: number,
  x0: number, y0: number, w: number, h: number, seed: number, limit: number | null = LIMIT, fade = 1, opaque = false) {
  const r = rng(seed)
  const val = (x: number) => Math.max(0, Math.min(1, fn(T0 + (x / w) * (T1 - T0))))
  /* opaque: il cumulo copre quello che sta dietro (fondo pieno sotto la cresta), così due
     cumuli si leggono come strati, uno davanti all'altro, e non come una somma. */
  if (opaque) {
    g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--brand-neutral-900').trim() || '#171615'
    g.beginPath()
    g.moveTo(x0, y0 + h)
    for (let x = 0; x <= w; x += 1) g.lineTo(x0 + x, y0 + h - val(x) * h)
    g.lineTo(x0 + w, y0 + h)
    g.closePath()
    g.fill()
  }
  g.fillStyle = SAND
  for (let x = 0; x <= w; x += 0.5) {
    const H = val(x) * h
    const n = Math.round(1 + H * 0.9)
    for (let i = 0; i < n; i++) {
      const d = H * Math.pow(r(), 2.9)
      g.globalAlpha = fade * (0.35 + r() * 0.55) * (1 - (d / (H + 1)) * 0.6)
      const s = 0.55 + r() * 0.6
      g.fillRect(x0 + x + (r() - 0.5) * 0.8 - s / 2, y0 + h - H + d - s / 2, s, s)
    }
  }
  g.globalAlpha = fade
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
const VALUE_W = 60

function Row({ label, value, sub, h, children }: { label: string; value: ReactNode; sub?: string; h: number; children: ReactNode }) {
  return (
    <div className={styles.row} style={{ height: h }}>
      <span className={`${styles.rowLabel} t-label-small`} style={{ width: LABEL_W }}>{label}</span>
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
        <p className={`${styles.cap} t-overline`}>Your face, video by video</p>
        {FILM_ORDER.map((e, i) => (
          <Row key={e} label={AREA_NAME[e]} value={counts[i] === 1 ? '1 video' : `${counts[i]} videos`} h={rowH}>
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
        <p className="t-label-small"><span className={styles.mask}>Tap a video to see it closely.</span></p>
      </OnLine>
    </>
  )
}

/* ── Schermata 2 · Un video. Commento di David (21:36): grafici «fighi» ma poco leggibili,
   troppo scientifici; l'app la usano persone che vogliamo far iscrivere. Ogni riquadro apre
   con il risultato a parole, il grafico sotto lo conferma, con le etichette sopra il grafico
   (niente colonne, assi o legende). ── */
function Card({ m, from, to, label, title, sub, children }: {
  m: GridMetrics; from: number; to: number; label: string; title: string; sub?: string; children: ReactNode
}) {
  return (
    <Block m={m} from={from} to={to}>
      <div className={styles.cardHead}>
        <p className="t-overline">{label}</p>
        <p className="t-heading-h5">{title}</p>
        {sub && <p className={`${styles.cardSub} t-label-small`}>{sub}</p>}
      </div>
      <div className={styles.cardPlot}>{children}</div>
    </Block>
  )
}

const joinNames = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1].toLowerCase()}`)

function OneVideo({ m, k, setK }: { m: GridMetrics; k: number; setK: (k: number) => void }) {
  const v = VIDEOS[k]
  const f = faceStats(k)
  const b = bodyStats(k)
  const name = AREA_NAME[sampleFilms[k].film]
  const shown = f.per.filter((p) => p.seconds >= 0.5).sort((x, y) => y.seconds - x.seconds)
  const faceTitle = shown.length ? joinNames(shown.map((p) => AREA_NAME[p.e])) : 'No emotion past the limit'
  const bodyTitle = b.seconds >= 0.5 ? `Reacted for ${Math.round(b.seconds)} seconds` : 'Stayed under the limit'
  const [mu, sd] = v.others.face
  const lo = mu - 0.67 * sd
  const hi = mu + 0.67 * sd
  const fastTitle = f.first === null ? 'No reaction on your face' : f.first < lo ? 'Faster than most people' : f.first > hi ? 'Slower than most people' : 'Like most people'
  const x = (t: number, w: number) => (t / SPAN) * w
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

      <Card m={m} from={1} to={3} label="Your face" title={faceTitle}>
        {shown.map((p, i) => (
          <div key={p.e} className={styles.plotRow}>
            <span className={`${styles.tagL} t-label-small`}>{AREA_NAME[p.e]}</span>
            <span className={`${styles.tagR} t-label-small`}>{Math.round(p.seconds)} s</span>
            <Canvas
              deps={[m.width, k, shown.length]}
              draw={(g, w, hh) => heap(g, faceFn(k, p.e), 0, SPAN, 0, 4, w, hh - 5, 21 + i + k * 7)}
            />
          </div>
        ))}
      </Card>

      <Card m={m} from={3} to={5} label="Your body" title={bodyTitle} sub={`At its peak, ${v.body.pct}% above your resting level`}>
        <div className={styles.plotRow}>
          <span className={`${styles.limitTag} t-label-small`}>Limit</span>
          <Canvas
            deps={[m.width, k]}
            draw={(g, w, hh) => {
              heap(g, bodyFn(k), 0, SPAN, 0, 4, w, hh - 5, 41 + k)
              const on = above(bodyFn(k))
              if (on.first !== null && on.seconds >= 0.5) {
                const a = x(on.first, w)
                const z = x(on.first + on.seconds, w)
                let top = 0
                for (let t = 0; t <= SPAN; t += 0.1) top = Math.max(top, Math.min(1, bodyFn(k)(t)))
                const y = 4 + (hh - 5) * (1 - top) - 10
                g.strokeStyle = SAND
                g.lineWidth = 1
                g.beginPath()
                g.moveTo(a, y + 4); g.lineTo(a, y); g.lineTo(z, y); g.lineTo(z, y + 4)
                g.stroke()
              }
            }}
          />
        </div>
      </Card>

      <Card
        m={m}
        from={5}
        to={7}
        label="How fast"
        title={fastTitle}
        sub={f.first === null ? undefined : `Your face: ${f.first.toFixed(1)} s after the video began. Most people: ${usual(v.others.face)}.`}
      >
        <div className={styles.plotRow}>
          {f.first !== null && (
            <span
              className={`${styles.you} t-label-small`}
              style={{ left: `${(f.first / SPAN) * 100}%`, transform: f.first <= mu ? 'translateX(calc(-100% - 6px))' : 'translateX(6px)' }}
            >
              You
            </span>
          )}
          <span
            className={`${styles.most} t-label-small`}
            style={
              f.first !== null && f.first <= mu
                ? { left: `${((mu + 0.4 * sd) / SPAN) * 100}%`, transform: 'none' }
                : { left: `${((mu - 0.4 * sd) / SPAN) * 100}%`, transform: f.first === null ? 'translateX(-50%)' : 'translateX(-100%)' }
            }
          >
            Most people
          </span>
          <Canvas
            deps={[m.width, k]}
            draw={(g, w, hh) => {
              heap(g, gauss(v.others.face), 0, SPAN, 0, 20, w, hh - 21, 51 + k, null, 0.55)
              if (f.first !== null) vline(g, x(f.first, w), 18, hh)
            }}
          />
        </div>
        <div className={`${styles.ends} t-label-small`}>
          <span>Video starts</span>
          <span>Ends</span>
        </div>
      </Card>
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
      <AppHeader label={`Resonance report ${s === '2' ? 2 : 1}/2`} inset="j" />
      {m && (s === '2' ? <OneVideo m={m} k={k} setK={(i) => setQ({ s: '2', v: String(i + 1) }, { replace: true })} /> : <Overview m={m} />)}
      {m && last !== undefined && (
        <div className={styles.cta} style={{ bottom: `calc(100% - ${last - 8}px)`, left: m.margin + 8, right: m.margin + 8 }}>
          <Button to={s === '2' ? '/profile' : '/report/sei?s=2&v=1'} tone="inverse">{s === '2' ? 'Create my profile' : 'See each video'}</Button>
        </div>
      )}
    </div>
  )
}

/* ── Giro 8 · Referto a step (David, 21:43: «la griglia mi distrae non poco, forse mostrerei
   un grafico per step»). Una cosa per schermata, senza griglia: avanzamento in alto, una
   frase grande, una riga che la spiega, un solo grafico che la conferma, il pulsante.
   Gli step mettono a confronto i cinque video su un dato alla volta. ── */

/* Tela che segue la misura del suo contenitore. */
function FitCanvas({ draw, deps }: { draw: (g: CanvasRenderingContext2D, w: number, h: number) => void; deps: unknown[] }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState<[number, number]>([0, 0])
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ro = new ResizeObserver(() => {
      const { width, height } = c.getBoundingClientRect()
      setSize((p) => (p[0] === width && p[1] === height ? p : [width, height]))
    })
    ro.observe(c)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const c = ref.current
    const [width, height] = size
    if (!c || !width || !height) return
    const dpr = window.devicePixelRatio || 1
    c.width = Math.round(width * dpr)
    c.height = Math.round(height * dpr)
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, width, height)
    draw(g, width, height)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, ...deps])
  return <canvas ref={ref} className={styles.canvas} />
}

const videoName = (k: number) => AREA_NAME[sampleFilms[k].film]

/* I cinque video separati da uno spazio (space/12, come nella riga dei nomi sotto),
   così si legge che sono cinque video e non una curva sola (David, 21:50). */
const GAP = 12
const segW = (w: number) => (w - 4 * GAP) / 5
const segX = (k: number, w: number) => k * (segW(w) + GAP)


/* Step 1–5 · Il volto, un video alla volta (David, 21:57: «spezzerei video per video,
   è più interessante così»). Un grafico grande: la sabbia di ogni emozione comparsa sul
   volto, con il nome sulla cresta e un filo, come le etichette del piatto della macchina.
   Tutte le emozioni allo stesso livello, compresa quella del video. */

const lower = (e: Emotion) => AREA_NAME[e].toLowerCase()
const listNames = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

/* Tratti in cui una curva resta sopra il limite (in secondi). */
function spans(fn: (t: number) => number) {
  const out: [number, number][] = []
  let a: number | null = null
  for (let t = 0; t <= SPAN; t += 0.05) {
    const on = fn(t) > LIMIT
    if (on && a === null) a = t
    if (!on && a !== null) { out.push([a, t]); a = null }
  }
  if (a !== null) out.push([a, SPAN])
  return out
}

/* Coordinatore (21 dic 23:51, «troppo vuoti»): la scala del volto arriva in cima al grafico con il
   cumulo più alto di tutti e cinque i video. È la stessa in ogni step, quindi il limite resta alla
   stessa quota e i video si confrontano. */
const FACE_MAX = (() => {
  let m = LIMIT
  VIDEOS.forEach((_, k) => (Object.keys(AREA_NAME) as Emotion[]).forEach((e) => {
    for (let t = 0; t <= SPAN; t += 0.1) m = Math.max(m, Math.min(1, faceFn(k, e)(t)))
  }))
  return m
})()
const faceScaled = (k: number, e: Emotion) => (t: number) => faceFn(k, e)(t) / FACE_MAX

function drawFace(g: CanvasRenderingContext2D, w: number, h: number, k: number, shown: { e: Emotion; seconds: number }[]) {
  /* Sotto la sabbia, una parentesi per emozione: il tratto in cui è rimasta sopra il limite,
     con la durata (David, 23:17: «non si capisce che despair è durato 8 sec»). */
  const ROW = 28
  /* Spazio sempre per tre parentesi, così la base della sabbia sta alla stessa quota in ogni step. */
  const AX = 24
  const rowsH = 3 * ROW + 8 + AX
  const y0 = 8
  const hh = h - y0 - 2 - rowsH
  const base = y0 + hh
  const css = getComputedStyle(document.documentElement)
  const bg = css.getPropertyValue('--brand-neutral-900').trim() || '#171615'
  const muted = css.getPropertyValue('--brand-neutral-300').trim() || '#aaa'
  if (!shown.length) heap(g, faceScaled(k, 'joy'), 0, SPAN, 0, y0, w, hh, 21 + k * 7, LIMIT / FACE_MAX)
  /* Dietro l'emozione rimasta più a lungo, davanti le altre: strati, non somme (David, 22:05). */
  shown.forEach((p, i) => heap(g, faceScaled(k, p.e), 0, SPAN, 0, y0, w, hh, 21 + i + k * 7, null, 1, true))
  heap(g, () => 0, 0, SPAN, 0, y0, w, hh, 1, LIMIT / FACE_MAX, 0)
  const ly = base - (LIMIT / FACE_MAX) * hh
  g.font = `300 12px ${css.getPropertyValue('--font-sans')}`
  /* «Limit» sopra il tratteggio, a sinistra, su maschera. */
  g.fillStyle = bg
  g.fillRect(0, ly - 18, g.measureText('Limit').width + 4, 15)
  g.fillStyle = muted
  g.textAlign = 'left'
  g.fillText('Limit', 0, ly - 6)
  /* «Video starts / Ends» attaccati alla base, come etichette dell'asse (David, 23:30). */
  g.fillStyle = css.getPropertyValue('--brand-neutral-400').trim() || '#999'
  g.textAlign = 'left'
  g.fillText('Video starts', 0, base + 18)
  g.textAlign = 'right'
  g.fillText('Ends', w, base + 18)
  g.strokeStyle = SAND
  g.lineWidth = 1
  const X = (t: number) => (t / SPAN) * w
  /* Prima tutti i fili tratteggiati, poi parentesi ed etichette: così il filo di un'emozione
     non passa sopra il nome di un'altra (coordinatore, 21 dic 23:51). */
  shown.forEach((p, i) => {
    const yb = base + 8 + AX + i * ROW + 6
    spans(faceFn(k, p.e)).forEach(([a, b]) => {
      const xa = Math.round(X(a)) + 0.5
      const xb = Math.round(X(b)) - 0.5
      g.globalAlpha = 0.35
      g.setLineDash([2, 3])
      g.beginPath()
      g.moveTo(xa, ly); g.lineTo(xa, yb - 4)
      g.moveTo(xb, ly); g.lineTo(xb, yb - 4)
      g.stroke()
      g.setLineDash([])
      g.globalAlpha = 1
    })
  })
  shown.forEach((p, i) => {
    const yb = base + 8 + AX + i * ROW + 6
    spans(faceFn(k, p.e)).forEach(([a, b]) => {
      const xa = Math.round(X(a)) + 0.5
      const xb = Math.round(X(b)) - 0.5
      /* Parentesi come sotto i video del corpo: filo sottile, punte in su. */
      g.beginPath()
      g.moveTo(xa, yb - 4); g.lineTo(xa, yb + 0.5); g.lineTo(xb, yb + 0.5); g.lineTo(xb, yb - 4)
      g.stroke()
    })
    const sp = spans(faceFn(k, p.e))
    const [a, b] = sp.reduce((m, q) => (q[1] - q[0] > m[1] - m[0] ? q : m), sp[0] ?? [0, 0])
    /* Nome e durata accanto alla parentesi, così si legge di chi è senza contare le righe. */
    const text = `${AREA_NAME[p.e]} ${Math.round(p.seconds)} s`
    const tw = g.measureText(text).width
    const cx = Math.min(w - tw / 2, Math.max(tw / 2, (X(a) + X(b)) / 2))
    g.fillStyle = bg
    g.fillRect(cx - tw / 2 - 3, yb + 4, tw + 6, 15)
    g.fillStyle = SAND
    g.textAlign = 'center'
    g.fillText(text, cx, yb + 15)
  })
  /* David (23:39): il nome stava sia sulla cresta sia sulla parentesi, ridondante: resta solo
     sulla parentesi, con i secondi. */
}

function StepFaceVideo(k: number) {
  const own = sampleFilms[k].film
  const shown = faceStats(k).per.filter((p) => p.seconds >= 0.5).sort((x, y) => y.seconds - x.seconds)
  /* David (22:03, «proviamo»): il titolo dice solo ciò che il grafico non fa vedere subito,
     cioè se sono arrivate altre emozioni oltre a quella del video; niente riga dei secondi
     (sono già sul grafico). Una riga per emozione comparsa, sulla stessa linea del tempo:
     le sabbie non si sovrappongono più (l'incrocio faceva pensare a una somma). */
  const others = shown.filter((p) => p.e !== own).map((p) => lower(p.e))
  const hasOwn = shown.some((p) => p.e === own)
  const title = !shown.length
    ? 'Your face stayed under the limit.'
    : hasOwn && others.length
      ? `Your face also showed ${listNames(others)}.`
      : hasOwn
        ? `Your face showed only ${lower(own)}.`
        : `Your face showed ${listNames(others)}, not ${lower(own)}.`
  return {
    label: 'Your face',
    kicker: `${videoName(k)} video`,
    title,
    sub: '',
    chart: (
      <div className={styles.stepChart}>
        <div className={`${styles.stepRow} ${styles.faceRow}`}>
          <FitCanvas deps={[k]} draw={(g, w, h) => drawFace(g, w, h, k, shown)} />
        </div>
      </div>
    ),
  }
}
/* Come sullo schermo della macchina: sopra il grafico i cinque video in Mono maiuscolo
   (nome e dato in Label/Small; David 21:58: design pulito e clinico, non da strumento), sotto ogni tratto la sua
   parentesi sottile. È il livello dei dati, sopra la sabbia. */
function VideoHeads({ data, below }: { data?: (k: number) => ReactNode; below?: boolean }) {
  return (
    <div className={`${styles.videoNames} ${below ? styles.videoNamesBelow : ''}`}>
      {VIDEOS.map((_, k) => (
        <span key={k}>
          <span className="t-label-small">{videoName(k)}</span>
          {data && <span className={`${styles.videoNo} t-label-small`}>{data(k)}</span>}
        </span>
      ))}
    </div>
  )
}

function VideoBrackets() {
  return (
    <div className={styles.videoBrackets}>
      {VIDEOS.map((_, k) => (
        <span key={k} />
      ))}
    </div>
  )
}


/* Step 2 · Il corpo: la pelle lungo i cinque video, con i secondi oltre il limite. */
function StepBody() {
  const stats = VIDEOS.map((_, k) => bodyRelStats(k))
  let most = 0
  stats.forEach((st, k) => {
    if (st.seconds > stats[most].seconds) most = k
  })
  return {
    label: 'Your body',
    kicker: 'All five videos',
    title: `${videoName(most)} moved your body the most.`,
    sub: `${Math.round(stats[most].seconds)} seconds of reaction. Each video counts only what it added to how your body already was.`,
    chart: (
      <div className={styles.stepChart}>
        <div className={`${styles.stepRow} ${styles.bodyRow}`}>
          <FitCanvas
            deps={[]}
            draw={(g, w, h) => {
              const y0 = 40
              const hh = h - y0 - 2
              const css = getComputedStyle(document.documentElement)
              g.font = `300 12px ${css.getPropertyValue('--font-sans')}`
              for (let k = 0; k < 5; k++) {
                const x0 = segX(k, w)
                heap(g, bodyAdd(k), 0, SPAN, x0, y0, segW(w), hh, 41 + k * 13, null)
              }
              g.textAlign = 'center'
              g.fillStyle = SAND
              stats.forEach((st, k) => {
                if (st.first === null || st.seconds < 0.5) return
                let peak = 0
                for (let t = 0; t <= SPAN; t += 0.1) peak = Math.max(peak, Math.min(1, bodyAdd(k)(t)))
                const y = y0 + hh * (1 - peak) - 10
                const a = segX(k, w) + (st.first / SPAN) * segW(w)
                const z = segX(k, w) + ((st.first + st.seconds) / SPAN) * segW(w)
                g.strokeStyle = SAND
                g.lineWidth = 1
                g.beginPath()
                g.moveTo(a, y + 4); g.lineTo(a, y); g.lineTo(z, y); g.lineTo(z, y + 4)
                g.stroke()
                g.fillText(`${Math.round(st.seconds)} s`, (a + z) / 2, y - 6)
              })
            }}
          />
        </div>
        <VideoBrackets />
        <VideoHeads below data={(k) => `+${VIDEOS[k].body.pct}%`} />
      </div>
    ),
  }
}

/* Step 3 · Quanto in fretta: una riga per video, la sabbia è quando hanno reagito le
   persone misurate prima, la linea sei tu. Tempi dall'inizio del video, uguale per tutti. */
function StepFast() {
  const rows = VIDEOS.map((v, k) => {
    const you = faceStats(k).first
    const [mu, sd] = v.others.face
    return { k, you, mu, sd, faster: you !== null && you < mu - 0.67 * sd }
  })
  const faster = rows.filter((r) => r.faster).length
  return {
    label: 'How fast',
    kicker: 'All five videos',
    title: `Your face was quicker than most people in ${faster} videos.`,
    sub: 'The line is you, the sand is everyone else. The number is how much earlier (−) or later (+) your face reacted than most people.',
    chart: (
      <div className={styles.stepChart}>
        {rows.map((r) => (
          <div key={r.k} className={`${styles.stepRow} ${r.faster ? styles.fastOn : styles.fastOff}`}>
            <span className={`${styles.tagL} t-label-small`}>{videoName(r.k)} video</span>
            <span className={`${styles.tagR} t-label-small`}>{r.you === null ? '–' : `${r.you - r.mu < 0 ? '−' : '+'}${Math.abs(r.you - r.mu).toFixed(1)} s`}</span>
            <FitCanvas
              deps={[]}
              draw={(g, w, h) => {
                heap(g, gauss([r.mu, r.sd]), 0, SPAN, 0, 18, w, h - 20, 51 + r.k, null, r.faster ? 0.55 : 0.3)
                if (r.you !== null) {
                  /* I video in cui sei stato più veloce: linea spessa e piena; gli altri: sottile e tenue. */
                  const x = (r.you / SPAN) * w
                  g.fillStyle = SAND
                  g.globalAlpha = r.faster ? 1 : 0.5
                  const lw = r.faster ? 3 : 1
                  g.fillRect(Math.round(x - lw / 2), 18, lw, h - 18)
                  g.globalAlpha = 1
                }
              }}
            />
          </div>
        ))}
        <div className={`${styles.ends} t-label-small`}>
          <span>Video starts</span>
          <span>Ends</span>
        </div>
      </div>
    ),
  }
}

/* ── Il referto della persona, dal QR della cabina (David, 22 dic: «deve funzionare con i dati che
   verranno passati dal QR»). Stessa composizione dell'esempio, ma solo con ciò che la cabina manda:
   per ogni video il momento più forte del volto e della pelle, e la curva al secondo di un video
   solo. Il cumulo è un mucchio di sabbia: più la reazione è forte, più è alto e largo. Non sta su un
   asse del tempo, quindi sotto non ci sono né «Video starts / Ends» né secondi. ── */
type Step = { label: string; kicker?: string; title: string; sub: string; chart: ReactNode }
const secs = (s: number) => Math.max(1, Math.round(s))
const plural = (n: number) => `${n} ${n === 1 ? 'second' : 'seconds'}`

/* Un mucchio alto `top` (0–1) al centro di un tratto largo 1, con i fianchi morbidi. */
const pile = (top: number, width: number, seed: number): Curve => (x) => {
  const base = 0.04 / TOP + Math.sin(x * 40 + seed) * 0.006 + Math.sin(x * 23 + seed * 2) * 0.005
  const rise = Math.max(0, top - 0.04 / TOP)
  const half = width * (0.12 + 0.3 * rise)
  const d = Math.min(1, Math.abs(x - 0.5) / Math.max(0.01, half))
  return base + rise * (0.5 + 0.5 * Math.cos(Math.PI * d)) ** 1.15
}
/* Cima del grafico: di poco sopra la reazione più forte che la cabina sa misurare, uguale per tutti. */
const TOP = LIMIT * 1.62

const chartInk = () => {
  const css = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
  return { bg: v('--brand-neutral-900', '#171615'), muted: v('--brand-neutral-300', '#aaa'), axis: v('--brand-neutral-400', '#999'), font: `300 12px ${css.getPropertyValue('--font-sans')}` }
}

/* Stesse quote di drawFace: base della sabbia, limite ed etichette non si muovono fra gli step. */
function drawReaction(g: CanvasRenderingContext2D, w: number, h: number, seed: number, fn: Curve | null, span: number,
  bracket: { from: number; to: number; text: string } | null, axis: [string, string?]) {
  const y0 = 8
  const hh = h - y0 - 2 - (3 * 28 + 8 + 24)
  const base = y0 + hh
  const ly = base - (LIMIT / TOP) * hh
  const ink = chartInk()
  if (fn) heap(g, fn, 0, span, 0, y0, w, hh, seed, null)
  heap(g, () => 0, 0, 1, 0, y0, w, hh, 1, LIMIT / TOP, 0)
  g.globalAlpha = 1
  g.font = ink.font
  g.textAlign = 'left'
  g.fillStyle = ink.bg
  g.fillRect(0, ly - 18, g.measureText('Limit').width + 4, 15)
  g.fillStyle = ink.muted
  g.fillText('Limit', 0, ly - 6)
  g.fillStyle = ink.axis
  g.fillText(axis[0], 0, base + 18)
  if (axis[1]) {
    g.textAlign = 'right'
    g.fillText(axis[1], w, base + 18)
  }
  if (!bracket) return
  const yb = base + 38
  const xa = Math.round(bracket.from * w) + 0.5
  const xb = Math.round(bracket.to * w) - 0.5
  g.strokeStyle = SAND
  g.lineWidth = 1
  g.beginPath()
  g.moveTo(xa, yb - 4); g.lineTo(xa, yb + 0.5); g.lineTo(xb, yb + 0.5); g.lineTo(xb, yb - 4)
  g.stroke()
  const tw = g.measureText(bracket.text).width
  g.fillStyle = SAND
  g.textAlign = 'center'
  g.fillText(bracket.text, Math.min(w - tw / 2, Math.max(tw / 2, ((bracket.from + bracket.to) / 2) * w)), yb + 15)
}

const faceChart = (key: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => (
  <div className={styles.stepChart}>
    <div className={`${styles.stepRow} ${styles.faceRow}`}>
      <FitCanvas deps={[key]} draw={draw} />
    </div>
  </div>
)

function BoothFace(v: BoothVideo, k: number): Step {
  const name = v.emotion && lower(v.emotion)
  const title =
    v.face === null
      ? 'Your face was not visible in this video.'
      : v.faceOver
        ? name ? `Your face showed ${name}.` : 'Your face passed the limit.'
        : name ? `Your face showed some ${name}, under the limit.` : 'Your face stayed under the limit.'
  const top = v.face === null ? 0 : v.face / TOP
  const fn = v.face === null ? null : pile(top, 1, k * 1.7)
  const half = 0.12 + 0.3 * Math.max(0, top - 0.04 / TOP)
  return {
    label: 'Your face',
    kicker: `${AREA_NAME[v.film]} video`,
    title,
    sub: '',
    chart: faceChart(k, (g, w, h) =>
      drawReaction(g, w, h, 21 + k * 7, fn, 1, v.emotion ? { from: 0.5 - half * 0.8, to: 0.5 + half * 0.8, text: AREA_NAME[v.emotion] } : null, ['Your strongest moment'])),
  }
}

const ADDED = 'Each video counts only what it added to how your body already was.'
function BoothBody(videos: BoothVideo[]): Step {
  const top = videos.reduce((a, b) => ((b.pct ?? -1) > (a.pct ?? -1) ? b : a))
  const rise = Math.round(top.pct ?? 0)
  const [title, sub] =
    top.pct === null
      ? ['Your body was not recorded.', 'The booth had no contact with your hands during the videos.']
      : top.bodyOver
        ? [`${AREA_NAME[top.film]} moved your body the most.`, `It rose ${rise}% above rest. ${ADDED}`]
        : rise >= 5
          ? [`${AREA_NAME[top.film]} moved your body the most.`, `It rose ${rise}% above rest and stayed under the limit. ${ADDED}`]
          : ['Your body stayed under the limit.', rise >= 1 ? `The highest rise was ${rise}%, in the ${AREA_NAME[top.film]} video. ${ADDED}` : 'In all five videos it stayed at its resting level.']
  /* Il più alto arriva dove arriva il picco dell'esempio; chi si è mosso appena resta basso. */
  const max = Math.max(0.4, ...videos.map((v) => v.body ?? 0)) / 0.81
  return {
    label: 'Your body',
    kicker: 'All five videos',
    title,
    sub,
    chart: (
      <div className={styles.stepChart}>
        <div className={`${styles.stepRow} ${styles.bodyRow}`}>
          <FitCanvas
            deps={[]}
            draw={(g, w, h) => videos.forEach((v, k) => v.body !== null && heap(g, (x) => {
              const d = Math.min(1, Math.abs(x - 0.5) / 0.36)
              return 0.05 + Math.sin(x * 14 + k) * 0.006 + (Math.max(0, v.body! - 0.04) / max) * (0.5 + 0.5 * Math.cos(Math.PI * d)) ** 0.8
            }, 0, 1, segX(k, w), 40, segW(w), h - 42, 41 + k * 13, null))}
          />
        </div>
        <VideoBrackets />
        <VideoHeads below data={(k) => { const p = videos[k].pct; return p === null ? '–' : `${Math.round(p) > 0 ? '+' : ''}${Math.round(p)}%` }} />
      </div>
    ),
  }
}

/* L'unico video con la curva al secondo: quello che ha avuto più effetto. */
function BoothStrongest(c: BoothCurve): Step {
  const first = c.first === null ? null : secs(c.first)
  const name = c.part === 'body' ? 'Your body' : c.emotion ? AREA_NAME[c.emotion] : 'Your face'
  return {
    label: 'How fast',
    kicker: `${AREA_NAME[c.film]} video, second by second`,
    title: first === null ? `Your ${c.part} stayed under the limit.` : `Your ${c.part} passed the limit after ${plural(first)}.`,
    sub: first === null ? 'Of the five videos, this is the one that came closest to it.' : 'Of the five videos, this is the one that reached you the most.',
    chart: faceChart(7, (g, w, h) => {
      let top = TOP
      for (let t = 0; t <= c.span; t += 0.1) top = Math.max(top, c.fn(t))
      const from = c.first ?? 0
      drawReaction(g, w, h, 63, (t) => Math.min(c.fn(t), top) * (1 / TOP) * (c.fn(t) > LIMIT ? (LIMIT + ((c.fn(t) - LIMIT) * (TOP - LIMIT)) / (top - LIMIT)) / c.fn(t) : 1), c.span,
        c.first === null ? null : { from: from / c.span, to: Math.min(1, lastOver(c) / c.span), text: `${name} ${secs(c.seconds)} s` }, ['Video starts', 'Ends'])
    }),
  }
}
const lastOver = (c: BoothCurve) => {
  let last = c.span
  while (last > 0 && c.fn(last) <= LIMIT) last -= 0.05
  return last
}
const boothSteps = (b: Booth): (() => Step)[] => [
  ...b.videos.map((v, k) => () => BoothFace(v, k)),
  () => BoothBody(b.videos),
  ...(b.curve ? [() => BoothStrongest(b.curve!)] : []),
]

/** Mai una parola da sola sull'ultima riga: lega le ultime due parole. */
const keep = (t: string) => t.replace(/ (\S+)$/, '\u00a0$1')
/** Come keep, ma per ogni frase del testo. */
const keepAll = (t: string) => keep(t.replace(/ (\S+\.)(?=\s)/g, '\u00a0$1'))

export function ReportSteps() {
  const [q, setQ] = useSearchParams()
  /* Con il QR i dati della persona, senza QR l'esempio. */
  const [own] = useState(() => {
    const booth = readBooth()
    return booth && boothSteps(booth)
  })
  const N = own?.length ?? 7
  const n = Math.min(N, Math.max(1, Number(q.get('n') ?? '1')))
  const step: Step =
    own ? own[n - 1]() : n <= 5 ? StepFaceVideo(n - 1) : n === 6 ? StepBody() : StepFast()
  return (
    <div className={`${styles.page} ${styles.steps}`} data-tone="dark">
      {/* David (21 dic 23:33): per ora il referto resta senza griglia (se ne riparla dopo Natale). */}
      <AppHeader label="Resonance report" inset="j" />
      <nav className={styles.progress} aria-label="Steps">
        {Array.from({ length: N }, (_, j) => j + 1).map((i) => (
          <button key={i} type="button" aria-label={`Step ${i}`} onClick={() => setQ({ n: String(i) }, { replace: true })} className={i <= n ? styles.segOn : ''} />
        ))}
      </nav>
      {/* David (21:47): leggeva prima il grafico e poi doveva risalire al testo. Ora l'ordine
         segue l'occhio: di cosa si parla, il grafico, poi la frase che lo dice e la spiegazione. */}
      {/* David (22:00): l'etichetta piccola in Overline «non la leggerei mai». Ora è un titolo
         vero (Heading/H6): dice di cosa parla lo step prima del grafico; il numero è già nella barra. */}
      {/* David (23:36): niente contatore, basta la barra a segmenti come nelle storie. */}
      {/* David (23:30): il nome del video vicino a «Video starts» si confondeva. Il nome sta in
         testa al grafico, «Video starts / Ends» resta sotto l'asse, il testo parte dal titolo. */}
      {step.kicker && <p className={`${styles.chartName} t-label-default`}>{keep(step.kicker)}</p>}
      {step.chart}
      {/* David (22:04): tutti i testi in basso; in alto solo il nome dello step. Sopra la frase
         del volto, il video («Video 1 · Euphoria»). */}
      <div className={`${styles.stepHead} ${n <= 5 ? styles.stepHeadShort : ''}`}>
        {/* Occhiello sempre presente e blocco di altezza fissa: il titolo parte sempre dalla
           stessa quota (David, 23:34: «i testi salgono e scendono»). */}
        <p className="t-heading-h4 outline">{keep(step.title)}</p>
        {step.sub && <p className={`${styles.cardSub} t-body-small outline`}>{keepAll(step.sub)}</p>}
      </div>
      <div className={styles.stepCta}>
        {n < N ? (
          <Button onClick={() => setQ({ n: String(n + 1) })} tone="inverse">Next</Button>
        ) : (
          <Button to="/profile" tone="inverse">Create my profile</Button>
        )}
      </div>
    </div>
  )
}
