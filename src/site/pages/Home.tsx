import { Closing } from '../components/Closing'
import { Hero } from '../components/Hero'
import { PressStrip } from '../components/PressStrip'
import { Sketch } from '../components/Sketch'

/* Frame Figma «Home · v0.1». Hero E scura (testi a sinistra, sabbia viva a destra), poi le sezioni
   ancora in abbozzo con il loro testo, la striscia stampa e la chiusura scura. */
export function Home({ heroTone = 'dark' }: { heroTone?: 'light' | 'dark' }) {
  return (
    <main>
      <Hero tone={heroTone} />
      <Sketch id="vision" name="Our vision">{`A world where what you feel is your own.

Short text: a colleague’s tension, a partner’s worry, a friend’s fear reach us before we choose them. We are building a world where they stop at your boundaries, and every feeling you carry is one you chose.

Scroll: three scenes from one day change as you scroll – breakfast with a partner who slept badly, a difficult meeting, dinner with family. In each one the person stays steady.

Link: Read our mission`}</Sketch>
      <Sketch id="stories" name="Member stories">{`Members, in their own words.

Lena, 41, architect · Disguised → Absolute · 9 months
“My face never gave anything away. Now my body doesn’t either.”

Marc, 36, emergency physician · Exposed → Dramatic · 9 months
“I still see every patient’s fear. I no longer carry it home.”

Sofia, 29, teacher · Dramatic → Absolute · 9 months
“Thirty faces a day used to show on mine. Now mine stays my own.”

Link: Read more stories`}</Sketch>
      <Sketch id="outcomes" name="Results">{`Measured, not reported.

Every member returns to the booth every three months. These figures come from those assessments, not from questionnaires.

81% – Steadier boundaries three months in

2 in 3 – One more boundary that holds within a year

−46% – Less skin response to other people’s distress

Abstand member data, assessments 2023–2025 (n=3,412). Each reading compared with the member’s first assessment.`}</Sketch>
      <Sketch id="how-it-starts" name="How it starts">{`One assessment. A programme built on it.

Three steps in one row:
Assessment – 5 minutes in the booth show how other people’s emotions reach you.
Readout – scan the code as you step out and your profile is on your phone.
Programme – 15 minutes a day, built on your readout.

Link: See how it works`}</Sketch>
      <Sketch id="research" name="Our research">{`Built on three decades of research.

Three figures:
48 peer-reviewed studies
210,000 assessments since 1992
14 scientists on our board.

Scientific board: photo, name and field of three members.

The press strip follows right below.

Link: Explore our research`}</Sketch>
      <PressStrip />
      <Closing />
    </main>
  )
}
