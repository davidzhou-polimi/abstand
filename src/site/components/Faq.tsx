import shared from './LabelledSection.module.css'
import { TextLink } from './TextLink'
import styles from './Faq.module.css'

/* Frame Figma «FAQ» (How it works) con le istanze «Sito / Domanda FAQ». */
const questions = [
  {
    q: 'How long does the assessment take?',
    a: 'About 5 minutes in the booth, at our centre in Zürich. Your report is ready as soon as you step out.',
  },
  {
    q: 'Do I have to talk about how I feel?',
    a: 'No. We read what your face and body show. You never have to find the right words.',
  },
  {
    q: 'How often do I come back?',
    a: 'Every three months, for a new assessment. Each one sets the next stage of your programme.',
  },
]

export function Faq() {
  return (
    <section id="faq" className={`${shared.section} ${styles.faq}`}>
      <p className={`t-overline ${shared.label} ${styles.label}`}>FAQ</p>
      <div className={styles.content}>
        <h2 className="t-heading-h2">Frequently asked questions</h2>
        <dl className={styles.list}>
          {questions.map(({ q, a }) => (
            <div key={q} className={styles.item}>
              <dt className="t-heading-h5">{q}</dt>
              <dd className={`t-body-small ${styles.answer}`}>{a}</dd>
            </div>
          ))}
        </dl>
        <TextLink to="/how-it-works#faq">All questions</TextLink>
      </div>
    </section>
  )
}
