/* Sabbia di Chladni del «Generatore sabbia» (versione Sabbia clinica), portata qui per la hero.
   Stessa fisica e stessa resa del generatore, con tre differenze volute:
   – niente strumento (tacche, mirino, letture), niente respiro della membrana, niente prelievo;
   – la sabbia non si ferma mai: i parametri variano di continuo;
   – i valori delle cinque espressioni e della pelle li sceglie un ciclo lento, non una sessione. */

export type SandTone = 'light' | 'dark'
type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
type AnyCanvas = HTMLCanvasElement | OffscreenCanvas
const makeCanvas = (S: number): AnyCanvas => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(S, S)
  const c = document.createElement('canvas')
  c.width = c.height = S
  return c
}

const THEMES = {
  dark: { bg: '#171615', ink: [253, 253, 253] as readonly number[], u32: 0x00fdfdfd },
  light: { bg: '#FDFDFD', ink: [23, 22, 21] as readonly number[], u32: 0x00151617 },
}

const NP = 22000
const RD = 0.4
const Z1 = 0.28
const Z2 = 0.6
const Z2I = 0.55
const Z2O = 0.65
const P = Math.PI
const ANG = [0, 1, 2, 3, 4].map((k) => -P / 2 + (k * 2 * P) / 5)
const WALL = 0.014
const LO = [0, Z1 + WALL, Z2O]
const HI = [Z1 - WALL, Z2I, 1]
const LIQ = 0.16
const LADDER = [
  [1, 3],
  [3, 5],
  [2, 6],
  [3, 7],
  [4, 8],
  [5, 9],
  [6, 10],
  [7, 11],
]
const SYMK = [0, 1, 2, 4, 3]
const SMOOTH = 0.8

const base = (rho: number) =>
  rho < Z1
    ? Math.cos((2.5 * P * rho) / Z1)
    : rho < Z2
      ? Math.sin((3 * P * (rho - Z1)) / (Z2I - Z1))
      : Math.sin((3 * P * (rho - Z2O)) / (1 - Z2O))

const chl = (n: number, m: number, x: number, y: number) =>
  Math.cos(n * P * x) * Math.cos(m * P * y) + Math.cos(m * P * x) * Math.cos(n * P * y)

const zw = (rho: number, a: number, b: number) =>
  Math.min(1, Math.max(0, (rho - a) / 0.03)) * Math.min(1, Math.max(0, (b - rho) / 0.03))

function figF(k: number, v: number, x: number, y: number) {
  const p = Math.min(LADDER.length - 1.001, Math.max(0, v * (LADDER.length - 1)))
  const i = Math.floor(p)
  const f = p - i
  const s = f * f * (3 - 2 * f)
  let u = x
  let w = y
  const sy = SYMK[k]
  if (sy & 1) u = -u
  if (sy & 2) w = -w
  if (sy & 4) {
    const t2 = u
    u = w
    w = t2
  }
  u = u * 0.5 + 0.5
  w = w * 0.5 + 0.5
  const a = LADDER[i]
  const b = LADDER[i + 1]
  return (1 - s) * chl(a[0], a[1], u, w) + s * chl(b[0], b[1], u, w)
}

function outerA(x: number, y: number, rho: number, th: number, fv: number[]) {
  let A = base(rho)
  const wo = zw(rho, Z2O - 0.02, 1.02)
  if (wo <= 0) return A
  let F = 0
  let G = 0
  let W = 0
  for (let k = 0; k < 5; k++) {
    const v = fv[k]
    if (v < 0.005) continue
    let d = th - ANG[k]
    d = Math.atan2(Math.sin(d), Math.cos(d))
    if (d > 0.55 * P || d < -0.55 * P) continue // peso sotto 1/1000: non cambia il disegno
    const g = v * Math.exp(-((d / (0.2 * P)) ** 2))
    F += g * figF(k, v, x, y)
    G += g
    W = Math.max(W, Math.min(1, v / 0.3) * Math.exp(-((d / (0.17 * P)) ** 4)))
  }
  if (G > 0.002) {
    const ws = W * wo
    A = A * (1 - ws) + (ws * (F / G + LIQ)) / (1 + LIQ)
  }
  return A
}

/* Valori che cambiano da soli: somme di onde lente con periodi diversi (tra ~25 e ~90 s),
   così il disegno non si ripete e passa per figure calme e figure fitte. */
type Drift = { a: number; f: number; p: number }[]
const makeDrift = (): Drift =>
  [0, 1, 2].map((j) => ({
    a: [0.55, 0.3, 0.15][j],
    f: (2 * P) / (25 + Math.random() * 65),
    p: Math.random() * 2 * P,
  }))
