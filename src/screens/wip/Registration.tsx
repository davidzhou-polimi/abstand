import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AppHeader } from '../../components/AppHeader'
import { Button } from '../../components/Button'
import { ConsentCheckbox } from '../../components/ConsentCheckbox'
import { FormInput } from '../../components/FormInput'
import { ProfileRings } from '../../components/ProfileRings'
import { cabinResult } from '../../data/payload'
import { PROFILES, type ProfileId } from '../../data/profiles'
import { Back } from './glyphs'
import { Cover } from './Cover'
import plate from '../../assets/sand/piatto-test.png'
import s from './Registration.module.css'

/* Schermata WIP: registrazione in tre passi (decisore componenti, pagina 4, con le scelte di
   David del 17 dic): 1 Tu, col referto della cabina già collegato; 2 Medical history; 3
   Agreements. Campi, opzioni e caselle sono i componenti di oggi. David (21 dic): i tre testi
   del referto collegato più distanziati; sotto Medical history niente Statement, un Body. */
const QUESTIONS = [
  'Have you had Botox or other facial injections in the last four months?',
  'Do you take medication that affects your heart rate or sweating, such as beta blockers?',
  'Are you being treated for a mental health condition?',
]
const CONSENTS = [
  <>
    I have read and accept the <u>Terms of Membership</u> and the <u>Privacy Policy</u>.
  </>,
  <>I consent to Abstand using my face and skin measurements, and my answers, to run my programme.</>,
  <>I agree to follow a programme designed to reduce how much other people’s emotions affect me.</>,
  <>I understand that, as my boundaries hold, the way I respond to the people close to me may change.</>,
]

export function Registration() {
  const navigate = useNavigate()
  const [q, setQ] = useSearchParams()
  const step = Math.min(3, Math.max(1, Number(q.get('s') ?? '1')))
  const go = (n: number) => setQ({ s: String(n) })
  const reg = localStorage.getItem('mock-reg')
  const result = cabinResult()
  const profile: ProfileId = result?.profile ?? 4
  const reportNo = result?.report.number ?? '1539'
  const [f, setF] = useState({ first: '', last: '', birth: '', email: '', phone: '' })
  const [answers, setAnswers] = useState<(boolean | null)[]>([null, null, null])
  const [agreed, setAgreed] = useState([false, false, false, false, false])
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (step < 3) go(step + 1)
    else navigate('/program')
  }

  return (
    <div className={s.page}>
      <AppHeader
        label="Membership"
        lead={
          step > 1 ? (
            <button type="button" aria-label="Back" onClick={() => go(step - 1)} className={s.back}>
              <Back />
            </button>
          ) : undefined
        }
      />
      {/* Intestazione (David, 21 dic: «ha potenziale, va fatto meglio», «tre scritte troppo
         attaccate»). Prova: localStorage mock-reg = a (copertina col tuo piatto) | b (scheda come
         una riga della lista); senza, com'è oggi. */}
      {step === 1 && reg === 'a' && (
        <Cover src={plate} tone="dark">
          <div className={`${s.steps} t-label-small`}>
            <span className={s.dots}>
              {[1, 2, 3].map((n) => (
                <i key={n} className={n <= step ? s.on : ''} />
              ))}
            </span>
            Step {step} of 3
          </div>
          <h1 className="t-heading-h2">Become a member</h1>
          <p className={`t-body-default ${s.sec} ${s.coverMeta}`}>
            {PROFILES[profile].name}, assessed today.
            <br />
            Resonance report No.&nbsp;{reportNo}.
          </p>
        </Cover>
      )}
      <form className={`${s.screen} ${reg === 'a' && step === 1 ? s.screenA : ''}`} onSubmit={submit}>
        {!(step === 1 && reg === 'a') && (
        <div className={s.titlebox}>
          <div className={`${s.steps} t-label-small`}>
            <span className={s.dots}>
              {[1, 2, 3].map((n) => (
                <i key={n} className={n <= step ? s.on : ''} />
              ))}
            </span>
            Step {step} of 3
          </div>
          <h1 className="t-heading-h2">{['Become a member', 'Medical history', 'Agreements'][step - 1]}</h1>
          {step === 2 && (
            <p className={`t-body-default ${s.sec}`}>
              Some treatments change how your face and body respond. We take them into account in your programme and at your next&nbsp;assessment.
            </p>
          )}
        </div>
        )}

        {step === 1 && (
          <>
            {reg === 'b' && (
              <div className={s.card}>
                <span className={s.cardIcon}><ProfileRings profile={profile} size={32} /></span>
                <span className={s.cardText}>
                  <span className={`t-overline ${s.sec} ${s.meta}`}>
                    <span>Resonance report</span>
                    <span>No. {reportNo}</span>
                  </span>
                  <span className="t-heading-h6">{PROFILES[profile].name}</span>
                </span>
                <span className={`t-label-small ${s.sec}`}>Today</span>
              </div>
            )}
            {!reg && (
            <div className={s.linked}>
              <div className={s.linkedText}>
                <p className={`t-overline ${s.sec} ${s.meta}`}>
                  <span>Resonance report</span>
                  <span>No. {reportNo}</span>
                </p>
                <p className="t-heading-h4">{PROFILES[profile].name}</p>
                <p className={`t-label-small ${s.sec}`}>Assessed today at the centre</p>
              </div>
              <ProfileRings profile={profile} size={56} />
            </div>
            )}
            <div className={s.fields}>
              <FormInput label="First name" name="first-name" autoComplete="given-name" value={f.first} onChange={set('first')} />
              <FormInput label="Last name" name="last-name" autoComplete="family-name" value={f.last} onChange={set('last')} />
              <FormInput label="Date of birth" name="birth" autoComplete="bday" placeholder="DD / MM / YYYY" value={f.birth} onChange={set('birth')} />
              <FormInput label="Email" name="email" type="email" autoComplete="email" value={f.email} onChange={set('email')} hint="You sign in with a link we send here. No password." />
              <FormInput label="Mobile number" note="(optional)" name="phone" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} hint="For reminders of your next assessment." />
            </div>
          </>
        )}

        {step === 2 && (
          <div className={s.qs}>
            {QUESTIONS.map((question, i) => (
              <div key={question} className={s.q}>
                <p className="t-body-default">{question}</p>
                <div className={`${s.yn} t-label-default`}>
                  {[true, false].map((v) => (
                    <button
                      key={String(v)}
                      type="button"
                      className={`${s.opt} ${answers[i] === v ? s.optOn : ''}`}
                      onClick={() => setAnswers((a) => a.map((x, k) => (k === i ? v : x)))}
                    >
                      {v ? 'Yes' : 'No'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className={s.consents}>
            {CONSENTS.map((c, i) => (
              <ConsentCheckbox key={i} checked={agreed[i]} onChange={(v) => setAgreed((a) => a.map((x, k) => (k === i ? v : x)))}>
                {c}
              </ConsentCheckbox>
            ))}
            <p className={`t-overline ${s.sec} ${s.group}`}>Optional</p>
            <ConsentCheckbox checked={agreed[4]} onChange={(v) => setAgreed((a) => a.map((x, k) => (k === 4 ? v : x)))}>
              Abstand may use my anonymised results in its research.
            </ConsentCheckbox>
          </div>
        )}

        <div className={s.end}>
          {step === 3 && <p className={`t-caption ${s.sec}`}>You can withdraw your consent at any time from your membership.</p>}
          <Button type="submit">{step === 3 ? 'Confirm membership' : 'Continue'}</Button>
        </div>
      </form>
    </div>
  )
}
