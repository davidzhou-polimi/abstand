/* Sabbia di Chladni della versione confermata da David il 10 dic 2026 (Generatore sabbia e libreria
   abstand-sand.js della cabina), portata qui per la hero. Stessa fisica e stessa resa, con tre differenze volute:
   – i valori delle cinque espressioni e della pelle li sceglie un ciclo lento, non una sessione;
   – la sabbia non si ferma mai (niente blocco delle zone ferme dopo 25 s);
   – il mouse è un'emozione che arriva da fuori: smuove la sabbia delle fasce dove passa, poi la sabbia torna.
   Il nucleo è sempre quello confermato, fermo anche sotto il mouse: pallino pieno, un cerchio sfumato,
   sabbia sparsa (David, 10 dic: il nucleo che si piegava in lobi non era fedele). */

export type SandTone = 'light' | 'dark'
/** Valori di un profilo: le cinque espressioni (despair, panic, euphoria, rage, revulsion) e la pelle, 0–1. */
export type SandValues = { f: number[]; skin: number }
/** Come il mouse disturba la sabbia: «scatter» la spinge via; «resonate» la spinge via e fa vibrare lo spicchio
    (o l'anello interno) dove passa, che poi torna a riposo. */
export type SandMouse = 'scatter' | 'resonate'
export type SandOpts = { intro: boolean; mouse: SandMouse }
/** Dove sta il piatto nel canvas (pixel del canvas): lato W × H, centro cx, cy, raggio R. */
export type SandGeo = { W: number; H: number; cx: number; cy: number; R: number }
const NS = 48 // settori dell'anello interno per la risonanza locale del mouse

/* I quattro profili, con i valori della libreria della cabina (PROFILES di abstand-sand.js). */
const FACE_ON = [0.78, 0.88, 0.76, 0.88, 0.55]
const FACE_OFF = [0.06, 0.08, 0.05, 0.07, 0.06]
export const PROFILES: Record<'absolute' | 'disguised' | 'dramatic' | 'exposed', SandValues> = {
  absolute: { f: FACE_OFF, skin: 0.08 },
  disguised: { f: FACE_OFF, skin: 0.86 },
  dramatic: { f: FACE_ON, skin: 0.08 },
  exposed: { f: FACE_ON, skin: 0.86 },
}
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
HI[0] = LO[1] - (Z2O - Z2I) // nucleo: lo stacco dalla fascia interna è uguale a quello tra le fasce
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
/* regolazioni della versione confermata (stessi nomi delle flag del generatore) */
const CFG = {
  NR: [0, 0.12, 0.05],
  NUCN: 0.05, // nucleo: pallino pieno, un cerchio sfumato, sabbia sparsa
  NAMP: 0.006, // nucleo che brulica (lieve): quanto trema ogni granello attorno al suo posto (0 = fermo)
  QUOTA: 0.14, // quota di granelli sempre sui quattro bordi delle fasce
  RK: 1.5,
  WSIG: 0.2, // forza della distribuzione a riposo; larghezza della finestra di ogni spicchio
  RSP: 2.2,
  HOME: 0.02, // velocità della sabbia; ritorno al riposo
  IEDGE: 0.05,
  IGOC: 1.1, // anello interno: bordi fermi; quanto è sgranata la linea
  ICA: 0.9,
  ICB: 2.2,
  ICS0: 0.5,
  ICM: 0.27, // anello interno: fasi fisse, peso della figura a pelle 34% e quanto cresce dopo
}

const cl = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
/* campo di base: una sola linea ferma al centro di ogni fascia, bordi che restano */
const base = (rho: number) =>
  rho < Z1
    ? 0.3 * Math.min(1 - Math.exp(-(((rho - CFG.NR[1]) / 0.03) ** 2)), Math.min(1, rho / CFG.NR[2]))
    : rho < Z2
      ? Math.sin((P * (rho - LO[1])) / (HI[1] - LO[1]))
      : Math.sin(P * Math.max(0, (rho - LO[2]) / (HI[2] - LO[2])))

