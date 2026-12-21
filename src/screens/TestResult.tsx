import { Button } from '../components/Button'
import { PlateScreen } from '../components/PlateScreen'
import { SandPlate } from '../components/SandPlate'
import { userProfile } from '../data/payload'
import { PLATES } from '../data/plates'
import { PROFILES } from '../data/profiles'
import styles from './TestResult.module.css'

/* Prima schermata, quella che apre il QR della cabina: il piatto del profilo, il nome e cosa vuol
   dire (giro 25, composizione A). */
export function TestResult() {
  const id = userProfile()
  const profile = PROFILES[id]
  return (
    <PlateScreen
      label="Your profile"
      plate={<SandPlate src={PLATES[id]} />}
      heading={
        <div className={styles.heading}>
          <p className="t-caption outline">You are</p>
          <h1 className="t-heading-h2 outline">{profile.name}</h1>
        </div>
      }
      text={<p className={`${styles.description} t-body-default outline`}>{profile.description}</p>}
      action={
        <Button to="/report" tone="inverse">
          View your Resonance report
        </Button>
      }
    />
  )
}
