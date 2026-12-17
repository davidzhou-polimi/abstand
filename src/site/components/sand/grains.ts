/* Disegno dei granelli a qualsiasi risoluzione (David, 16 dic 2026: versione «B» scelta nel confronto con la
   registrazione dello schermo, la stessa dell'esportatore video del compagno).
   Prima i granelli erano quadratini di pixel interi con la posizione arrotondata: ingrandendo si vedevano i quadrati.
   Ora ogni granello è pieno (copre quello che ha sotto, niente trasparenza), ha un contorno irregolare tutto suo,
   la posizione esatta e una misura legata al piatto, non ai pixel; un blur leggero ne ammorbidisce il bordo.
   I granelli sono al 70% della misura di prima e ogni tanto uno simulato ne disegna un altro accanto (stesso
   movimento, stessi disegni): così a piatto intero la luce resta quella di prima.
   I granelli fissi sui bordi delle fasce invece sommano la luce come prima e hanno la misura piena: le linee dei
   confini restano piene (regola di David, 10 dic: la struttura degli anelli si deve vedere sempre).
   La fisica non cambia: qui si disegna soltanto. */

const RD = 0.4 // raggio del piatto rispetto al lato del canvas
const P = Math.PI
/* aspetto scelto: forma, bordo, blur e misura in frazione del granello; granelli in più per granello simulato */
const LOOK = { soft: 0.12, blur: 0.2, size: 0.7, extraDist: 2.5, toneMin: 0.45, edgeSize: 1 }
/* lato dei quadratini di prima, senza arrotondare, in raggi del piatto (1,25 · k / 560 del lato del canvas) */
const SIDE = [0.7, 0.9, 1.1, 1.4].map((k) => (1.25 * k) / (560 * RD))
/* polvere della superficie: quella di prima vista su una tela di 1080 px, fissata al piatto */
const SREF = 1080
const DUSTN = Math.round((30000 * SREF * SREF) / 1e6)
const MINBLUR = 0.4 // sigma in pixel sotto cui il blur non cambia nulla di visibile
/* luce uguale alla sabbia di prima a ogni misura: i quadratini di prima, arrotondati al pixel intero, alle misure
   dello schermo (fino a ~1100 px di lato) facevano più luce che a 2000–4000 px. Misurato sugli stessi granelli
   (Absolute ed Exposed): servono più granelli in più sotto i 2000 px. */
function extraFor(S: number) {
  return Math.min(0.45, Math.max(0.2, 0.45 - (S - 1080) / 2975))
}

