import { useEffect, useRef } from 'react'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { WebGrid } from '../components/WebGrid'
import { AREA_NAME, FILM_ORDER, sampleFilms, sampleReport, type Emotion } from '../data/report'
import styles from './ReportFour.module.css'

/* Referto, giro 4 (17 dic 2026, direzione approvata da David): lo schermo della cabina dice
   QUANTO hai reagito; il referto aggiunge rispetto a chi, quanto in fretta, con cosa e
   tra un film e l'altro. Tutti i valori sono inventati per il mock (profilo Exposed).
   Ipotesi: fascia di riferimento = persone misurate dal centro; latenza = secondi dall'inizio
   dell'emozione nel film alla prima reazione sopra il limite; pausa fissa di 5 s tra i film. */

/* ── Sabbia su canvas: granelli pieni, irregolari, leggero blur (come la libreria) ── */
function rng(seed: number) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}
function gauss(r: () => number) {
  return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r())
}
function useCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    const { width, height } = c.getBoundingClientRect()
    c.width = width * dpr
    c.height = height * dpr
    const ctx = c.getContext('2d')!
    ctx.scale(dpr, dpr)
    draw(ctx, width, height)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}
const INK = '#171615'
function grain(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) {
  ctx.globalAlpha = a
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

/* Duna: ogni granello è una persona misurata dal centro. Densità = distribuzione;
   la linea è il tuo valore. */
function Dune({ mu, sd, you, min, max, seed, unit, flip }: {
  mu: number; sd: number; you: number; min: number; max: number; seed: number; unit: string; flip?: boolean
}) {
  const ref = useCanvas((ctx, w, h) => {
    const r = rng(seed)
    const base = h - 18
    const top = 6
    const x = (v: number) => ((v - min) / (max - min)) * w
    const dens = (v: number) => Math.exp(-((v - mu) ** 2) / (2 * sd * sd))
    ctx.fillStyle = INK
    for (let i = 0; i < 5200; i++) {
      const v = mu + gauss(r) * sd
      if (v < min || v > max) continue
      const hgt = dens(v) * (base - top)
      const y = base - Math.pow(r(), 1.25) * hgt
      grain(ctx, x(v) + (r() - 0.5), y, 0.45 + r() * 0.35, 0.35 + r() * 0.5)
    }
    ctx.globalAlpha = 1
    // asse
    ctx.fillRect(0, base, w, 1)
    ctx.font = '300 10px "Marund Mono", monospace'
    ctx.textBaseline = 'top'
    const ticks = 5
    for (let i = 0; i <= ticks; i++) {
      const v = min + ((max - min) * i) / ticks
      const tx = x(v)
      ctx.fillRect(Math.min(w - 1, tx), base, 1, 4)
      ctx.textAlign = i === 0 ? 'left' : i === ticks ? 'right' : 'center'
      ctx.fillText(`${+v.toFixed(1)}${i === ticks ? unit : ''}`, tx, base + 6)
    }
    // tu
    const ux = x(you)
    ctx.fillRect(ux - 0.75, top - 4, 1.5, base - top + 4)
    ctx.beginPath()
    ctx.arc(ux, top - 4, 3.5, 0, Math.PI * 2)
    ctx.fill()
    void flip
  }, [mu, sd, you])
  return <canvas ref={ref} className={styles.dune} />
}

/* ── Dati del mock ── */
const LAT: Record<Emotion, [face: number, body: number]> = {
  joy: [1.4, 3.1], anger: [0.7, 2.2], sadness: [0.4, 1.6], disgust: [0.9, 2.8], fear: [0.5, 1.9],
}
const BAND = { face: [0.8, 1.6] as const, body: [2.0, 3.5] as const }
const T_MAX = 4
/* A fine pausa (5 s) la pelle era tornata a riposo? Valore = % ancora sopra il riposo. */
const CARRY: Record<Emotion, number> = { joy: 0, anger: 4, sadness: 38, disgust: 0, fear: 21 }

/* Corde: per ogni emozione, i secondi sul volto sommati su tutti i film e in quali film. */
const STRINGS = FILM_ORDER.map((e) => {
  const hits = sampleFilms.flatMap((f) => f.face.filter((x) => x.emotion === e).map((x) => ({ film: f.film, s: x.seconds })))
  return { e, total: hits.reduce((a, b) => a + b.s, 0), films: hits.map((h) => h.film) }
})
const MAX_S = Math.max(...STRINGS.map((s) => s.total))

/* Corda che vibra: inviluppo di un'onda stazionaria (primo modo) riempito di sabbia;
   larghezza = secondi totali sul volto. */
function Strings() {
  const ref = useCanvas((ctx, w, h) => {
    const r = rng(7)
    ctx.fillStyle = INK
    const n = STRINGS.length
    const col = w / n
    const top = 4
    const bottom = h - 4
    STRINGS.forEach((s, i) => {
      const cx = col * (i + 0.5)
      const amp = Math.pow(s.total / MAX_S, 1.6) * (col * 0.44)
      // corda a riposo
      ctx.globalAlpha = 1
      ctx.fillRect(cx - 0.5, top, 1, bottom - top)
      for (let k = 0; k < 1400 * (s.total / MAX_S) + 80; k++) {
        const t = r()
        const y = top + t * (bottom - top)
        const env = Math.sin(Math.PI * t) * amp
        // la sabbia si raccoglie sul bordo dell'inviluppo, come sui piatti di Chladni
        const side = r() < 0.5 ? -1 : 1
        const d = env * (0.78 + 0.22 * Math.sqrt(r()))
        grain(ctx, cx + side * d + (r() - 0.5) * 1.2, y, 0.5 + r() * 0.35, 0.4 + r() * 0.5)
      }
    })
    ctx.globalAlpha = 1
  }, [])
  return <canvas ref={ref} className={styles.strings} />
}

const pad = (n: number) => String(n).padStart(2, '0')

export function ReportFour() {
  const top = STRINGS.reduce((a, b) => (b.films.length > a.films.length ? b : a))
  return (
    <div className={styles.page}>
      <WebGrid />
      <AppHeader label="Resonance report" inset="grid" />
      <main className={styles.screen}>
        <header className={styles.head}>
          <p className="t-caption"><span className="mask">Resonance report · No. {sampleReport.number}</span></p>
          <h1 className="t-heading-h3"><span className="mask">Beyond the booth</span></h1>
        </header>

        {/* 1 · Rispetto a chi */}
        <section className={styles.sec}>
          <p className={`${styles.kicker} t-label-small`}>01 · Compared with others</p>
          <div className={styles.panel}>
            <div className={styles.stat}>
              <p className="t-heading-h2">84<span className={styles.unit}>%</span></p>
              <p className="t-label-default">of people assessed reacted later than your face.</p>
            </div>
            <Dune mu={1.2} sd={0.38} you={0.4} min={0} max={2.5} seed={3} unit=" s" />
            <p className={`${styles.axisNote} t-micro`}>FACE · TIME TO FIRST REACTION · EACH GRAIN IS ONE PERSON</p>
            <div className={styles.stat}>
              <p className="t-heading-h2">71<span className={styles.unit}>%</span></p>
              <p className="t-label-default">of people assessed responded less than your body.</p>
            </div>
            <Dune mu={45} sd={22} you={96} min={0} max={120} seed={11} unit=" %" />
            <p className={`${styles.axisNote} t-micro`}>BODY · HIGHEST RISE FROM REST</p>
          </div>
        </section>

        {/* 2 · Quanto in fretta */}
        <section className={styles.sec}>
          <p className={`${styles.kicker} t-label-small`}>02 · How fast</p>
          <div className={styles.panel}>
            <div className={styles.stat}>
              <p className="t-heading-h2">0.4<span className={styles.unit}> s</span></p>
              <p className="t-label-default">Your fastest reaction: your face, in the Despair video.</p>
            </div>
            <div className={styles.lat}>
              <div className={styles.latAxis}>
                {[0, 1, 2, 3, 4].map((t) => (
                  <span key={t} className="t-micro" style={{ left: `${(t / T_MAX) * 100}%` }}>{t}</span>
                ))}
              </div>
              {sampleFilms.map((f, i) => {
                const [fa, bo] = LAT[f.film]
                return (
                  <div key={f.film} className={styles.latRow}>
                    <span className={`${styles.latName} t-label-small`}>{pad(i + 1)} {AREA_NAME[f.film]}</span>
                    <div className={styles.latTrack}>
                      <span className={styles.band} style={{ left: `${(BAND.face[0] / T_MAX) * 100}%`, width: `${((BAND.face[1] - BAND.face[0]) / T_MAX) * 100}%` }} />
                      <span className={styles.band} style={{ left: `${(BAND.body[0] / T_MAX) * 100}%`, width: `${((BAND.body[1] - BAND.body[0]) / T_MAX) * 100}%` }} />
                      <span className={styles.face} style={{ left: `${(fa / T_MAX) * 100}%` }} />
                      <span className={styles.body} style={{ left: `${(bo / T_MAX) * 100}%` }}>×</span>
                    </div>
                  </div>
                )
              })}
              <p className={`${styles.legend} t-micro`}>
                ○ FACE&nbsp;&nbsp; × BODY&nbsp;&nbsp; <span className={styles.bandKey} /> USUAL RANGE · SECONDS FROM THE EMOTION ON SCREEN TO YOUR REACTION
              </p>
            </div>
          </div>
        </section>

        {/* 3 · Con cosa */}
        <section className={styles.sec}>
          <p className={`${styles.kicker} t-label-small`}>03 · What your face answered with</p>
          <div className={styles.panel}>
            <div className={styles.stat}>
              <p className="t-heading-h2">{top.films.length}<span className={styles.unit}> videos</span></p>
              <p className="t-label-default">brought {AREA_NAME[top.e]} to your face. Only one of them was {AREA_NAME[top.e]}.</p>
            </div>
            <Strings />
            <div className={styles.strLabels}>
              {STRINGS.map((s) => (
                <div key={s.e}>
                  <p className="t-label-small">{AREA_NAME[s.e]}</p>
                  <p className="t-micro">{s.total} s</p>
                  <p className={`${styles.strFilms} t-micro`}>{s.films.map((f) => pad(FILM_ORDER.indexOf(f) + 1)).join(' ')}</p>
                </div>
              ))}
            </div>
            <p className={`${styles.legend} t-micro`}>EACH STRING IS AN EMOTION ON YOUR FACE · WIDTH = SECONDS · NUMBERS = FILMS IN WHICH IT APPEARED</p>
          </div>
        </section>

        {/* 4 · Tra un film e l'altro */}
        <section className={styles.sec}>
          <p className={`${styles.kicker} t-label-small`}>04 · Between videos</p>
          <div className={styles.panel}>
            <div className={styles.stat}>
              <p className="t-heading-h2">2<span className={styles.unit}>/5</span></p>
              <p className="t-label-default">times your body had not returned to rest by the end of the pause.</p>
            </div>
            <div className={styles.carry}>
              {sampleFilms.map((f, i) => (
                <div key={f.film} className={styles.carryCol}>
                  <div className={styles.carryBar}>
                    <span style={{ height: `${CARRY[f.film] > 5 ? Math.min(100, (CARRY[f.film] / 40) * 100) : 0}%` }} />
                  </div>
                  <p className="t-micro">{pad(i + 1)}</p>
                  <p className="t-micro">{CARRY[f.film] > 5 ? `+${CARRY[f.film]}%` : 'rest'}</p>
                </div>
              ))}
            </div>
            <p className={`${styles.legend} t-micro`}>BODY ABOVE REST AT THE END OF THE 5 S PAUSE</p>
          </div>
        </section>

        <Button to="/profile">Create my profile</Button>
      </main>
    </div>
  )
}
