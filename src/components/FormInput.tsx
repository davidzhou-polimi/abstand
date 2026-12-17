import styles from './FormInput.module.css'

/* «Modulo / Campo»: etichetta Label/Small fuori dal riquadro, sopra; testo scritto Body/Default. */
type Props = {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email'
  autoComplete?: string
}

export function FormInput({ label, name, value, onChange, type = 'text', autoComplete }: Props) {
  const id = `field-${name}`
  return (
    <label htmlFor={id} className={styles.field}>
      <span className={`${styles.label} t-label-small`}>{label}</span>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className={`${styles.input} t-body-default`}
      />
    </label>
  )
}