const driftValue = (d: Drift, t: number, lo: number, hi: number) => {
  let s = 0
  for (const h of d) s += h.a * Math.sin(h.f * t + h.p)
  const u = 0.5 + 0.5 * s // circa 0..1
  return lo + (hi - lo) * Math.min(1, Math.max(0, u))
}

export class SandEngine {
  private px = new Float32Array(NP)
  private py = new Float32Array(NP)
  private pz = new Uint8Array(NP)
  private vx = new Float32Array(NP)
  private vy = new Float32Array(NP)
  private GO = new Float32Array(NP)
  private gs = new Uint8Array(NP)
  private ga = new Float32Array(NP)
  private IQ = { a: Math.random() * 6.28, b: Math.random() * 6.28 }
  private drifts = [0, 1, 2, 3, 4].map(makeDrift)
  private skinDrift = makeDrift()
  private clock = Math.random() * 200
  private sm = { skin: 0, f: [0, 0, 0, 0, 0] }
  private theme: (typeof THEMES)['light'] = THEMES.light
  private SL: { S: number; cvs: AnyCanvas; c2: Ctx2D; img: ImageData; u32: Uint32Array; stamps: number[][] } | null = null
  private DL: AnyCanvas | null = null
  // disturbo del mouse: posizione nel piatto (da -1 a 1), energia locale e agitazione del nucleo
  private ptr = { x: 9, y: 9, inside: false, e: 0, core: 0, th: 0 }
  private parity = 0

  constructor(tone: SandTone) {
    this.theme = THEMES[tone]
    for (let i = 0; i < NP; i++) {
      const a = Math.random() * 6.2832
      const r = Math.sqrt(Math.random())
      this.px[i] = Math.cos(a) * r
      this.py[i] = Math.sin(a) * r
      this.pz[i] = r < Z1 ? 0 : r < Z2 ? 1 : 2
      this.GO[i] = (Math.random() + Math.random() + Math.random() - 1.5) * 0.24
      const q = Math.random()
      this.gs[i] = q < 0.55 ? 0 : q < 0.85 ? 1 : q < 0.97 ? 2 : 3
      this.ga[i] = 0.32 + Math.random() * 0.5
    }
    // parte già dai valori del momento, così il primo disegno non è un salto
    const t0 = this.targets()
    this.sm.skin = t0.skin
    this.sm.f = t0.f
  }

  setTone(tone: SandTone) {
    if (this.theme === THEMES[tone]) return
    this.theme = THEMES[tone]
    this.SL = null
    this.DL = null
  }

  private targets() {
    // le espressioni vanno da quasi ferme a molto alte; la pelle oscilla tra barriera intatta e barriera rotta
    return {
      f: this.drifts.map((d) => driftValue(d, this.clock, 0, 0.95)),
      skin: driftValue(this.skinDrift, this.clock, 0, 0.9),
    }
  }

  private innerA(rho: number, th: number, skin: number) {
    const u = (rho - Z1) / (Z2I - Z1)
    const s = Math.min(1, skin * 1.15)
    const f = Math.sin(2 * P * u) * Math.cos(4 * th + this.IQ.a) + 0.7 * Math.sin(3 * P * u) * Math.cos(6 * th + this.IQ.b)
    return (1 - s) * Math.sin(3 * P * u) + s * 1.2 * f
  }

  /* Nucleo: a riposo cerchi fermi. Il mouse è un'emozione che arriva da fuori: più si muove, più il
     nucleo perde la quiete e i cerchi si piegano in lobi rivolti verso il punto da cui arriva. */
  private coreA(rho: number, th: number, GOi: number) {
    const c = this.ptr.core
    const rest = Math.cos((2.5 * P * rho) / Z1)
    if (c < 0.01) return rest
    const u = rho / Z1
    const d = th - this.ptr.th
    const f = Math.sin(2 * P * u) * Math.cos(3 * d) + 0.6 * Math.sin(3 * P * u) * Math.cos(5 * d + 1)
    return (1 - c) * rest + c * 1.2 * f - GOi * 0.5 * c
  }

  /** Valore del campo per un granello in un punto (zona fissa del granello). */
  private field(z: number, x: number, y: number, rho: number, th: number, i: number, skin: number, fv: number[]) {
    if (z === 0) return this.coreA(rho, th, this.GO[i])
    if (z === 1) return zw(rho, Z1, Z2I + 0.02) > 0 ? this.innerA(rho, th, skin) - this.GO[i] * 0.5 : base(rho)
    return outerA(x, y, rho, th, fv) - this.GO[i]
  }

