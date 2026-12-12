/// <reference lib="webworker" />
import { createLoop, type SandMsg } from './loop'

/* La sabbia gira qui, fuori dalla pagina: lo scorrimento e i clic restano leggeri anche mentre si muove. */
let loop: ReturnType<typeof createLoop> | null = null

self.onmessage = (e: MessageEvent<SandMsg>) => {
  const m = e.data
  if (m.type === 'init' && m.canvas) {
    const ctx = m.canvas.getContext('2d')
    if (!ctx) return
    loop = createLoop(
      ctx,
      m.tone,
      m.size,
      m.still,
      () => (self as unknown as Worker).postMessage({ type: 'ready' }),
      m.opts,
      m.profile,
    )
    return
  }
  loop?.handle(m)
}
