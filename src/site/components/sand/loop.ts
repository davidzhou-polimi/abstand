import { SandEngine, type SandMouse, type SandOpts, type SandTone, type SandValues } from './engine'

/* Ciclo della sabbia, uguale nel worker e (se il browser non ha OffscreenCanvas) nella pagina. */
export type SandMsg =
  | {
      type: 'init'
      canvas?: OffscreenCanvas
      tone: SandTone
      size: number
      still: boolean
      opts?: Partial<SandOpts>
      profile?: SandValues | null
    }
  | { type: 'profile'; profile: SandValues | null }
  | { type: 'mouse'; mouse: SandMouse }
  | { type: 'intro' }
  | { type: 'size'; size: number }
  | { type: 'tone'; tone: SandTone }
  | { type: 'run'; on: boolean }
  | { type: 'pointer'; x: number; y: number; inside: boolean; speed: number }

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

export function createLoop(
  ctx: Ctx,
  tone: SandTone,
  size: number,
  still: boolean,
  onReady: () => void,
  opts?: Partial<SandOpts>,
  profile?: SandValues | null,
) {
  const engine = new SandEngine(tone, opts, profile)
  const canvas = ctx.canvas
  let S = size
  let on = false
  let raf = 0
  let last = 0
  const raf_ = (cb: (t: number) => void) => requestAnimationFrame(cb)
  const resize = (n: number) => {
    S = n
    if (S && canvas.width !== S) {
      canvas.width = S
      canvas.height = S
    }
  }
  resize(size)
  engine.seed()
  if (opts?.intro && !still) engine.startIntro()
  if (S) engine.render(ctx, S)
  onReady()

  const frame = (now: number) => {
    raf = 0
    if (!on) return
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
    last = now
    engine.step(dt)
    if (S) engine.render(ctx, S)
    raf = raf_(frame)
  }

  return {
    handle(m: SandMsg) {
      if (m.type === 'size') {
        resize(m.size)
        if (S) engine.render(ctx, S)
      } else if (m.type === 'tone') {
        engine.setTone(m.tone)
        if (S) engine.render(ctx, S)
      } else if (m.type === 'profile') {
        engine.setProfile(m.profile)
      } else if (m.type === 'mouse') {
        engine.setMouse(m.mouse)
      } else if (m.type === 'intro') {
        if (!still) engine.startIntro()
      } else if (m.type === 'pointer') {
        engine.setPointer(m.x, m.y, m.inside, m.speed)
      } else if (m.type === 'run') {
        on = m.on && !still
        if (on && !raf) {
          last = 0
          raf = raf_(frame)
        }
      }
    },
  }
}
