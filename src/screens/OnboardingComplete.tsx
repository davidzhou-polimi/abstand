import { Button } from '../components/Button'
import { PlateScreen } from '../components/PlateScreen'
import { userProfile } from '../data/payload'
import { PLATES } from '../data/plates'
import styles from './OnboardingComplete.module.css'

/* «Your programme starts today»: la stessa composizione della prima schermata (giro 25, A), col
   piatto della persona nella stessa posizione. */
export function OnboardingComplete() {
  return (
    <PlateScreen
      label="Membership"
      plate={<img src={PLATES[userProfile()]} alt="" />}
      heading={
        <div className={styles.message}>
          <p className="t-caption outline">Membership confirmed</p>
          <h1 className="t-heading-h2 outline">
            Your programme
            <br />
            starts today
          </h1>
        </div>
      }
      action={
        <Button to="/training" tone="inverse">
          Go to your programme
        </Button>
      }
    />
  )
}
