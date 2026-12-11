import { useRef } from 'react'
import { GridLines } from './GridLines'
import { gridVars, useGrid } from './grid'
import { SiteButton } from './SiteButton'
import styles from './Closing.module.css'

/* Frame Figma «Chiusura»: fondo scuro con la griglia, invito finale al centro. Le linee si
   interrompono attorno al riquadro dell'invito, come nel Figma. */
export function Closing() {
  const ref = useRef<HTMLElement>(null)
  const metrics = useGrid(ref)
  return (
    <section ref={ref} className={styles.closing} data-tone="dark" style={gridVars(metrics)}>
      <GridLines metrics={metrics} containerRef={ref} />
      <div className={styles.invite} data-knockout="box">
        <h2 className="t-heading-h1">Own your mind.</h2>
        <p className={`t-body-default ${styles.secondary}`}>5 minutes in the booth. Your profile as you step out.</p>
        <SiteButton to="/book">Book your assessment</SiteButton>
      </div>
    </section>
  )
}
