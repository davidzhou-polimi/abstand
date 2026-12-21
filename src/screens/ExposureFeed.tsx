import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router'
import { BottomNav } from '../components/BottomNav'
import { Icon } from '../components/Icon'
import { DAILY_SECONDS, EXPOSURE_DAY, FEED, WATCHED_BEFORE, exposureSeen, mmss } from '../data/exposure'
import { demo } from '../data/programme'
import styles from './ExposureFeed.module.css'

/* Feed di Exposure (decisore feed, giri 10–12): video verticali a tutto schermo, si scorre in
   verticale come TikTok. In alto niente testo (il nome è nel menu), solo una sfumatura leggera
   per la barra di stato; in basso una sfumatura sola copre didascalia, barra e menu (niente
   maschere). La barra è la durata del video in corso; il tempo che manca a oggi è nel testo.
   Dopo quindici minuti scende un avviso in alto che sparisce da solo.
   Demo: ogni video è un suo fotogramma fermo e la barra avanza da sola. */
export function ExposureFeed() {
  const [active, setActive] = useState(0)
  const [toast, setToast] = useState<'hidden' | 'shown' | 'gone'>('hidden')
  const refs = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index))
        }
      },
      { threshold: 0.6 },
    )
    refs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const watched = WATCHED_BEFORE + FEED.slice(0, active).reduce((sum, clip) => sum + clip.seconds, 0)
  const done = watched >= DAILY_SECONDS

  /* Demo del programma (WIP): raggiunti i quindici minuti, oggi conta come giorno di Exposure. */
  useEffect(() => {
    if (done) demo.markExposureToday()
  }, [done])

  useEffect(() => {
    if (done && toast === 'hidden') {
      setToast('shown')
      const timer = window.setTimeout(() => setToast('gone'), 4000)
      return () => window.clearTimeout(timer)
    }
  }, [done, toast])

  if (!exposureSeen()) return <Navigate to="/exposure" replace />

  return (
    <div className={styles.page} data-tone="dark">
      <main className={styles.feed}>
        {FEED.map((clip, index) => {
          const before = WATCHED_BEFORE + FEED.slice(0, index).reduce((sum, c) => sum + c.seconds, 0)
          const left = DAILY_SECONDS - before
          return (
            <section
              key={index}
              ref={(el) => {
                refs.current[index] = el
              }}
              data-index={index}
              className={styles.clip}
              aria-label={`${clip.emotion}, ${mmss(clip.seconds)}`}
            >
              <img src={clip.frame} alt="" className={styles.frame} loading={index < 2 ? 'eager' : 'lazy'} />
              <div className={styles.caption}>
                <p className="t-heading-h5">{clip.emotion}</p>
                <p className={`${styles.meta} t-label-small`}>
                  <span>
                    Day {EXPOSURE_DAY.day} of {EXPOSURE_DAY.of}
                  </span>
                  {left > 0 && <span>{mmss(left)} left today</span>}
                </p>
              </div>
            </section>
          )
        })}
      </main>
      <span className={styles.scrimTop} aria-hidden="true" />
      <span className={styles.scrimBottom} aria-hidden="true" />
      <div className={styles.bar} aria-hidden="true">
        <i key={active} style={{ animationDuration: `${FEED[active].seconds}s` }} />
      </div>
      {toast === 'shown' && (
        <div className={styles.toast} role="status">
          <Icon name="check" />
          <div>
            <p className="t-label-default">Done for today</p>
            <p className={`${styles.toastNote} t-label-small`}>Every minute you add trains your boundaries further.</p>
          </div>
        </div>
      )}
      <BottomNav active="exposure" tone="video" />
    </div>
  )
}
