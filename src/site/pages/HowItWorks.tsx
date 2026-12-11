import { Faq } from '../components/Faq'
import { Sketch } from '../components/Sketch'

/* Frame Figma «How it works · v0.1». */
export function HowItWorks() {
  return (
    <main>
      <Sketch name="How it works">{`One assessment. A programme built on it.

01 Assessment – 5 minutes in the booth. We measure how other people’s emotions reach you, without asking you to put them into words.

02 Readout – Scan the code as you step out. You see your profile and what it means for you.

03 Programme – Guided lessons and exercises, 15 minutes a day, built on your readout.

04 Retention – Every three months, a new assessment shows what your programme has changed and sets its next stage.`}</Sketch>
      <Sketch id="what-we-measure" name="What we measure">{`Two boundaries. Four profiles.

Each boundary holds or gives way, so every person reads as one of four profiles. Your readout tells you which one is yours.

Immagine: [i quattro segni dei profili]

Absolute – Your face and your body both hold. What you feel is entirely your own.

Disguised – Your face holds. Your body still takes on what others feel.

Dramatic – Your body holds. Your face still mirrors the people around you.

Exposed – Neither holds. Other people’s emotions move through you freely.

Link: About the assessment`}</Sketch>
      <Faq />
    </main>
  )
}
