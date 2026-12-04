import styles from './Sketch.module.css'

/* Sezioni «· abbozzo» del Figma: il layout non è ancora deciso, quindi c'è solo il contenuto,
   centrato, con il nome della sezione sopra. Il testo è quello del Figma, a capo compresi. */
export function Sketch({ id, name, children }: { id?: string; name: string; children: string }) {
  return (
    <section id={id} className={styles.sketch}>
      <h2 className="t-heading-h4">{name}</h2>
      <p className={`t-body-default ${styles.content}`}>{children}</p>
    </section>
  )
}
