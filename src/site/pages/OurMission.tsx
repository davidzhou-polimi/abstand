import { Sketch } from '../components/Sketch'

/* Frame Figma «Our mission · v0.1». */
export function OurMission() {
  return (
    <main>
      <Sketch name="Our mission">{`Other people’s emotions reach you before you choose them.

They arrive through two boundaries. Your face mirrors the faces you see; your body tunes itself to the bodies near you. Where a boundary holds, you stay steady. Where it gives way, what others feel moves through you.

Immagine: [segno: pallino = you · anello esterno = face · anello interno = body]

Link: Read our mission`}</Sketch>
      <Sketch id="values" name="Our values">{`How we work.

Objectivity – Every programme starts from what your body shows us, not from what you manage to put into words. This way everyone receives exactly what they need: nothing more, nothing less.

Individuality – You are one person, not a reflection of the people around you. Everything we do protects the line where others end and you begin.

Clarity – We help you tell your own feelings apart from everyone else’s. Clarity is where wellbeing begins.`}</Sketch>
    </main>
  )
}
