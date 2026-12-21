import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { ModuleRings, ProfileRingsSmall } from '../components/PathIcons'
import { Player } from '../components/Player'
import { userProfile } from '../data/payload'
import { PROFILES, type ProfileId } from '../data/profiles'
import { moduleSummary, userPath } from '../data/training'
import { introVideo } from '../data/videos'
import styles from './PersonalizedProgram.module.css'

/* «Your Absolute programme», A «la linea» (decisore «Settimana del programma», giro 23, scelta di
   David 21 dic 23:26): il percorso dal profilo di oggi ad Absolute su una linea verticale, con le
   icone allineate ai titoli. I testi di Exposed e Absolute sono quelli del mock; Disguised e
   Dramatic hanno un modulo solo prima di Core e seguono la stessa frase con un mese. */
const TODAY: Record<ProfileId, string> = {
  1: 'Both your boundaries hold.',
  2: 'Your face holds, your body gives way.',
  3: 'Your body holds, your face gives way.',
  4: 'Both your boundaries give way.',
}

const LEAD: Record<ProfileId, string> = {
  1: 'Both your boundaries hold. With Core, you train them so they keep holding.',
  2: 'One month of training for your body. Then Core, so that both boundaries keep holding.',
  3: 'One month of training for your face. Then Core, so that both boundaries keep holding.',
  4: 'Two months of training, one boundary at a time. Then Core, so that both keep holding.',
}

type Step = { label: string; title: string; text: string; meta?: string; icon: ReactNode }

export function PersonalizedProgram() {
  const navigate = useNavigate()
  const id = userProfile()
  const { name } = PROFILES[id]
  const start = id === 1
  const steps: Step[] = [
    { label: 'Today', title: name, text: TODAY[id], icon: start ? <ModuleRings name="absolute" /> : <ProfileRingsSmall profile={id} /> },
    ...userPath().map((module, i) => ({
      label: start ? 'From today' : module.maintenance ? `From month ${i + 1}` : `Month ${i + 1}`,
      title: module.title,
      text: module.promise,
      meta: moduleSummary(module),
      icon: <ModuleRings name={module.id} />,
    })),
    start
      ? {
          label: 'Every three months',
          title: 'Assessment',
          text: 'At the centre, the Assessment measures whether both boundaries still hold.',
          icon: <ModuleRings name="absolute" />,
        }
      : {
          label: 'After three months',
          title: 'Absolute',
          text: 'The Assessment at the centre measures whether both boundaries hold. You come back every three months.',
          icon: <ModuleRings name="absolute" />,
        },
  ]

  return (
    <div className={styles.page}>
      <AppHeader label="Your programme" />
      <main className={styles.screen}>
        <div className={styles.top}>
          <h1 className="t-heading-h2">{start ? 'Stay Absolute' : `From ${name} to Absolute`}</h1>
          <p className={`${styles.secondary} t-body-default`}>{LEAD[id]}</p>
        </div>
        {/* Video introduttivo del profilo. Alla fine si passa all'attivazione del programma, come
            con «Accept your programme» (David, 17 dic). */}
        <Player video={introVideo()} label="Intro video" rounded onEnded={() => navigate('/program/active')} />
        <ol className={styles.path}>
          {steps.map((step) => (
            <li key={step.label} className={styles.step}>
              <span className={styles.icon}>{step.icon}</span>
              <p className={`${styles.secondary} t-overline`}>{step.label}</p>
              <h2 className={`${styles.title} t-heading-h5`}>{step.title}</h2>
              <p className={`${styles.text} ${styles.secondary} t-body-small`}>{step.text}</p>
              {step.meta && <p className={`${styles.text} ${styles.secondary} t-label-small`}>{step.meta}</p>}
            </li>
          ))}
        </ol>
        <div className={styles.end}>
          <Button to="/program/active">Accept your programme</Button>
        </div>
      </main>
    </div>
  )
}
