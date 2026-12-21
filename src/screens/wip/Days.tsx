import { DAYS, DAY_NAMES } from '../../data/programme'
import s from './Days.module.css'

/* Giorni di Exposure, un solo componente in lista, Core e chiusura (David, 21 dic: il
   tratteggio no, «un tracciato molto leggero»). Fatto = filo leggero e lettera piena,
   oggi = filo pieno, gli altri = filo sottilissimo e lettera spenta. */
type Props = { done: number[]; today?: number | null; size?: 24 | 28; tone?: 'light' | 'dark' }

export function Days({ done, today = null, size = 24, tone = 'light' }: Props) {
  return (
    <span className={`${s.days} ${tone === 'dark' ? s.dark : ''} t-label-small`} aria-label={`${done.length} of 5 days`}>
      {DAYS.map((d, i) => (
        <i
          key={i}
          style={{ width: size, height: size }}
          className={done.includes(i) ? s.on : i === today ? s.now : ''}
          title={DAY_NAMES[i]}
        >
          {d}
        </i>
      ))}
    </span>
  )
}