  private stepSand(skin: number, fv: number[], all = false) {
    const { px, py, pz } = this
    const pt = this.ptr
    const near = pt.e > 0.01
    // a ogni passo si muove metà dei granelli, a turno: la sabbia resta fluida e il calcolo si dimezza
    const start = all ? 0 : this.parity
    const inc = all ? 1 : 2
    this.parity ^= 1
    for (let i = start; i < NP; i += inc) {
      let x = px[i]
      let y = py[i]
      const z = pz[i]
      const rho = Math.hypot(x, y)
      const th = Math.atan2(y, x)
      const A = this.field(z, x, y, rho, th, i, skin, fv)
      let st = 0.0002 + Math.abs(A) * 0.03
      if (z === 1) st += zw(rho, Z1, Z2I + 0.02) * 0.0003
      if (z === 0) st += pt.core * 0.0012
      // vicino al mouse il piatto vibra forte: la sabbia salta via e poi si rideposita
      let D = 0
      if (near) {
        const dx = x - pt.x
        const dy = y - pt.y
        const d2 = dx * dx + dy * dy
        if (d2 < 0.16) {
          D = pt.e * Math.exp(-d2 / 0.02)
          const dd = Math.sqrt(d2) + 1e-6
          x += (dx / dd) * D * 0.012
          y += (dy / dd) * D * 0.012
          st += D * 0.05
        }
      }
      const ox = x
      const oy = y
      x += (Math.random() - 0.5) * st
      y += (Math.random() - 0.5) * st
      if (z === 2 && D < 0.2) {
        const a1 = Math.abs(outerA(x, y, Math.hypot(x, y), Math.atan2(y, x), fv) - this.GO[i])
        const a0 = Math.abs(A)
        if (a1 > a0 && Math.random() > Math.exp(-(a1 - a0) / 0.05)) {
          x = ox
          y = oy
        }
      }
      const r2 = Math.hypot(x, y) + 1e-9
      const lim = Math.min(HI[z], Math.max(LO[z], r2))
      if (lim !== r2) {
        x *= lim / r2
        y *= lim / r2
      }
      px[i] = x
      py[i] = y
    }
    const { vx, vy } = this
    for (let i = 0; i < NP; i++) {
      vx[i] += 0.3 * (px[i] - vx[i])
      vy[i] += 0.3 * (py[i] - vy[i])
    }
  }

  /** Posa subito ogni granello vicino a una linea ferma del piatto (dove il campo è quasi zero),
      invece di aspettare che ci arrivi saltando: così la sabbia appare già formata. */
  seed() {
    const { px, py, pz } = this
    const { skin, f } = this.sm
    for (let i = 0; i < NP; i++) {
      const z = pz[i]
      let bx = px[i]
      let by = py[i]
      let best = Infinity
      for (let k = 0; k < 24; k++) {
        const a = Math.random() * 2 * P
        const r = Math.sqrt(LO[z] * LO[z] + Math.random() * (HI[z] * HI[z] - LO[z] * LO[z]))
        const x = Math.cos(a) * r
        const y = Math.sin(a) * r
        const A = Math.abs(this.field(z, x, y, r, a, i, skin, f))
        if (A < best) {
          best = A
          bx = x
          by = y
        }
        if (Math.random() < Math.exp(-A / 0.04)) break
      }
      px[i] = bx
      py[i] = by
    }
    for (let k = 0; k < 12; k++) this.stepSand(skin, f, true)
    this.vx.set(px)
    this.vy.set(py)
  }

  /** Mouse sul piatto, in coordinate del piatto (il bordo è a distanza 1 dal centro).
      speed = quanto si è mosso, in raggi del piatto al secondo. */
  setPointer(x: number, y: number, inside: boolean, speed: number) {
    const pt = this.ptr
    pt.x = x
    pt.y = y
    pt.inside = inside
    if (inside) {
      pt.e = Math.min(1, pt.e + Math.min(0.5, speed * 0.08))
      pt.th = Math.atan2(y, x)
    }
  }

  /** Avanza il tempo di dt secondi: i valori seguono il ciclo lento, la sabbia fa un passo. */
  step(dt: number) {
    this.clock += dt
    const tg = this.targets()
    const a = 1 - Math.exp(-dt / SMOOTH)
    this.sm.skin += a * (tg.skin - this.sm.skin)
    for (let k = 0; k < 5; k++) this.sm.f[k] += a * (tg.f[k] - this.sm.f[k])
    // l'energia del mouse si spegne in poco più di mezzo secondo; il nucleo la raccoglie piano e si calma piano
    const pt = this.ptr
    pt.e *= Math.exp(-dt / 0.6)
    const tgtCore = Math.min(1, pt.e * 1.6)
    pt.core += (tgtCore - pt.core) * (1 - Math.exp(-dt / (tgtCore > pt.core ? 0.5 : 2.5)))
    this.stepSand(this.sm.skin, this.sm.f)
  }

