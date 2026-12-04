import { useEffect, useRef } from 'react'
import { SandEngine, type SandTone } from './sand/engine'

/* La sabbia della hero, viva: il renderer del Generatore sabbia (Sabbia clinica) con i parametri
   che variano di continuo. Si ferma quando la hero non è visibile; con «riduci movimento» resta
   un disegno fermo. */
export function SandSphere({ tone, className }: { tone: SandTone; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<SandEngine | null>(null)

  useEffect(() => {
    engineRef.current?.setTone(tone)
  }, [tone])

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const engine = new SandEngine(tone)
    engineRef.current = engine
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')

    let S = 0
    const measure = () => {
      const r = cv.getBoundingClientRect()
      // al massimo 2× e al massimo 1400 px di lato: oltre il costo sale senza che si veda
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      S = Math.min(1400, Math.round(r.width * dpr))
      if (S && cv.width !== S) cv.width = cv.height = S
    }
    measure()
    const ro = new ResizeObserver(() => {
      measure()
      if (S && (still.matches || !running)) engine.render(ctx, S)
    })
    ro.observe(cv)

    let visible = true
    let running = false
    let raf = 0
    let last = 0
    let warm = 0
    const WARM_STEPS = 240 // passi di deposito prima di mostrare, divisi su più fotogrammi

    const frame = (now: number) => {
      raf = 0
      if (warm < WARM_STEPS) {
        engine.settle(30)
        warm += 30
        if (warm >= WARM_STEPS) {
          engine.render(ctx, S)
          cv.dataset.ready = 'true'
        }
        last = now
      } else {
        const dt = Math.min(0.1, (now - last) / 1000)
        last = now
        engine.step(dt)
        if (S) engine.render(ctx, S)
      }
      schedule()
    }
    const schedule = () => {
      running = visible && !document.hidden && (!still.matches || warm < WARM_STEPS)
      if (running && !raf) raf = requestAnimationFrame(frame)
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      schedule()
    })
    io.observe(cv)
    const onVis = () => {
      last = performance.now()
      schedule()
    }
    document.addEventListener('visibilitychange', onVis)
    still.addEventListener('change', onVis)
    schedule()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      still.removeEventListener('change', onVis)
      engineRef.current = null
    }
    // il tono cambia con setTone, senza ricreare la sabbia
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
