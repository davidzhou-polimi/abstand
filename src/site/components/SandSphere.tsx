import { useEffect, useRef } from 'react'
import type { SandMouse, SandTone, SandValues } from './sand/engine'
import { createLoop, type SandMsg } from './sand/loop'

/* La sabbia della hero, viva: la versione confermata del Generatore sabbia con i parametri che variano di continuo.
   Il mouse sul piatto è un'emozione che arriva da fuori: smuove la sabbia delle fasce dove passa, poi la sabbia
   torna al suo posto; il nucleo resta sempre fermo, come nella versione confermata. Gira in un worker quando il browser lo permette; si ferma quando la hero
   non si vede; con «riduci movimento» resta un disegno fermo. */
const PLATE_RADIUS = 0.4 // raggio del piatto rispetto al lato del canvas (RD del generatore)

type Props = {
  tone: SandTone
  className?: string
  /** Lato del canvas rispetto al riquadro del piatto: oltre 1 lascia spazio ai granelli che arrivano da fuori. */
  view?: number
  /** I granelli partono sparsi, compaiono e convergono a formare il grafico. */
  intro?: boolean
  mouse?: SandMouse
  /** Profilo da mostrare; null = ciclo lento dei valori. */
  profile?: SandValues | null
}

export function SandSphere({ tone, className, view = 1, intro = false, mouse = 'scatter', profile = null }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const send = useRef<(m: SandMsg) => void>(() => {})
  const first = useRef({ profile, mouse })

  useEffect(() => {
    send.current({ type: 'tone', tone })
  }, [tone])
  useEffect(() => {
    send.current({ type: 'profile', profile })
  }, [profile])
  useEffect(() => {
    send.current({ type: 'mouse', mouse })
  }, [mouse])

  useEffect(() => {
    const box = ref.current
    if (!box) return
    // un canvas nuovo a ogni montaggio: una volta passato al worker non si può riusare
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sizeOf = () => {
      const r = box.getBoundingClientRect()
      return Math.min(view > 1 ? 2400 : 1400, Math.round(r.width * view * Math.min(2, window.devicePixelRatio || 1)))
    }
    const opts = { view, intro, mouse: first.current.mouse }
    const ready = () => {
      box.dataset.ready = 'true'
    }

    let worker: Worker | null = null
    let cv = document.createElement('canvas')
    const mount = () => {
      // il canvas è più grande del riquadro (view) e centrato su di esso
      const off = ((view - 1) / 2) * 100
      cv.style.cssText = `display:block;position:absolute;left:${-off}%;top:${-off}%;width:${view * 100}%;height:${view * 100}%`
      box.appendChild(cv)
    }
    // ripiego: la sabbia gira nella pagina (browser senza OffscreenCanvas o worker non caricato)
    const runHere = () => {
      cv.remove()
      cv = document.createElement('canvas')
      mount()
      const ctx = cv.getContext('2d')
      if (!ctx) return
      const loop = createLoop(ctx, tone, sizeOf(), still, ready, opts, first.current.profile)
      send.current = (m) => loop.handle(m)
      run()
    }
    mount()
    let isReady = false
    try {
      if (!('transferControlToOffscreen' in cv) || typeof Worker === 'undefined') throw new Error('no offscreen')
      worker = new Worker(new URL('./sand/sand.worker.ts', import.meta.url), { type: 'module' })
      const off = cv.transferControlToOffscreen()
      worker.onmessage = (e) => {
        if (e.data?.type === 'ready') {
          isReady = true
          ready()
        }
      }
      worker.onerror = () => {
        if (isReady) return
        worker?.terminate()
        worker = null
        runHere()
      }
      worker.postMessage(
        { type: 'init', canvas: off, tone, size: sizeOf(), still, opts, profile: first.current.profile } satisfies SandMsg,
        [off],
      )
      send.current = (m) => worker?.postMessage(m)
    } catch {
      worker?.terminate()
      worker = null
      queueMicrotask(runHere)
    }

    const ro = new ResizeObserver(() => send.current({ type: 'size', size: sizeOf() }))
    ro.observe(box)

    let visible = true
    const run = () => send.current({ type: 'run', on: visible && !document.hidden })
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      run()
    })
    io.observe(box)
    document.addEventListener('visibilitychange', run)
    run()

    // il mouse si ascolta su tutta la pagina: il canvas sta sotto la griglia e i testi
    let lx = 0
    let ly = 0
    let lt = 0
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      const R = r.width * PLATE_RADIUS
      const x = (e.clientX - (r.left + r.width / 2)) / R
      const y = (e.clientY - (r.top + r.height / 2)) / R
      const inside = x * x + y * y < 1.3
      const now = performance.now()
      const dt = Math.max(0.008, (now - lt) / 1000)
      const speed = lt ? Math.min(20, Math.hypot(x - lx, y - ly) / dt) : 0
      lx = x
      ly = y
      lt = now
      send.current({ type: 'pointer', x, y, inside, speed })
    }
    const onLeave = () => {
      lt = 0
      send.current({ type: 'pointer', x: 9, y: 9, inside: false, speed: 0 })
    }
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
    }

    return () => {
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', run)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      worker?.terminate()
      send.current = () => {}
      cv.remove()
    }
    // il tono cambia con il messaggio 'tone', senza ricreare la sabbia
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={ref} className={className} aria-hidden="true" />
}
