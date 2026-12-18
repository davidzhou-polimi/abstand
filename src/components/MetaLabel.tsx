/* Etichetta a più parti («LESSON 02», «15 MIN») separate dallo spazio, senza «·»
   (David, 17 dic: il pallino era usato troppo). Spazio = token space/12. */
export function MetaLabel({ text }: { text: string }) {
  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', columnGap: 'var(--space-12)' }}>
      {text.split(' · ').map((part) => (
        <span key={part}>{part}</span>
      ))}
    </span>
  )
}
