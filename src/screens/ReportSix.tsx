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

/* Cumulo di sabbia come sullo schermo della macchina (curves.js, modo «heap»). */
function heap(g: CanvasRenderingContext2D, fn: (t: number) => number, T0: number, T1: number,
  x0: number, y0: number, w: number, h: number, seed: number, limit: number | null = LIMIT, fade = 1) {
  const r = rng(seed)
  g.fillStyle = SAND
  const val = (x: number) => Math.max(0, Math.min(1, fn(T0 + (x / w) * (T1 - T0))))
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
function segments(g: CanvasRenderingContext2D, w: number, y0: number, h: number, fn: (k: number) => (t: number) => number, seed: number, limit: number | null = LIMIT) {
  for (let k = 0; k < 5; k++) heap(g, fn(k), 0, SPAN, segX(k, w), y0, segW(w), h, seed + k * 13, limit)
}


/* Step 1 · Il volto (giro 11). David (21:52): la versione a righe di emozioni era
   «terribile», difficilissima da leggere. Ora una riga per video, come gli step 2 e 3:
   in ogni riga la sabbia di ogni emozione comparsa sul volto, con il nome sulla cresta
   (come le etichette con il filo sul piatto della macchina). Tutte allo stesso livello. */
function StepFace() {
  const rows = VIDEOS.map((_, k) => ({ k, shown: faceStats(k).per.filter((p) => p.seconds >= 0.5) }))
  const many = rows.filter((r) => r.shown.length > 1).length
  return {
    label: 'Your face',
    title: `In ${many} of the 5 videos, your face showed more than one emotion.`,
    sub: 'Each peak is an emotion on your face, with its name and how long it lasted.',
    chart: (
      <div className={styles.stepChart}>
        {rows.map((r) => (
          <div key={r.k} className={styles.stepRow}>
            <span className={`${styles.tagL} t-body-micro`}>{pad(r.k + 1)} {videoName(r.k).toUpperCase()} VIDEO</span>
            <FitCanvas
              deps={[]}
              draw={(g, w, h) => {
                const y0 = 30
                const hh = h - y0 - 2
                r.shown.forEach((p, i) => heap(g, faceFn(r.k, p.e), 0, SPAN, 0, y0, w, hh, 21 + i + r.k * 7, i === 0 ? LIMIT : null))
                const mono = getComputedStyle(document.documentElement).getPropertyValue('--font-mono')
                g.font = `300 10px ${mono}`
                g.fillStyle = SAND
                g.strokeStyle = SAND
                g.lineWidth = 1
                r.shown
                  .map((p) => {
                    let tp = 0
                    let pv = 0
                    for (let t = 0; t <= SPAN; t += 0.1) {
                      const v = Math.min(1, faceFn(r.k, p.e)(t))
                      if (v > pv) { pv = v; tp = t }
                    }
                    return { p, x: (tp / SPAN) * w, y: y0 + hh * (1 - pv) }
                  })
                  .sort((m, n) => m.x - n.x)
                  .reduce<{ x0: number; x1: number; ty: number; text: string }[]>((placed, { p, x, y }) => {
                    /* Nome sulla cresta con un filo; se tocca un nome già messo, sale di una riga. */
                    const text = `${AREA_NAME[p.e].toUpperCase()} ${Math.round(p.seconds)} S`
                    const tw = g.measureText(text).width
                    const right = x + 4 + tw > w
                    const x0 = right ? x - 4 - tw : x + 4
                    const x1 = x0 + tw
                    let ty = y - 8
                    while (placed.some((q) => x0 < q.x1 + 6 && x1 > q.x0 - 6 && Math.abs(q.ty - ty) < 12)) ty -= 12
                    g.beginPath()
                    g.moveTo(Math.round(x) + 0.5, y - 2)
                    g.lineTo(Math.round(x) + 0.5, ty + 2)
                    g.stroke()
                    placed.push({ x0, x1, ty, text })
                    return placed
                  }, [])
                  /* I nomi dopo i fili, ognuno sulla sua maschera, così nessun filo li attraversa. */
                  .forEach((q) => {
                    g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--brand-neutral-900').trim() || '#171615'
                    g.fillRect(q.x0 - 2, q.ty - 8, q.x1 - q.x0 + 4, 12)
                    g.fillStyle = SAND
                    g.textAlign = 'left'
                    g.fillText(q.text, q.x0, q.ty + 2)
                  })
              }}
            />
          </div>
        ))}
        <div className={`${styles.ends} t-body-micro`}>
          <span>VIDEO STARTS</span>
          <span>ENDS</span>
        </div>
      </div>
    ),
  }
}

/* Come sullo schermo della macchina: sopra il grafico i cinque video in Mono maiuscolo
   («01 EUPHORIA», sotto il dato con ● oltre il limite, ○ sotto), sotto ogni tratto la sua
   parentesi sottile. È il livello dei dati, sopra la sabbia. */
function VideoHeads({ data }: { data?: (k: number) => ReactNode }) {
  return (
    <div className={styles.videoNames}>
      {VIDEOS.map((_, k) => (
        <span key={k}>
          <span className={`${styles.videoNo} t-body-micro`}>{pad(k + 1)}</span>
          <span className="t-body-micro">{videoName(k).toUpperCase()}</span>
          {data && <span className={`${styles.videoNo} t-body-micro`}>{data(k)}</span>}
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

/* Lente come sullo schermo della macchina («S-02 · PANIC · ×3.6»): un quadrato sulla sabbia
   e lo stesso pezzo ingrandito in un riquadro, uniti da una linea. */
function lens(g: CanvasRenderingContext2D, cx: number, cy: number, src: number, dx: number, dy: number, dst: number, label: string) {
  const c = g.canvas
  const dpr = c.width / c.getBoundingClientRect().width
  const sx = cx - src / 2
  const sy = cy - src / 2
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--brand-neutral-900').trim() || '#171615'
  g.save()
  g.fillStyle = bg
  g.fillRect(dx, dy, dst, dst)
  g.imageSmoothingEnabled = false
  g.drawImage(c, sx * dpr, sy * dpr, src * dpr, src * dpr, dx, dy, dst, dst)
  g.strokeStyle = SAND
  g.lineWidth = 1
  g.strokeRect(Math.round(sx) + 0.5, Math.round(sy) + 0.5, src, src)
  g.strokeRect(Math.round(dx) + 0.5, Math.round(dy) + 0.5, dst, dst)
  g.beginPath()
  g.moveTo(sx + src, sy)
  g.lineTo(dx, dy + dst)
  g.stroke()
  const mono = getComputedStyle(document.documentElement).getPropertyValue('--font-mono')
  g.font = `300 10px ${mono}`
  g.fillStyle = SAND
  g.textAlign = 'left'
  g.fillText(label, dx, dy - 5)
  g.restore()
}

/* Step 2 · Il corpo: la pelle lungo i cinque video, con i secondi oltre il limite. */
function StepBody() {
  const stats = VIDEOS.map((_, k) => bodyStats(k))
  const over = stats.filter((s) => s.seconds >= 0.5).length
  let most = 0
  stats.forEach((s, k) => {
    if (s.seconds > stats[most].seconds) most = k
  })
  return {
    label: 'Your body',
    title: `${videoName(most)} moved your body the most.`,
    sub: `${Math.round(stats[most].seconds)} seconds over the limit. Your body went over it in ${over} of the 5 videos.`,
    chart: (
      <div className={styles.stepChart}>
        <VideoHeads data={(k) => `+${VIDEOS[k].body.pct}% ${stats[k].seconds >= 0.5 ? '●' : '○'}`} />
        <div className={`${styles.stepRow} ${styles.bodyRow}`}>
          <span className={`${styles.limitTag} ${styles.limitLeft} t-body-micro`}>LIMIT</span>
          <FitCanvas
            deps={[]}
            draw={(g, w, h) => {
              segments(g, w, 24, h - 26, bodyFn, 41)
              /* Sopra ogni picco oltre il limite: parentesi sui secondi e il numero
                 (Label/Small, il font del sito letto dal token). */
              const font = getComputedStyle(document.documentElement).getPropertyValue('--font-mono')
              g.font = `300 10px ${font}`
              g.textAlign = 'center'
              g.fillStyle = SAND
              stats.forEach((s, k) => {
                if (s.first === null || s.seconds < 0.5) return
                let peak = 0
                for (let t = 0; t <= SPAN; t += 0.1) peak = Math.max(peak, Math.min(1, bodyFn(k)(t)))
                const y = 24 + (h - 26) * (1 - peak) - 10
                const a = segX(k, w) + (s.first / SPAN) * segW(w)
                const z = segX(k, w) + ((s.first + s.seconds) / SPAN) * segW(w)
                g.strokeStyle = SAND
                g.lineWidth = 1
                g.beginPath()
                g.moveTo(a, y + 4); g.lineTo(a, y); g.lineTo(z, y); g.lineTo(z, y + 4)
                g.stroke()
                g.fillText(`${Math.round(s.seconds)} S`, (a + z) / 2, y - 6)
              })
              /* Lente sulla cresta del video in cui il corpo ha reagito di più. */
              let pv = 0
              for (let t = 0; t <= SPAN; t += 0.1) pv = Math.max(pv, Math.min(1, bodyFn(most)(t)))
              const sm = stats[most]
              const tc = (sm.first ?? 0) + sm.seconds / 2
              const cx = segX(most, w) + (tc / SPAN) * segW(w)
              const cy = 24 + (h - 26) * (1 - pv) + 34
              const dst = Math.min(84, segW(w) + 8)
              lens(g, cx, cy, 22, segX(most + 1, w) + 4, 40, dst, `S-${pad(most + 1)} · ×${(dst / 22).toFixed(1)}`)
            }}
          />
        </div>
        <VideoBrackets />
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
    title: `Your face was quicker than most people in ${faster} videos.`,
    sub: 'The line is you. The sand is everyone else, timed from the start of the same video.',
    chart: (
      <div className={styles.stepChart}>
        {rows.map((r) => (
          <div key={r.k} className={`${styles.stepRow} ${r.faster ? styles.fastOn : styles.fastOff}`}>
            <span className={`${styles.tagL} t-body-micro`}>{pad(r.k + 1)} {videoName(r.k).toUpperCase()}</span>
            <span className={`${styles.tagR} t-body-micro`}>{r.you === null ? '–' : `${r.faster ? 'FASTER · ' : ''}FACE ${r.you.toFixed(1)} S ${r.faster ? '●' : '○'}`}</span>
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
        <div className={`${styles.ends} t-body-micro`}>
          <span>VIDEO STARTS</span>
          <span>ENDS</span>
        </div>
      </div>
    ),
  }
}

export function ReportSteps() {
  const [q, setQ] = useSearchParams()
  const n = Math.min(3, Math.max(1, Number(q.get('n') ?? '1')))
  const step = n === 1 ? StepFace() : n === 2 ? StepBody() : StepFast()
  return (
    <div className={`${styles.page} ${styles.steps}`} data-tone="dark">
      <AppHeader label="Resonance report" inset="j" />
      <nav className={styles.progress} aria-label="Steps">
        {[1, 2, 3].map((i) => (
          <button key={i} type="button" aria-label={`Step ${i}`} onClick={() => setQ({ n: String(i) }, { replace: true })} className={i <= n ? styles.segOn : ''} />
        ))}
      </nav>
      {/* David (21:47): leggeva prima il grafico e poi doveva risalire al testo. Ora l'ordine
         segue l'occhio: di cosa si parla, il grafico, poi la frase che lo dice e la spiegazione. */}
      <p className={`${styles.stepLabel} t-overline`}>{n}/3 · {step.label}</p>
      {step.chart}
      <div className={styles.stepHead}>
        <p className="t-heading-h4">{step.title}</p>
        <p className={`${styles.cardSub} t-label-default`}>{step.sub}</p>
      </div>
      <div className={styles.stepCta}>
        {n < 3 ? (
          <Button onClick={() => setQ({ n: String(n + 1) })} tone="inverse">Next</Button>
        ) : (
          <Button to="/profile" tone="inverse">Create my profile</Button>
        )}
      </div>
    </div>
  )
}
