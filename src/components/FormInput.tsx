import styles from './FormInput.module.css'

/* «Modulo / Campo»: etichetta Label/Small fuori dal riquadro, sopra; testo scritto Body/Default. */
type Props = {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'tel'
  autoComplete?: string
  placeholder?: string
  /** Riga di aiuto sotto il campo (Caption, secondario). */
  hint?: string
  /** Parte dell'etichetta in secondario, es. «(optional)». */
  note?: string
}

export function FormInput({ label, name, value, onChange, type = 'text', autoComplete, placeholder, hint, note }: Props) {
  const id = `field-${name}`
  return (
    <label htmlFor={id} className={styles.field}>
      <span className={`${styles.label} t-label-small`}>
        {label}
        {note && <span className={styles.note}> {note}</span>}
      </span>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${styles.input} t-body-default`}
      />
      {hint && <span className={`${styles.note} t-caption`}>{hint}</span>}
    </label>
  )
}