/* numero fisso da (n, k): forma e granelli in più non consumano il caso della fisica */
function hsh(n: number, k: number) {
  let q = Math.imul((n + 1) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(k + 7, 0xc2b2ae35)
  q ^= q >>> 13
  q = Math.imul(q, 0x27d4eb2f)
  q ^= q >>> 16
  return (q >>> 0) / 4294967296
}

/* disco morbido sommato (polvere) */
function splatDot(acc: Float32Array, W: number, H: number, X: number, Y: number, rr: number, soft: number, a: number) {
  const ext = rr + soft * 0.5 + 1
  if (X + ext < 0 || Y + ext < 0 || X - ext > W || Y - ext > H) return
  const x0 = Math.max(0, Math.floor(X - ext))
  const x1 = Math.min(W - 1, Math.ceil(X + ext))
  const y0 = Math.max(0, Math.floor(Y - ext))
  const y1 = Math.min(H - 1, Math.ceil(Y + ext))
  const inv = 1 / soft
  const k0 = rr * inv + 0.5
  for (let py = y0; py <= y1; py++) {
    const dy = py + 0.5 - Y
    const dy2 = dy * dy
    const row = py * W
    for (let px = x0; px <= x1; px++) {
      const dx = px + 0.5 - X
      const c = k0 - Math.sqrt(dx * dx + dy2) * inv
      if (c <= 0) continue
      acc[row + px] += a * (c > 1 ? 1 : c)
    }
  }
}

/* granello pieno dal contorno irregolare (tre armoniche), con anti-aliasing; nm abbassa la copertura dei granelli
   più piccoli di un pixel perché la quantità di sabbia resti quella vera */
function splatGrain(acc: Float32Array, W: number, H: number, X: number, Y: number, rr: number, soft: number, tone: number, sh: Float32Array, o: number, nm: number) {
  const ext = (rr < 2 ? rr : rr * 1.45) + soft * 0.5 + 1
  if (X + ext < 0 || Y + ext < 0 || X - ext > W || Y - ext > H) return
  const x0 = Math.max(0, Math.floor(X - ext))
  const x1 = Math.min(W - 1, Math.ceil(X + ext))
  const y0 = Math.max(0, Math.floor(Y - ext))
  const y1 = Math.min(H - 1, Math.ceil(Y + ext))
  const inv = 1 / soft
  if (rr < 2) {
    // granello di pochi pixel: la forma irregolare non si vedrebbe, basta un disco pieno con anti-aliasing
    const k0 = rr * inv + 0.5
    for (let py = y0; py <= y1; py++) {
      const dy = py + 0.5 - Y
      const dy2 = dy * dy
      const row = py * W
      for (let px = x0; px <= x1; px++) {
        const dx = px + 0.5 - X
        let c = k0 - Math.sqrt(dx * dx + dy2) * inv
        if (c <= 0) continue
        if (c > 1) c = 1
        const j = row + px
        acc[j] += (tone - acc[j]) * c * nm
      }
    }
    return
  }
  const ext2 = ext * ext
  const a2 = sh[o], a3 = sh[o + 2], a5 = sh[o + 4]
  const C2 = sh[o + 6], S2 = sh[o + 7], C3 = sh[o + 8], S3 = sh[o + 9], C5 = sh[o + 10], S5 = sh[o + 11]
  for (let py = y0; py <= y1; py++) {
    const dy = py + 0.5 - Y
    const dy2 = dy * dy
    const row = py * W
    for (let px = x0; px <= x1; px++) {
      const dx = px + 0.5 - X
      const q = dx * dx + dy2
      if (q > ext2) continue
      const d = Math.sqrt(q) + 1e-9
      const c1 = dx / d, s1 = dy / d
      const c2 = c1 * c1 - s1 * s1, s2 = 2 * c1 * s1
      const c3 = c2 * c1 - s2 * s1, s3 = s2 * c1 + c2 * s1
      const c5 = c3 * c2 - s3 * s2, s5 = s3 * c2 + c3 * s2
      // cos(kθ + p) = cos kθ · cos p − sin kθ · sin p
      const rb = rr * (1 + a2 * (c2 * C2 - s2 * S2) + a3 * (c3 * C3 - s3 * S3) + a5 * (c5 * C5 - s5 * S5))
      let c = (rb - d) * inv + 0.5
      if (c <= 0) continue
      if (c > 1) c = 1
      const j = row + px
      acc[j] += (tone - acc[j]) * c * nm
    }
  }
}

/* granello che somma la luce (bordi delle fasce): come i quadratini di prima, dove si sovrappongono la luce cresce */
function splatAdd(acc: Float32Array, W: number, H: number, X: number, Y: number, rr: number, soft: number, a: number, nm: number) {
  const ext = rr + soft * 0.5 + 1
  if (X + ext < 0 || Y + ext < 0 || X - ext > W || Y - ext > H) return
  const x0 = Math.max(0, Math.floor(X - ext))
  const x1 = Math.min(W - 1, Math.ceil(X + ext))
  const y0 = Math.max(0, Math.floor(Y - ext))
  const y1 = Math.min(H - 1, Math.ceil(Y + ext))
  const inv = 1 / soft
  const k0 = rr * inv + 0.5
  for (let py = y0; py <= y1; py++) {
    const dy = py + 0.5 - Y
    const dy2 = dy * dy
    const row = py * W
    for (let px = x0; px <= x1; px++) {
      const dx = px + 0.5 - X
      const c = k0 - Math.sqrt(dx * dx + dy2) * inv
      if (c <= 0) continue
      acc[row + px] += a * (c > 1 ? 1 : c) * nm
    }
  }
}

/* sfocatura gaussiana separabile (sigma in pixel) */
function blurBuf(a: Float32Array, W: number, H: number, sigma: number, tmp: Float32Array) {
  if (!(sigma > 0.05)) return
  const r = Math.max(1, Math.ceil(sigma * 3))
  const K = new Float32Array(2 * r + 1)
  let s = 0
  for (let i = -r; i <= r; i++) s += K[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma))
  for (let i = 0; i < K.length; i++) K[i] /= s
  for (let y = 0; y < H; y++) {
    const row = y * W
    for (let x = 0; x < W; x++) {
      let v = 0
      for (let k = -r; k <= r; k++) {
        const j = x + k
        v += K[k + r] * a[row + (j < 0 ? 0 : j >= W ? W - 1 : j)]
      }
      tmp[x] = v
    }
    a.set(tmp.subarray(0, W), row)
  }
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) {
      let v = 0
      for (let k = -r; k <= r; k++) {
        const j = y + k
        v += K[k + r] * a[(j < 0 ? 0 : j >= H ? H - 1 : j) * W + x]
      }
      tmp[y] = v
    }
    for (let y = 0; y < H; y++) a[y * W + x] = tmp[y]
  }
}

