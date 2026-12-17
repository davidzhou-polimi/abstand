import { Faq } from '../components/Faq'
import { Sketch } from '../components/Sketch'

/* Frame Figma «How it works · v0.1». */
export function HowItWorks() {
  return (
    <main>
      <Sketch name="How it works">{`One assessment. A programme built on it.

01 Assessment – In the booth you watch a sequence of short videos. A camera reads your face, a sensor reads your skin. About 5 minutes.

02 Report – Scan the code as you step out. Your report shows where you resonate, where you hold, and your profile.

03 Programme – Guided video lessons and exercises, 15 minutes a day, built on what your report shows.

04 Back every 3 months – A new assessment measures what has changed and sets the next stage of your programme.`}</Sketch>
      <Sketch id="what-we-measure" name="What we measure">{`Two boundaries. Four profiles.

Each boundary holds or gives way, so every person reads as one of four profiles. Your report tells you which one is yours.

Immagine: [i quattro segni dei profili]

Absolute – Face and body both hold. What you feel is entirely your own.

Disguised – Your face already belongs to you. Your body still belongs to everyone else.

Dramatic – Your body keeps its own rhythm. Your face still mirrors the people around you.

Exposed – Both boundaries give way. Other people’s emotions move through you freely.

Link: About the assessment`}</Sketch>
      <Faq />
    </main>
  )
}