  private makeSandLayer(S: number) {
    const cvs = makeCanvas(S)
    const c2 = cvs.getContext('2d') as Ctx2D
    const img = c2.createImageData(S, S)
    const b = Math.max(1.1, S / 560)
    // granelli tondi e morbidi, di grandezze diverse: più vicini alla sabbia vera dei quadrati netti
    const stamps = [0.8, 1.05, 1.35, 1.7].map((k) => {
      const r = b * k
      const R2 = Math.ceil(r + 0.5)
      const pts: number[] = []
      for (let j = -R2; j <= R2; j++)
        for (let i = -R2; i <= R2; i++) {
          const d = Math.hypot(i + 0.2 * r, j + 0.2 * r) / r
          if (d < 1) pts.push(j * S + i, Math.round(255 * (1 - d * d) * (d < 0.45 ? 1 : 0.85)))
        }
      return pts
    })
    this.SL = { S, cvs, c2, img, u32: new Uint32Array(img.data.buffer), stamps }
  }

  private makeDust(S: number) {
    const cvs = makeCanvas(S)
    const c2 = cvs.getContext('2d') as Ctx2D
    const img = c2.createImageData(S, S)
    const d = img.data
    const ink = this.theme.ink
    let sd = 7
    const rnd = () => {
      sd |= 0
      sd = (sd + 0x6d2b79f5) | 0
      let q = Math.imul(sd ^ (sd >>> 15), 1 | sd)
      q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q
      return ((q ^ (q >>> 14)) >>> 0) / 4294967296
    }
    const c = S / 2
    const Rp = RD * S
    const px1 = (x: number, y: number, a: number) => {
      const X = Math.round(c + x * Rp)
      const Y = Math.round(c + y * Rp)
      if (X < 0 || Y < 0 || X >= S || Y >= S) return
      const o = (Y * S + X) * 4
      d[o] = ink[0]
      d[o + 1] = ink[1]
      d[o + 2] = ink[2]
      d[o + 3] = Math.min(255, d[o + 3] + a)
    }
    const k = (S * S) / 1e6
    for (let n = 0; n < 30000 * k; n++) {
      const a = rnd() * 6.2832
      const r = Math.sqrt(rnd())
      px1(Math.cos(a) * r, Math.sin(a) * r, 14 + rnd() * 30)
    }
    const band = (R: number, wd: number, N: number, amin: number, amax: number) => {
      for (let n = 0; n < N * k; n++) {
        const a = rnd() * 6.2832
        const r = R + (rnd() * 2 - 1) * wd
        px1(Math.cos(a) * r, Math.sin(a) * r, amin + rnd() * (amax - amin))
      }
    }
    band(Z1, 0.002, 6000, 120, 240)
    band(1.005, 0.008, 22000, 20, 60)
    c2.putImageData(img, 0, 0)
    this.DL = cvs
  }

  render(ctx: Ctx2D, S: number) {
    const c = S / 2
    const Rp = RD * S
    ctx.clearRect(0, 0, S, S)
    ctx.fillStyle = this.theme.bg
    ctx.beginPath()
    ctx.arc(c, c, Rp * 1.014, 0, 7)
    ctx.fill()
    if (!this.DL || this.DL.width !== S) this.makeDust(S)
    ctx.drawImage(this.DL!, 0, 0)
    if (!this.SL || this.SL.S !== S) this.makeSandLayer(S)
    const L = this.SL!
    const d8 = L.img.data
    L.u32.fill(this.theme.u32)
    const { vx, vy, gs, ga } = this
    for (let n = 0; n < NP; n++) {
      const X = Math.round(c + vx[n] * Rp)
      const Y = Math.round(c + vy[n] * Rp)
      const o = Y * S + X
      const st = L.stamps[gs[n]]
      const g = ga[n]
      for (let k = 0; k < st.length; k += 2) {
        const q = (o + st[k]) * 4 + 3
        if (q < 3 || q >= d8.length) continue
        const v = d8[q] + st[k + 1] * g
        d8[q] = v > 255 ? 255 : v
      }
    }
    L.c2.putImageData(L.img, 0, 0)
    ctx.drawImage(L.cvs, 0, 0)
  }
}

/** Frazione del lato del canvas occupata dal piatto (bordo di polvere compreso). */
export const PLATE_FRACTION = 2 * RD * 1.014