const chl = (n: number, m: number, x: number, y: number) =>
  Math.cos(n * P * x) * Math.cos(m * P * y) + Math.cos(m * P * x) * Math.cos(n * P * y)

const zw = (rho: number, a: number, b: number) =>
  Math.min(1, Math.max(0, (rho - a) / 0.03)) * Math.min(1, Math.max(0, (b - rho) / 0.03))
const angd = (th: number, k: number) => {
  const d = th - ANG[k]
  return Math.atan2(Math.sin(d), Math.cos(d))
}

/* distribuzione a riposo: fascia piena e sfumata (più densa verso i bordi) */
const RDEN = (u: number) => 0.12 + Math.abs(2 * u - 1) ** 4
const CDT = (() => {
  const n = 400
  const c = new Float32Array(n + 1)
  let a = 0
  for (let k = 1; k <= n; k++) {
    a += RDEN((k - 0.5) / n)
    c[k] = a
  }
  for (let k = 0; k <= n; k++) c[k] /= a
  return c
})()
const CDF = (u: number) => {
  const n = CDT.length - 1
  const f = Math.min(n, Math.max(0, u * n))
  const k = Math.min(n - 1, Math.floor(f))
  return CDT[k] + (CDT[k + 1] - CDT[k]) * (f - k)
}
const CDI = (v: number) => {
  let lo = 0
  let hi = CDT.length - 1
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1
    if (CDT[m] < v) lo = m
    else hi = m
  }
  const d = CDT[hi] - CDT[lo] || 1
  return (lo + (v - CDT[lo]) / d) / (CDT.length - 1)
}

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

/* quanto è attivo un punto del giro: solo negli spicchi delle emozioni accese */
function oWin(th: number, fv: number[]) {
  let W = 0
  for (let k = 0; k < 5; k++) W = Math.max(W, Math.min(1, fv[k] / 0.3) * Math.exp(-((angd(th, k) / (0.22 * P)) ** 4)))
  return W
}
function wS(th: number, fv: number[]) {
  let W = 0
  for (let k = 0; k < 5; k++) W = Math.max(W, Math.min(1, fv[k] / 0.3) * Math.exp(-((angd(th, k) / (CFG.WSIG * P)) ** 2)))
  return W
}

