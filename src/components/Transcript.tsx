import { useEffect, useMemo, useRef } from 'react'
import { phrases, useCues } from './captions'
import styles from './Transcript.module.css'

/* Trascrizione della lezione, dalla vecchia schermata «Player and subtitles» (Figma, righe A–H):
   la frase che si sente è piena, le altre in secondo piano. Segue il video da sola; se si scorre
   a mano si ferma per qualche secondo. Toccando una frase il video va lì. */
type Props = { src: string; time: number; onPick: (seconds: number) => void }

const HANDS_OFF = 4000

export function Transcript({ src, time, onPick }: Props) {
  const cues = useCues(src)
  const all = useMemo(() => phrases(cues), [cues])
  const list = useRef<HTMLOListElement>(null)
  const touched = useRef(0)
  const now = all.filter((phrase) => time >= phrase.start).length - 1

  useEffect(() => {
    const root = document.getElementById('root')
    const touch = () => (touched.current = Date.now())
    root?.addEventListener('touchmove', touch, { passive: true })
    root?.addEventListener('wheel', touch, { passive: true })
    return () => {
      root?.removeEventListener('touchmove', touch)
      root?.removeEventListener('wheel', touch)
    }
  }, [])

  useEffect(() => {
    if (now < 0 || Date.now() - touched.current < HANDS_OFF) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.current?.children[now]?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
  }, [now])

  return (
    <section aria-label="Transcript">
      <div className={`${styles.head} t-overline`}>
        <h2 className="t-overline">Transcript</h2>
        <span>English</span>
      </div>
      <ol ref={list} className={styles.list}>
        {all.map((phrase, i) => (
          <li key={phrase.start}>
            <button type="button" className={`${styles.phrase} t-heading-h5`} aria-current={i === now || undefined} onClick={() => onPick(phrase.start)}>
              {phrase.text}
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
