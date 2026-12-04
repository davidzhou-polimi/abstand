import shared from './LabelledSection.module.css'
import styles from './PressStrip.module.css'

/* Frame Figma «Stampa»: etichetta AS FEATURED IN e cinque istanze «Sito / Testata». */
const publications = ['[Publication]', '[Publication]', '[Publication]', '[Publication]', '[Publication]']

export function PressStrip() {
  return (
    <section id="press" className={`${shared.section} ${styles.press}`} aria-label="As featured in">
      <p className={`t-overline ${shared.label}`}>As featured in</p>
      <ul className={styles.list}>
        {publications.map((p, i) => (
          <li key={i} className="t-heading-h5">
            {p}
          </li>
        ))}
      </ul>
      <span aria-hidden="true" />
    </section>
  )
}
