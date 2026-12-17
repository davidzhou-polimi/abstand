import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { WebGrid } from '../components/WebGrid'
import { AREA_NAME, FILM_ORDER, sampleFilms, sampleReport, type Emotion } from '../data/report'
import styles from './ReportFive.module.css'

/* Referto, giro 5 (17 dic 2026). Commenti di David al giro 4: grafici in linea con quelli
   della macchina (curve a cumulo di sabbia, limite tratteggiato, parentesi sotto i video),
   niente colore pieno, niente pagine lunghe, non aprire con il confronto con gli altri.
   Due schermate: ?s=1 «con cosa» (le cinque emozioni del volto lungo la sessione),
   ?s=2 «quanto in fretta» (un film da vicino, i cinque tempi sotto). Valori inventati. */

const INK_BG = '#171615'
const SAND = '#FDFDFD'

function rng(seed: number) {
  let s = seed % 2147483647
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/* Cumulo di sabbia come sullo schermo della macchina (curves.js, modo «heap»):
   l'area sotto la curva è sabbia, densa vicino alla cresta; linea della cresta piena;
   limite tratteggiato. */
function heap(g: CanvasRenderingContext2D, fn: (t: number) => number, T0: number, T1: number,
  x0: number, y0: number, w: number, h: number, seed: number, limit = 0.2) {
  const r = rng(seed)
  g.fillStyle = SAND
  const val = (x: number) => Math.max(0, Math.min(1, fn(T0 + (x / w) * (T1 - T0))))
  for (let x = 0; x <= w; x += 0.5) {
    const H = val(x) * h
    const n = Math.round(2 + H * 0.62)
    for (let i = 0; i < n; i++) {
      const d = H * Math.pow(r(), 2.9)
      g.globalAlpha = (0.35 + r() * 0.55) * (1 - (d / (H + 1)) * 0.6)
      const s = 0.55 + r() * 0.6
      g.fillRect(x0 + x + (r() - 0.5) * 0.8 - s / 2, y0 + h - H + d - s / 2, s, s)
    }
  }
  // cresta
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
  // limite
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

function useCanvas(draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[] = []) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    const { width, height } = c.getBoundingClientRect()
    c.width = width * dpr
    c.height = height * dpr
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, width, height)
    draw(g, width, height)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}

/* ── Sessione: 5 film da 20 s, pausa 5 s ── */
const FILM = 20
const PAUSE = 5
const T = 5 * (FILM + PAUSE)
const start = (k: number) => k * (FILM + PAUSE)
const bump = (t: number, c: number, w: number, a: number) => a * Math.exp(-((t - c) ** 2) / (2 * w * w))
/* Curva del volto per un'emozione: una gobba in ogni film in cui è comparsa, larga quanto i secondi. */
function faceCurve(e: Emotion) {
  const parts = sampleFilms.flatMap((f, k) =>
    f.face.filter((x) => x.emotion === e).map((x, j) => ({ c: start(k) + 7 + j * 4, w: x.seconds * 0.45, a: Math.min(0.95, 0.25 + x.seconds * 0.09) })),
  )
  return (t: number) => 0.04 + parts.reduce((s, p) => s + bump(t, p.c, p.w, p.a), 0) + Math.sin(t * 1.7) * 0.01
}

const pad = (n: number) => String(n).padStart(2, '0')

/* Schermata 1 · Con cosa: cinque righe, una per emozione del volto, sulla stessa linea del tempo
   dei cinque film (parentesi sotto, come sullo schermo della cabina). */
function WithWhat() {
  const ROW = 62
  const ref = useCanvas((g, w) => {
    FILM_ORDER.forEach((e, i) => heap(g, faceCurve(e), 0, T, 0, i * ROW + 14, w, ROW - 18, 11 + i))
    // parentesi dei film
    const y = FILM_ORDER.length * ROW + 4
    g.strokeStyle = SAND
    g.globalAlpha = 0.8
    g.lineWidth = 1
    for (let k = 0; k < 5; k++) {
      const a = (start(k) / T) * w + 2
      const b = ((start(k) + FILM) / T) * w - 2
      g.beginPath()
      g.moveTo(a, y - 5)
      g.lineTo(a, y)
      g.lineTo(b, y)
      g.lineTo(b, y - 5)
      g.stroke()
    }
  })
  const rage = sampleFilms.filter((f) => f.face.some((x) => x.emotion === 'anger')).length
  return (
    <>
      <div className={styles.lead}>
        <p className="t-label-small"><span className="mask">WHAT YOUR FACE SHOWED</span></p>
        <p className="t-heading-h4"><span className="mask">Rage appeared in {rage} of the 5 videos.</span></p>
      </div>
      <div className={styles.figure}>
        <div className={styles.rows}>
          {FILM_ORDER.map((e) => (
            <span key={e} className={`${styles.rowLabel} t-micro`}>{AREA_NAME[e].toUpperCase()}</span>
          ))}
        </div>
        <canvas ref={ref} className={styles.ridge} />
        <div className={styles.films}>
          {sampleFilms.map((f, k) => (
            <span key={f.film} className="t-micro" style={{ left: `${((start(k) + FILM / 2) / T) * 100}%` }}>
              {pad(k + 1)} {AREA_NAME[f.film].toUpperCase()}
            </span>
          ))}
        </div>
        <p className={`${styles.note} t-micro`}>Emotions on your face during the five videos · - - - limit</p>
      </div>
    </>
  )
}

