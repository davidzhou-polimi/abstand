/* MOCK (24 dic 2026, non online): dal sondaggio all'elenco delle lezioni. Le schermate sono quelle
   vere; qui cambia solo cosa succede quando finisci. La versione è in <html data-flusso>:
   oggi    com'è online: il pulsante porta all'Exposure di oggi
   chiude  il sondaggio a tutto schermo scende e sotto c'è l'elenco
   foglio  il sondaggio è un foglio sopra l'elenco
   data-ferma: niente dimostrazione automatica (per gli scatti). */
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router'
import '../styles/fonts.css'
import '../styles/tokens.css'
import '../styles/typography.css'
import '../styles/base.css'
import '../styles/app.css'
import { watchScreenGrid } from '../components/screenGrid'
import { demoPreset, markLessonToday } from '../data/programme'
import { ExposureIntro } from '../screens/ExposureIntro'
import { LessonEnd } from '../screens/wip/LessonEnd'
import { Programme } from '../screens/wip/Programme'
import s from './flusso.module.css'

const html = document.documentElement
const kind = html.dataset.flusso ?? 'chiude'
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function Flow() {
  const [stage, setStage] = useState<'open' | 'closing' | 'closed'>('open')
  const close = async () => {
    setStage('closing')
    await wait(360)
    setStage('closed')
    await wait(200)
    html.dataset.arrivo = 'dopo'
  }
  return (
    <>
      <div inert={stage !== 'closed'}>
        <Programme />
      </div>
      {stage !== 'closed' && (
        <div className={`${s.layer} ${kind === 'foglio' ? s.sheet : s.full} ${stage === 'closing' ? s.closing : ''}`}>
          <div className={s.panel}>
            <LessonEnd sheet={kind === 'foglio'} onClose={close} />
          </div>
        </div>
      )}
    </>
  )
}

/* La dimostrazione: due risposte, poi il pulsante. Si ferma se tocchi tu. */
function useDemo() {
  const off = useRef(false)
  useEffect(() => {
    if (html.dataset.ferma !== undefined) return
    const stop = (e: Event) => { if (e.isTrusted) off.current = true }
    addEventListener('pointerdown', stop, true)
    const tap = async (text: string) => {
      if (off.current) return
      const b = [...document.querySelectorAll('button, a')].find((x) => x.textContent === text) as HTMLElement | undefined
      if (!b) return
      const r = b.getBoundingClientRect()
      const dot = document.createElement('i')
      dot.className = s.tap
      dot.style.left = `${r.left + r.width / 2}px`
      dot.style.top = `${r.top + r.height / 2}px`
      document.body.append(dot)
      await wait(260)
      if (!off.current) b.click()
      await wait(300)
      dot.remove()
    }
    ;(async () => {
      await wait(1600)
      await tap('Clear')
      await wait(500)
      await tap('Ready')
      await wait(900)
      await tap(kind === 'oggi' ? 'Next: today’s Exposure' : 'Send answers')
    })()
    return () => removeEventListener('pointerdown', stop, true)
  }, [])
}

function Mock() {
  useDemo()
  if (kind === 'oggi')
    return (
      <MemoryRouter initialEntries={['/training/video/01/complete']}>
        <Routes>
          <Route path="/training/video/:number/complete" element={<LessonEnd />} />
          <Route path="/exposure" element={<ExposureIntro />} />
          <Route path="*" element={<Programme />} />
        </Routes>
      </MemoryRouter>
    )
  return (
    <MemoryRouter initialEntries={['/training/video/01/complete']}>
      <Routes>
        <Route path="/training/video/:number/complete" element={<Flow />} />
        <Route path="*" element={<Programme />} />
      </Routes>
    </MemoryRouter>
  )
}

sessionStorage.clear()
demoPreset('start')
if (html.dataset.seconda !== undefined) demoPreset('w1')
else markLessonToday('01')
html.dataset.arrivo = 'prima'
watchScreenGrid()
createRoot(document.getElementById('root')!).render(<Mock />)
