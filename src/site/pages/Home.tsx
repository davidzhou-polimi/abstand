import { Closing } from '../components/Closing'
import { SandStage } from '../components/SandStage'
import { PressStrip } from '../components/PressStrip'
import { Sketch } from '../components/Sketch'

/* Frame Figma «Home · v0.1». Hero E scura (testi a sinistra, sabbia viva a destra), poi le sezioni
   ancora in abbozzo con il loro testo, la striscia stampa e la chiusura scura. */
export function Home({ heroTone = 'dark', mouse = 'resonate' }: { heroTone?: 'light' | 'dark'; mouse?: 'scatter' | 'resonate' }) {
  return (
    <main>
      <SandStage tone={heroTone} mouse={mouse} />
      <Sketch id="vision" name="Our vision">{`A world where what you feel is your own.

Short text: today other people’s emotions reach us before we choose them – a colleague’s tension, a stranger’s fear, the mood of a crowded room. We are building a world where everyone keeps a clear line between what others feel and what they feel. Not feeling less: feeling only what is yours.

Scroll: three scenes from one day change as you scroll – a tense train in the morning, a difficult meeting, a crowded dinner. In each one the person stays steady.

Link: Read our mission`}</Sketch>
      <Sketch id="stories" name="Member stories">{`Members, in their own words.

Lena, 41, architect · Disguised → Absolute · 9 months
“My face never gave anything away. Now my body doesn’t either.”

Marc, 36, emergency physician · Exposed → Dramatic · 9 months
“I still see every patient’s fear. I no longer carry it home.”

Sofia, 29, teacher · Dramatic → Absolute · 9 months
“Thirty faces a day used to decide my mood. Now I decide it.”

Link: Read more stories`}</Sketch>
      <Sketch id="outcomes" name="Lorem ipsum">{`Measured, not reported.

Every member returns to the booth every three months. These figures come from those readings, not from questionnaires.

81% show steadier readings at their first 3-month assessment

2 in 3 reach a stronger profile within twelve months

−46% average drop in skin response to other people’s distress

Abstand member data, assessments 2023–2025 (n=3,412). Each reading compared with the member’s first assessment.`}</Sketch>
      <Sketch id="how-it-starts" name="How it starts">{`One assessment. A programme built on it.

Three steps in one row:
Assessment – short films in the booth, about 5 minutes.
Report – scan the code as you step out and see your profile.
Programme – 15 minutes a day, built on your report.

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
