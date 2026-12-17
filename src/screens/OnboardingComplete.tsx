import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import { WebGrid } from '../components/WebGrid'
import created from '../assets/sand/profilo-creato.webp'
import styles from './OnboardingComplete.module.css'

/* Figma: «Onboarding complete · H Griglia alleggerita» (1101:11083): schermata scura
   (color/background/inverse) con la griglia scura, l'immagine di sabbia del profilo creato
   e i testi con la maschera del colore del fondo. */
export function OnboardingComplete() {
  return (
    <div className={styles.page} data-tone="dark">
      <WebGrid />
      <AppHeader label="Membership" inset="grid" />
      <main className={styles.screen}>
        <div className={styles.message}>
          <img src={created} alt="" width={736} height={727} className={styles.image} />
          <p className="t-caption">
            <span className="mask">Membership confirmed</span>
          </p>
          <h1 className="t-heading-h2">
            <span className="mask">
              Your programme
              <br />
              starts today
            </span>
          </h1>
        </div>
        <Button to="/training" tone="inverse">
          Go to your programme
        </Button>
      </main>
    </div>
  )
}
