import { AppHeader } from '../components/AppHeader'
import { Button } from '../components/Button'
import created from '../assets/sand/profilo-creato.webp'
import styles from './OnboardingComplete.module.css'

/* Figma: «Onboarding complete · H Griglia alleggerita» (1101:11083): schermata scura
   (color/background/inverse) con l'immagine di sabbia del profilo creato. Senza griglia: la
   griglia sta solo sulle storie del referto e sulla fine della settimana e del modulo
   (David, 21 dic). */
export function OnboardingComplete() {
  return (
    <div className={styles.page} data-tone="dark">
      <AppHeader label="Membership" />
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