function outerA(x: number, y: number, rho: number, th: number, fv: number[]) {
  let A = base(rho)
  if (rho >= Z2) {
    const ac = oWin(th, fv)
    A = (1 - ac) * A + ac * Math.sin((3 * P * (rho - Z2O)) / (1 - Z2O))
  }
  const wo = zw(rho, Z2O - 0.02, 1.02)
  if (wo <= 0) return A
  let F = 0
  let G = 0
  let W = 0
  for (let k = 0; k < 5; k++) {
    const v = fv[k]
    if (v < 0.005) continue
    const d = angd(th, k)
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
  private RL = new Float32Array(NP)
  private HX = new Float32Array(NP)
  private HY = new Float32Array(NP)
  private EG = new Uint8Array(NP)
  private EW = new Float32Array(NP)
  private gs = new Uint8Array(NP)
  private ga = new Float32Array(NP)
  private drifts = [0, 1, 2, 3, 4].map(makeDrift)
  private skinDrift = makeDrift()
  private clock = Math.random() * 200
  private sm = { skin: 0, f: [0, 0, 0, 0, 0] }
  private theme: (typeof THEMES)['light'] = THEMES.light
  private SL: { S: number; cvs: AnyCanvas; c2: Ctx2D; img: ImageData; u32: Uint32Array; stamps: number[][] } | null = null
  private DL: { S: number; cvs: AnyCanvas } | null = null
  private geo: SandGeo = { W: 0, H: 0, cx: 0, cy: 0, R: 1 }
  // disturbo del mouse: posizione nel piatto (da -1 a 1) ed energia locale
  private ptr = { x: 9, y: 9, inside: false, e: 0 }
  // risonanza portata dal mouse: per spicchio (anello esterno) e per l'anello interno
  private pa = [0, 0, 0, 0, 0]
  private pin = new Float32Array(NS) // anello interno: risuona solo il punto sotto il mouse
  private touch = 0 // la risonanza più forte in questo momento (0 = nessuna)
  // profilo da mostrare (null = ciclo lento dei valori)
  private profile: SandValues | null = null
  private opts: SandOpts = { intro: false, mouse: 'scatter' }
  // entrata: ogni granello parte sparso fuori dal piatto, compare e vola al suo posto
  private IX = new Float32Array(NP)
  private IY = new Float32Array(NP)
  private IM = new Float32Array(NP) // quando parte
  private ID = new Float32Array(NP) // quanto dura il volo
  private it = -1 // secondi dall'inizio dell'entrata (-1 = nessuna entrata)
  private introEnd = 0

  constructor(tone: SandTone, opts?: Partial<SandOpts>, profile?: SandValues | null) {
    this.theme = THEMES[tone]
    if (opts) this.opts = { ...this.opts, ...opts }
    if (profile !== undefined) this.profile = profile
    for (let i = 0; i < NP; i++) {
      this.GO[i] = (Math.random() + Math.random() + Math.random() - 1.5) * 0.24
      this.RL[i] = Math.random()
      const q = Math.random()
      this.gs[i] = q < 0.55 ? 0 : q < 0.85 ? 1 : q < 0.97 ? 2 : 3
      this.ga[i] = 0.32 + Math.random() * 0.5
    }
    this.scatter()
    this.placeRest()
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

  /** Profilo da mostrare; null torna al ciclo lento. Il cambio è morbido (SMOOTH). */
  setProfile(p: SandValues | null) {
    this.profile = p
  }

  setMouse(m: SandMouse) {
    this.opts.mouse = m
  }

  /** Dove sta il piatto nel canvas. */
  setGeo(g: SandGeo) {
    this.geo = g
  }

  /** Fa ripartire l'entrata: i granelli partono da tutta la superficie visibile, già in movimento,
      e compaiono mentre viaggiano verso il loro posto nel piatto. */
  startIntro() {
    const { cx, R } = this.geo
    // corona attorno al piatto, uguale in tutte le direzioni: va fino al bordo sinistro dello schermo,
    // e dove lo schermo finisce prima (destra, sopra, sotto) i granelli entrano da fuori
    const R1 = 1.25
    const R2 = Math.max(3, (cx / R) * 1.05)
    let end = 0
    for (let i = 0; i < NP; i++) {
      // ogni granello arriva dal suo lato: parte nella direzione del suo posto nel piatto (con uno scarto),
      // così nessuno attraversa il grafico e la sabbia arriva bilanciata da ogni direzione
      const ta = Math.atan2(this.ty(i), this.tx(i))
      const a = ta + (Math.random() - 0.5) * 0.7
      const d = Math.sqrt(R1 * R1 + Math.random() * (R2 * R2 - R1 * R1))
      this.IX[i] = Math.cos(a) * d
      this.IY[i] = Math.sin(a) * d
      // arrivano quasi tutti insieme (in mezzo secondo): il grafico si completa con gli ultimi granelli.
      // Chi parte da più lontano va più veloce; nessuno rallenta prima del suo posto
      this.IM[i] = Math.random() * 0.4
      this.ID[i] = 2.0 + Math.random() * 0.5 - this.IM[i]
      end = Math.max(end, this.IM[i] + this.ID[i])
    }
    this.introEnd = end
    this.it = 0
  }

  private tx(i: number) {
    return this.vx[i]
  }
  private ty(i: number) {
    return this.vy[i]
  }

  /** true mentre i granelli stanno ancora arrivando. */
  get introRunning() {
    return this.it >= 0 && this.it < this.introEnd
  }

  /* quanto risuona l'anello interno all'angolo th (settori interpolati) */
  private innerAt(th: number) {
    if (this.touch < 0.005) return 0
    const u = ((th / (2 * P)) % 1 + 1) % 1 * NS
    const a = Math.floor(u) % NS
    const f = u - Math.floor(u)
    return this.pin[a] * (1 - f) + this.pin[(a + 1) % NS] * f
  }

  /* quanto risuona l'anello esterno all'angolo th per colpa del mouse */
  private outerTouch(th: number) {
    if (this.touch < 0.005) return 0
    let W = 0
    for (let k = 0; k < 5; k++) if (this.pa[k] > 0.005) W = Math.max(W, this.pa[k] * Math.exp(-((angd(th, k) / (0.2 * P)) ** 2)))
    return W
  }

  private targets() {
    if (this.profile) return { f: this.profile.f.slice(), skin: this.profile.skin }
    // le espressioni vanno da quasi ferme a molto alte; la pelle oscilla tra barriera intatta e barriera rotta
    return {
      f: this.drifts.map((d) => driftValue(d, this.clock, 0, 0.95)),
      skin: driftValue(this.skinDrift, this.clock, 0, 0.9),
    }
  }

  /* nucleo fermo; granelli delle fasce; una quota fissa sui quattro bordi */
  private scatter() {
    const { px, py, pz } = this
    const NR = CFG.NR
    const m1 = (LO[1] + HI[1]) / 2
    const m2 = (LO[2] + HI[2]) / 2
    const A1 = HI[1] * HI[1] - LO[1] * LO[1]
    const A2 = 1 - LO[2] * LO[2]
    const Wd = [
      [(A1 * LO[1]) / (LO[1] + HI[1]), LO[1], m1],
      [(A1 * HI[1]) / (LO[1] + HI[1]), m1, HI[1]],
      [(A2 * LO[2]) / (LO[2] + 1), LO[2], m2],
      [A2 / (LO[2] + 1), m2, 1],
    ]
    let tot = 0
    for (const w of Wd) tot += w[0]
    for (let i = 0; i < NP; i++) {
      const a = Math.random() * 6.2832
      let r = Math.sqrt(Math.random())
      if (r < HI[0] || Math.random() < CFG.NUCN) {
        const q = Math.random()
        r =
          q < 0.38
            ? Math.sqrt(Math.random()) * NR[2]
            : q < 0.75
              ? Math.max(0, NR[1] + (Math.random() + Math.random() + Math.random() - 1.5) * 0.03)
              : Math.sqrt(Math.random()) * HI[0]
        r = Math.min(r, HI[0])
      } else {
        let u = Math.random() * tot
        let w = Wd[0]
        for (const c of Wd) {
          if (u < c[0]) {
            w = c
            break
          }
          u -= c[0]
        }
        r = w[1] + Math.random() * (w[2] - w[1])
      }
      px[i] = Math.cos(a) * r
      py[i] = Math.sin(a) * r
      pz[i] = r < Z1 ? 0 : r < Z2 ? 1 : 2
    }
    this.EG.fill(0)
    const Wq = [
      [LO[1], 1],
      [HI[1], 1],
      [LO[2], 2],
      [1, 2],
    ]
    const tq = LO[1] + HI[1] + LO[2] + 1
    const M = Math.round(NP * CFG.QUOTA)
    for (let i = 0; i < M; i++) {
      let u = Math.random() * tq
      let w = Wq[0]
      for (const c of Wq) {
        if (u < c[0]) {
          w = c
          break
        }
        u -= c[0]
      }
      const b = Math.random() * 6.2832
      px[i] = Math.cos(b) * w[0]
      py[i] = Math.sin(b) * w[0]
      pz[i] = w[1]
      this.EG[i] = 1
      this.EW[i] = w[0]
    }
  }

  /* riposo: ogni granello al suo posto nella fascia sfumata (anche la posizione a cui torna) */
  private placeRest() {
    for (let i = 0; i < NP; i++) {
      const z = this.pz[i]
      if (z === 0 || this.EG[i]) continue
      const a = Math.atan2(this.py[i], this.px[i])
      const r = LO[z] + (HI[z] - LO[z]) * CDI(this.RL[i])
      this.px[i] = this.HX[i] = Math.cos(a) * r
      this.py[i] = this.HY[i] = Math.sin(a) * r
    }
    this.vx.set(this.px)
    this.vy.set(this.py)
  }

  /* livello a cui si ferma il granello i: riposo sfumato mescolato con la figura, solo dove arriva la vibrazione */
  private FR(i: number, x: number, y: number, skin: number, fv: number[]) {
    const r = Math.hypot(x, y)
    const th = Math.atan2(y, x)
    const z = this.pz[i]
    const u = cl((r - LO[z]) / (HI[z] - LO[z]), 0, 1)
    const rest = (CDF(u) - this.RL[i]) * CFG.RK
    let w: number
    let fig: number
    if (z === 2) {
      w = wS(th, fv)
      fig = w < 0.01 ? 0 : outerA(x, y, r, th, fv) - this.GO[i]
    } else {
      /* anello interno: la formula della copertina, con fasi fisse; salendo cambia piano, senza diventare fiori.
         Il mouse lo fa risuonare solo dove si appoggia. */
      const sk = Math.min(1, Math.max(skin, this.innerAt(th)) * 1.15)
      const uu = (r - Z1) / (Z2I - Z1)
      const s2 = sk < 0.39 ? (sk * CFG.ICS0) / 0.39 : CFG.ICS0 + (sk - 0.39) * CFG.ICM
      const f = Math.sin(2 * P * uu) * Math.cos(4 * th + CFG.ICA) + 0.7 * Math.sin(3 * P * uu) * Math.cos(6 * th + CFG.ICB)
      fig = (1 - s2) * Math.sin(3 * P * uu) + s2 * 1.2 * f - this.GO[i] * CFG.IGOC
      const e = Math.min(u, 1 - u)
      w = cl((sk - 0.12) / 0.25, 0, 1) * (1 - Math.exp(-((e / CFG.IEDGE) ** 2))) // i bordi della fascia restano fermi
    }
    return (1 - w) * rest + w * fig
  }

  private stepSand(skin: number, fv: number[]) {
    const { px, py, pz, EG, EW, HX, HY } = this
    const sk = Math.min(1, skin * 1.15)
    const pt = this.ptr
    const near = pt.e > 0.01
    for (let i = 0; i < NP; i++) {
      const z = pz[i]
      if (z === 0) continue // il nucleo è fermo
      let x = px[i]
      let y = py[i]
      if (EG[i]) {
        // granello di bordo: scivola lungo la parete quando la sua zona si agita
        let th = Math.atan2(y, x)
        let act = z === 2 ? oWin(th, fv) : Math.max(sk, Math.min(1, this.innerAt(th) * 1.15))
        act = Math.max(0, (act - 0.15) / 0.85)
        if (act === 0) continue
        th += (Math.random() - 0.5) * 0.03 * act
        const r0 = EW[i] + (EW[i] === LO[z] ? 1 : -1) * Math.abs(Math.random() - 0.5) * 0.006 * act
        px[i] = Math.cos(th) * r0
        py[i] = Math.sin(th) * r0
        continue
      }
      const rho = Math.hypot(x, y)
      const A = this.FR(i, x, y, skin, fv)
      let st = 0.0002
      if (z === 1) st += zw(rho, Z1, Z2I + 0.02) * 0.0003
      st = (st + Math.abs(A) * 0.03) * CFG.RSP
      // dove il mouse fa risuonare il piatto la sabbia si muove più svelta: la figura si vede subito
      const thg = this.touch > 0.005 ? Math.atan2(y, x) : 0
      const tl = this.touch > 0.005 ? (z === 1 ? this.innerAt(thg) : this.outerTouch(thg)) : 0
      st *= 1 + 1.6 * tl
      // vicino al mouse il piatto vibra forte: la sabbia salta via e poi si rideposita
      let D = 0
      if (near) {
        const dx = x - pt.x
        const dy = y - pt.y
        const d2 = dx * dx + dy * dy
        if (d2 < 0.2) {
          // nell'anello interno, con la risonanza, la spinta è più lieve: si deve vedere la figura, non un buco
          D = pt.e * Math.exp(-d2 / 0.03) * (z === 1 && this.opts.mouse === 'resonate' ? 0.35 : 1)
          const dd = Math.sqrt(d2) + 1e-6
          x += (dx / dd) * D * 0.018
          y += (dy / dd) * D * 0.018
          st += D * 0.07
        }
      }
      const ox = x
      const oy = y
      x += (Math.random() - 0.5) * st
      y += (Math.random() - 0.5) * st
      if (D < 0.2) {
        // un salto verso dove il piatto vibra di più spesso non riesce
        const a1 = Math.abs(this.FR(i, x, y, skin, fv))
        const a0 = Math.abs(A)
        if (a1 > a0 && Math.random() > Math.exp(-(a1 - a0) / 0.05)) {
          x = ox
          y = oy
        }
      }
      const wz =
        z === 2
          ? wS(Math.atan2(y, x), fv)
          : Math.max(0, (Math.max(sk, Math.min(1, this.innerAt(Math.atan2(y, x)) * 1.15)) - 0.15) / 0.85)
      if (wz < 0.5) {
        // tornando a riposo la sabbia si ridistribuisce
        const kh = CFG.HOME * (1 - 2 * wz)
        x += (HX[i] - x) * kh
        y += (HY[i] - y) * kh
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

  /** Posa subito la sabbia sulle linee dei valori attuali: il primo disegno è già formato. */
  seed() {
    this.placeRest()
    const { px, py, pz } = this
    const { skin, f } = this.sm
    for (let i = 0; i < NP; i++) {
      const z = pz[i]
      if (z === 0 || this.EG[i]) continue
      const a0 = Math.atan2(py[i], px[i])
      let bx = px[i]
      let by = py[i]
      let best = Math.abs(this.FR(i, bx, by, skin, f))
      for (let k = 0; k < 24 && best > 0.02; k++) {
        const a = a0 + (Math.random() - 0.5) * 0.4
        const r = LO[z] + Math.random() * (HI[z] - LO[z])
        const x = Math.cos(a) * r
        const y = Math.sin(a) * r
        const A = Math.abs(this.FR(i, x, y, skin, f))
        if (A < best) {
          best = A
          bx = x
          by = y
        }
      }
      px[i] = bx
      py[i] = by
    }
    for (let k = 0; k < 12; k++) this.stepSand(skin, f)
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
    if (inside) pt.e = Math.min(1, pt.e + Math.min(0.5, speed * 0.08))
    if (inside) this.touchAt(x, y, Math.min(0.25, speed * 0.03))
  }

  /* l'emozione che arriva da fuori fa risuonare la parte del piatto dove si appoggia il mouse:
     nell'anello esterno lo spicchio più vicino, nell'anello interno solo i settori sotto il mouse */
  private touchAt(x: number, y: number, add: number) {
    if (this.opts.mouse !== 'resonate' || this.introRunning || add <= 0) return
    const r = Math.hypot(x, y)
    const th = Math.atan2(y, x)
    if (r > Z2 - 0.03 && r < 1.12) {
      let kb = 0
      let db = 9
      for (let k = 0; k < 5; k++) {
        const d = Math.abs(angd(th, k))
        if (d < db) {
          db = d
          kb = k
        }
      }
      this.pa[kb] = Math.min(0.85, this.pa[kb] + add)
    } else if (r > Z1 - 0.03 && r <= Z2 - 0.03) {
      // solo i settori sotto il mouse, con una sfumatura ai lati (circa ±25°)
      const u = ((((th / (2 * P)) % 1) + 1) % 1) * NS
      for (let j = -7; j <= 7; j++) {
        const k = (Math.round(u) + j + NS) % NS
        const dd = Math.round(u) + j - u
        this.pin[k] = Math.min(0.85, this.pin[k] + add * Math.exp(-((dd / 2.6) ** 2)))
      }
    }
  }

  /** Avanza il tempo di dt secondi: i valori seguono il ciclo lento, la sabbia fa un passo. */
  step(dt: number) {
    this.clock += dt
    const tg = this.targets()
    const a = 1 - Math.exp(-dt / SMOOTH)
    this.sm.skin += a * (tg.skin - this.sm.skin)
    for (let k = 0; k < 5; k++) this.sm.f[k] += a * (tg.f[k] - this.sm.f[k])
    // l'energia del mouse si spegne in poco più di mezzo secondo
    this.ptr.e *= Math.exp(-dt / 0.6)
    // la risonanza del mouse si spegne in un paio di secondi: il piatto torna al suo stato
    // anche fermo, il mouse appoggiato sul piatto lo fa risuonare (in poco meno di un secondo)
    if (this.ptr.inside) this.touchAt(this.ptr.x, this.ptr.y, dt * 1.1)
    const kd = Math.exp(-dt / 2.4)
    let mx = 0
    for (let k = 0; k < 5; k++) mx = Math.max(mx, (this.pa[k] *= kd))
    for (let k = 0; k < NS; k++) mx = Math.max(mx, (this.pin[k] *= kd))
    this.touch = mx
    if (this.it >= 0) this.it += dt
    const f = this.sm.f.map((v, k) => Math.max(v, this.pa[k]))
    this.stepSand(this.sm.skin, f)
  }

  /* granelli quadrati e netti, di quattro grandezze; dove si sovrappongono la luce si somma.
     Il livello copre solo il quadrato del piatto (lato S). */
  private grainPx() {
    const b = Math.max(1.1, (this.geo.R * 2.5) / 560)
    return [0.7, 0.9, 1.1, 1.4].map((k) => Math.max(1, Math.round(b * k * 1.25)))
  }

  private makeSandLayer(S: number) {
    const cvs = makeCanvas(S)
    const c2 = cvs.getContext('2d') as Ctx2D
    const img = c2.createImageData(S, S)
    const stamps = this.grainPx().map((sd) => {
      const pts: number[] = []
      for (let j = 0; j < sd; j++) for (let i = 0; i < sd; i++) pts.push(j * S + i, 235)
      return pts
    })
    this.SL = { S, cvs, c2, img, u32: new Uint32Array(img.data.buffer), stamps }
  }

  /* polvere rada sulla superficie del piatto, disegnata una volta (quadrato del piatto, lato S) */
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
    const Rp = this.geo.R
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
    // stessa densità della versione confermata (30.000 punti su un canvas di 1000 px con il piatto a 0,4)
    const k = (Rp / 400) ** 2
    for (let n = 0; n < 30000 * k; n++) {
      const a = rnd() * 6.2832
      const r = Math.sqrt(rnd())
      px1(Math.cos(a) * r, Math.sin(a) * r, 14 + rnd() * 30)
    }
    c2.putImageData(img, 0, 0)
    this.DL = { S, cvs }
  }

  render(ctx: Ctx2D) {
    const { W, H, cx, cy, R } = this.geo
    if (!W || !H) return
    const it = this.it
    const intro = it >= 0 && it < this.introEnd
    // il quadrato del piatto, con un margine per i granelli del bordo
    const S = 2 * (Math.ceil(R * 1.03) + 4)
    const ox = Math.round(cx - S / 2)
    const oy = Math.round(cy - S / 2)
    const c = S / 2
    // il fondo del piatto e la polvere compaiono quando la sabbia è quasi arrivata
    const dustA = it < 0 || !intro ? 1 : Math.min(1, Math.max(0, (it - this.introEnd * 0.5) / (this.introEnd * 0.45)))
    ctx.clearRect(0, 0, W, H)
    ctx.globalAlpha = dustA
    ctx.fillStyle = this.theme.bg
    ctx.beginPath()
    ctx.arc(cx, cy, R * 1.014, 0, 7)
    ctx.fill()
    if (!this.DL || this.DL.S !== S) this.makeDust(S)
    ctx.drawImage(this.DL!.cvs, ox, oy)
    ctx.globalAlpha = 1
    if (!this.SL || this.SL.S !== S) this.makeSandLayer(S)
    const L = this.SL!
    const d8 = L.img.data
    L.u32.fill(this.theme.u32)
    const { vx, vy, gs, ga, pz } = this
    const tb = performance.now() / 1000
    const NA = CFG.NAMP
    // granelli ancora in volo: disegnati a parte, sopra tutto il canvas, in 6 gradini di opacità
    const fly: number[][] | null = intro ? [[], [], [], [], [], []] : null
    const gpx = intro ? this.grainPx() : null
    for (let n = 0; n < NP; n++) {
      let x = vx[n]
      let y = vy[n]
      if (fly) {
        const p0 = (it - this.IM[n]) / this.ID[n]
        if (p0 < 1) {
          const p = Math.max(0, p0)
          // già in movimento quando compare, a velocità costante; frena solo nell'ultimo tratto
          const e = 1 - (1 - p) ** 1.25
          const sx = this.IX[n]
          const sy = this.IY[n]
          const dx = x - sx
          const dy = y - sy
          // dritto al suo posto, in un solo movimento (David, 12 dic: niente curve che lo fanno raccogliere prima)
          const fx = sx + dx * e
          const fy = sy + dy * e
          // compare nel primo tratto del viaggio, mentre si muove
          const fade = Math.min(1, p / 0.18) * ga[n]
          const lv = Math.min(5, Math.floor(fade * 6))
          if (fade > 0.02) fly[lv].push(cx + fx * R, cy + fy * R, gpx![gs[n]])
          continue
        }
      }
      if (NA && pz[n] === 0) {
        // nucleo: ogni granello brulica un poco attorno al suo posto (solo nel disegno); il pallino centrale resta fermo
        const qn = Math.min(1, Math.hypot(x, y) / HI[0])
        const ph = n * 0.618
        x += NA * Math.sin(tb * 1.9 + ph * 7) * qn
        y += NA * Math.cos(tb * 1.6 + ph * 11) * qn
      }
      const X = Math.round(c + x * R)
      const Y = Math.round(c + y * R)
      if (X < 0 || Y < 0 || X >= S - 4 || Y >= S - 4) continue
      const o = Y * S + X
      const st = L.stamps[gs[n]]
      const g = ga[n]
      for (let k = 0; k < st.length; k += 2) {
        const q = (o + st[k]) * 4 + 3
        const v = d8[q] + st[k + 1] * g
        d8[q] = v > 255 ? 255 : v
      }
    }
    L.c2.putImageData(L.img, 0, 0)
    ctx.drawImage(L.cvs, ox, oy)
    if (fly) {
      const ink = this.theme.ink
      for (let lv = 0; lv < 6; lv++) {
        const a = fly[lv]
        if (!a.length) continue
        ctx.fillStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},${((lv + 0.5) / 6) * 0.92})`
        ctx.beginPath()
        for (let k = 0; k < a.length; k += 3) ctx.rect(Math.round(a[k]), Math.round(a[k + 1]), a[k + 2], a[k + 2])
        ctx.fill()
      }
    }
  }
}

/** Frazione del lato del canvas occupata dal piatto (bordo di polvere compreso), nella hero quadrata. */
export const PLATE_FRACTION = 2 * RD * 1.014