/* Schermata 2 · Quanto in fretta: il film 03 da vicino, da 2 s prima a 6 s dopo che
   l'emozione compare sullo schermo; volto e pelle come sulla macchina; sotto i cinque tempi. */
const LAT: Record<Emotion, [face: number, body: number]> = {
  joy: [1.4, 3.1], anger: [0.7, 2.2], sadness: [0.4, 1.6], disgust: [0.9, 2.8], fear: [0.5, 1.9],
}
function HowFast() {
  const [sel, setSel] = useState(2)
  const film = sampleFilms[sel].film
  const [fa, bo] = LAT[film]
  const T0 = -2
  const T1 = 6
  const rise = (t0: number, a: number, k: number) => (t: number) =>
    0.05 + (t < t0 ? 0 : a * (1 - Math.exp(-(t - t0) * k))) + Math.sin(t * 5) * 0.008
  const H = 92
  const ref = useCanvas((g, w) => {
    heap(g, rise(fa, 0.85, 1.6), T0, T1, 0, 18, w, H, 3)
    heap(g, rise(bo, 0.8, 0.9), T0, T1, 0, 18 + H + 34, w, H, 5)
    const x = (t: number) => ((t - T0) / (T1 - T0)) * w
    g.strokeStyle = SAND
    g.fillStyle = SAND
    g.lineWidth = 1
    // emozione sullo schermo
    g.globalAlpha = 0.9
    for (const y0 of [18, 18 + H + 34]) {
      g.beginPath()
      g.moveTo(x(0), y0 + 2)
      g.lineTo(x(0), y0 + H)
      g.stroke()
    }
    // reazioni
    for (const [t, y0] of [[fa, 18], [bo, 18 + H + 34]] as const) {
      g.setLineDash([2, 2])
      g.beginPath()
      g.moveTo(x(t), y0)
      g.lineTo(x(t), y0 + H)
      g.stroke()
      g.setLineDash([])
      g.beginPath()
      g.moveTo(x(0), y0 + 6)
      g.lineTo(x(t), y0 + 6)
      g.stroke()
    }
    g.globalAlpha = 1
  }, [sel])
  const pct = (t: number) => `${(t / (T1 - T0)) * 100}%`
  return (
    <>
      <div className={styles.lead}>
        <p className="t-label-small"><span className="mask">HOW FAST</span></p>
        <p className="t-heading-h4"><span className="mask">Your face reacted {fa} s after the {AREA_NAME[film].toLowerCase()} appeared on screen.</span></p>
      </div>
      <div className={styles.tabs}>
        {sampleFilms.map((f, k) => (
          <button key={f.film} type="button" onClick={() => setSel(k)} className={`${styles.tab} t-label-small ${k === sel ? styles.tabOn : ''}`}>{pad(k + 1)}</button>
        ))}
      </div>
      <div className={styles.figure}>
        <span className={`${styles.cap} t-micro`} style={{ top: 0 }}>Expressive boundary · face</span>
        <span className={`${styles.cap} t-micro`} style={{ top: 92 + 34 }}>Physiological boundary · skin</span>
        <span className={`${styles.val} t-label-small`} style={{ left: `calc(${pct(fa - T0)} + 4px)`, top: 26 }}>{fa} s</span>
        <span className={`${styles.val} t-label-small`} style={{ left: `calc(${pct(bo - T0)} + 4px)`, top: 26 + 92 + 34 }}>{bo} s</span>
        <canvas ref={ref} className={styles.fast} />
        <div className={styles.tAxis}>
          {[-2, 0, 2, 4, 6].map((t) => (
            <span key={t} className="t-micro" style={{ left: pct(t - T0) }}>{t === 0 ? 'on screen' : `${t > 0 ? '+' : ''}${t}s`}</span>
          ))}
        </div>
      </div>
      <div className={styles.table}>
        {sampleFilms.map((f, k) => (
          <div key={f.film} className={`${styles.col} ${k === sel ? styles.colOn : ''}`} onClick={() => setSel(k)}>
            <p className="t-micro">{pad(k + 1)} {AREA_NAME[f.film].toUpperCase()}</p>
            <p className="t-micro">FACE {LAT[f.film][0]} s</p>
            <p className="t-micro">SKIN {LAT[f.film][1]} s</p>
          </div>
        ))}
      </div>
      <p className={`${styles.note} t-micro`}>Your face was faster than {Math.round(100 - fa * 50)}% of people assessed · usual 0.8–1.6 s</p>
    </>
  )
}

export function ReportFive() {
  const [q] = useSearchParams()
  const s = q.get('s') ?? '1'
  return (
    <div className={styles.page} data-tone="dark">
      <WebGrid />
      <AppHeader label="Resonance report" inset="grid" />
      <main className={styles.screen}>
        <div className={styles.content}>
          <p className="t-caption"><span className="mask">Resonance report · No. {sampleReport.number} · {s}/2</span></p>
          {s === '2' ? <HowFast /> : <WithWhat />}
        </div>
        <Button to={s === '2' ? '/profile' : '/report/cinque?s=2'} tone="inverse">{s === '2' ? 'Create my profile' : 'Next'}</Button>
      </main>
    </div>
  )
}
void INK_BG