export class GrainRenderer {
  private sh: Float32Array
  private dust: { X: Float32Array; Y: Float32Array; A: Float32Array }
  private S = 0
  private aS = new Float32Array(0)
  private aD = new Float32Array(0)
  private tmp = new Float32Array(0)
  private img: ImageData | null = null
  private u32 = new Uint32Array(0)
  private mD = new Float32Array(0) // quanto fondo lascia passare la polvere (1 = niente polvere)
  private edgeA = new Uint8Array(0) // dentro il piatto 255, fuori 0, sul bordo la parte coperta
  private lut = new Uint32Array(256)
  private lutKey = ''

  constructor(private np: number) {
    // forma di ogni granello: allungamento, spigoli, piccole irregolarità (ampiezza, fase, coseno e seno della fase)
    const sh = (this.sh = new Float32Array(np * 12))
    for (let n = 0; n < np; n++) {
      const o = n * 12
      sh[o] = 0.08 + 0.16 * hsh(n, 1)
      sh[o + 1] = hsh(n, 2) * 2 * P
      sh[o + 2] = 0.04 + 0.09 * hsh(n, 3)
      sh[o + 3] = hsh(n, 4) * 2 * P
      sh[o + 4] = 0.05 * hsh(n, 5)
      sh[o + 5] = hsh(n, 6) * 2 * P
      sh[o + 6] = Math.cos(sh[o + 1]); sh[o + 7] = Math.sin(sh[o + 1])
      sh[o + 8] = Math.cos(sh[o + 3]); sh[o + 9] = Math.sin(sh[o + 3])
      sh[o + 10] = Math.cos(sh[o + 5]); sh[o + 11] = Math.sin(sh[o + 5])
    }
    // polvere: stessi punti di prima (stesso generatore con seme 7)
    let sd = 7
    const rnd = () => {
      sd |= 0
      sd = (sd + 0x6d2b79f5) | 0
      let q = Math.imul(sd ^ (sd >>> 15), 1 | sd)
      q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q
      return ((q ^ (q >>> 14)) >>> 0) / 4294967296
    }
    const X = new Float32Array(DUSTN), Y = new Float32Array(DUSTN), A = new Float32Array(DUSTN)
    for (let n = 0; n < DUSTN; n++) {
      const a = rnd() * 6.2832
      const r = Math.sqrt(rnd())
      X[n] = Math.cos(a) * r
      Y[n] = Math.sin(a) * r
      A[n] = (14 + rnd() * 30) / 255
    }
    this.dust = { X, Y, A }
  }

