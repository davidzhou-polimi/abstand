import { useRef } from 'react'
import { GridLines } from './GridLines'
import { SandSphere } from './SandSphere'
import { gridVars, useGrid } from './grid'
import { SiteButton } from './SiteButton'
import styles from './Hero.module.css'

/* Frame Figma «Hero · E · chiara, testi a sinistra, sfera a destra» (e la versione scura).
   La promessa occupa le prime quattro colonne e tutte le righe tranne l'ultima;
   la riga di fiducia sta nell'ultima riga. La sfera è la sabbia viva (renderer del
   Generatore sabbia), sotto la griglia. */
/* sand=false: la sabbia non sta nella hero ma nel livello fisso di SandStage, che la tiene ferma anche
   mentre scorrono i profili; la hero allora è trasparente e lascia vedere il piatto sotto la griglia. */
export function Hero({ tone = 'light', sand = true }: { tone?: 'light' | 'dark'; sand?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const metrics = useGrid(ref)

  return (
    <section
      ref={ref}
      className={`${styles.hero} ${sand ? '' : styles.clear}`}
      data-tone={tone}
      style={gridVars(metrics)}
    >
      {sand && <SandSphere className={styles.sphere} tone={tone} />}
      <GridLines metrics={metrics} containerRef={ref} />

      <div className={styles.promise}>
        <p className={`t-overline ${styles.secondary}`} data-knockout="text">
          Abstand Center for Cognitive Development · Zürich
        </p>
        <h1 className="t-display" data-knockout="text">
          Own your mind.
        </h1>
        <p className="t-heading-h4" data-knockout="text">
          Not to feel less. To feel only what is yours.
        </p>
        <p className={`t-body-default ${styles.secondary} ${styles.body}`} data-knockout="text">
          One assessment measures how other people’s emotions reach you. A personal programme builds the
          boundaries you are missing.
        </p>
        <div className={styles.actions} data-knockout="box">
          <SiteButton to="/book">Book your assessment</SiteButton>
          <SiteButton to="/how-it-works" variant="outline">
            How it works
          </SiteButton>
        </div>
      </div>

      <div className={styles.trust}>
        <p className="t-label-large" data-knockout="text">
          Trusted by 12,000 members since 1992.
        </p>
        <p className={`t-body-small ${styles.secondary}`} data-knockout="text">
          “For the first time in years, I know which feelings are mine.” – [Lena], 41, member since 2024
        </p>
      </div>
    </section>
  )
}