  /** Disegna in un'immagine S×S: dentro il piatto fondo del tema, polvere e sabbia; fuori trasparente.
   *  x, y: posizione dei granelli in raggi del piatto; gs: grandezza (0–3); ga: luminosità (0,32–0,82); eg: 1 = granello di bordo. */
  render(S: number, x: Float32Array, y: Float32Array, gs: Uint8Array, ga: Float32Array, eg: Uint8Array, ink: readonly number[], bg: readonly number[]): ImageData {
    const N = S * S
    const R = RD * S
    const c = S / 2
    if (this.S !== S || !this.img) {
      this.S = S
      this.aS = new Float32Array(N)
      this.aD = new Float32Array(N)
      this.tmp = new Float32Array(S)
      this.img = new ImageData(S, S)
      this.u32 = new Uint32Array(this.img.data.buffer)
      this.mD = new Float32Array(N)
      this.edgeA = new Uint8Array(N)
      this.lutKey = ''
      // polvere, una volta per misura
      const rd = (R / (RD * SREF)) / Math.sqrt(P)
      const sfd = Math.max(1, LOOK.soft * rd)
      for (let d = 0; d < DUSTN; d++) splatDot(this.aD, S, S, c + this.dust.X[d] * R, c + this.dust.Y[d] * R, rd, sfd, this.dust.A[d])
      if (LOOK.blur * rd >= MINBLUR) blurBuf(this.aD, S, S, LOOK.blur * rd, this.tmp)
      const Rb = R * 1.014
      for (let i = 0; i < N; i++) this.mD[i] = 1 - Math.min(1, this.aD[i])
      for (let py = 0; py < S; py++) {
        const dy = py + 0.5 - c
        for (let px = 0; px < S; px++) {
          const dx = px + 0.5 - c
          const e = Rb - Math.sqrt(dx * dx + dy * dy) + 0.5
          this.edgeA[py * S + px] = e <= 0 ? 0 : e >= 1 ? 255 : Math.round(255 * e)
        }
      }
    }
    // colori già pronti per 256 livelli di fondo/inchiostro (RGBA in un Uint32, little-endian)
    const key = ink.join() + '|' + bg.join()
    if (this.lutKey !== key) {
      for (let k = 0; k < 256; k++) {
        const m = k / 255
        const r = Math.round(ink[0] + (bg[0] - ink[0]) * m), g = Math.round(ink[1] + (bg[1] - ink[1]) * m), b = Math.round(ink[2] + (bg[2] - ink[2]) * m)
        this.lut[k] = (255 << 24) | (b << 16) | (g << 8) | r
      }
      this.lutKey = key
    }
    const { aS, sh } = this
    aS.fill(0)
    const RR = SIDE.map((s) => (s * R * LOOK.size) / Math.sqrt(P))
    const SFT = RR.map((r) => Math.max(1, LOOK.soft * r))
    const RE = SIDE.map((s) => (s * R * LOOK.edgeSize) / Math.sqrt(P))
    const SFE = RE.map((r) => Math.max(1, LOOK.soft * r))
    const norm = (r: number, f: number) => {
      const e = Math.ceil(r + f)
      let sum = 0
      for (let yy = -e; yy <= e; yy++)
        for (let xx = -e; xx <= e; xx++) {
          const v = (r - Math.hypot(xx, yy)) / f + 0.5
          sum += v <= 0 ? 0 : v > 1 ? 1 : v
        }
      return Math.min(1, (P * r * r) / Math.max(1e-6, sum))
    }
    const NM = RR.map((r, k) => norm(r, SFT[k]))
    const NME = RE.map((r, k) => norm(r, SFE[k]))
    const T0 = LOOK.toneMin
    const T1 = 1 - T0
    const EXD = LOOK.extraDist * SIDE[2] * LOOK.size
    const EXTRA = extraFor(S)
    const np = this.np
    for (let n = 0; n < np; n++) {
      const g = gs[n]
      const X = c + x[n] * R
      const Y = c + y[n] * R
      if (eg[n]) continue // i granelli di bordo si disegnano dopo, sopra gli altri
      splatGrain(aS, S, S, X, Y, RR[g], SFT[g], T0 + (T1 * (ga[n] - 0.32)) / 0.5, sh, n * 12, NM[g])
      // granello in più, solo nel disegno, a distanza fissa da quello simulato
      if (hsh(n, 20) < EXTRA) {
        const ea = hsh(n, 30) * 2 * P
        const ed = EXD * (0.6 + 1.4 * hsh(n, 40))
        const eg = (hsh(n, 50) * 4) | 0
        const en = (n * 7 + 13) % np
        splatGrain(aS, S, S, X + Math.cos(ea) * ed * R, Y + Math.sin(ea) * ed * R, RR[eg], SFT[eg], T0 + T1 * hsh(n, 60), sh, en * 12, NM[eg])
      }
    }
    for (let n = 0; n < np; n++) {
      if (!eg[n]) continue
      const g = gs[n]
      splatAdd(aS, S, S, c + x[n] * R, c + y[n] * R, RE[g], SFE[g], (235 / 255) * ga[n], NME[g])
    }
    // il blur sotto mezzo pixel non si vede: si salta (succede alle misure normali dello schermo)
    if (LOOK.blur * RR[1] >= MINBLUR) blurBuf(aS, S, S, LOOK.blur * RR[1], this.tmp)
    // inchiostro sul fondo dentro il piatto, trasparente fuori
    const { u32, mD, edgeA, lut } = this
    const out = this.img.data
    for (let i = 0; i < N; i++) {
      const ea = edgeA[i]
      if (ea === 0) {
        u32[i] = 0
        continue
      }
      const q = aS[i]
      const m = mD[i] * (q >= 1 ? 0 : 1 - q)
      u32[i] = lut[(m * 255 + 0.5) | 0]
      if (ea !== 255) out[i * 4 + 3] = ea
    }
    return this.img
  }
}
