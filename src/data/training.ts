/* Moduli del programma. Un modulo dura un mese: 4 settimane, ogni settimana 2 lezioni
   e 1 esercizio guidato, 15 minuti l'uno. Dalla riga C del Figma i moduli sono tre, come gli
   anelli del simbolo: Outer (l'anello esterno, il volto: gli altri ti arrivano da fuori),
   Inner (l'anello interno, il corpo: quello che senti) e Core (il punto, il mantenimento).
   Lezioni riscritte l'11 dic 2026 sul modello di risonanza del Brand book (Philosophy e
   Lexicon): Outer allena il confine espressivo (il volto che copia i volti), Inner quello
   fisiologico (battito e pelle che si accordano con chi è vicino), Core li tiene saldi e,
   una volta che reggono, tiene a distanza anche le proprie emozioni. Parole del Lexicon:
   interference (mai al plurale), boundary, resonance, steady (mai «still»). */
import { cabinResult } from './payload'
import { completedLessons } from './progress'
import type { ProfileId } from './profiles'

export type LessonKind = 'lesson' | 'exercise'

export type Lesson = {
  /* 01–12 dentro il mese */
  number: string
  title: string
  kind: LessonKind
  minutes: number
  inThisLesson: string
  whatYoullPractice: string
  afterTheLesson: string
  /* A capo del titolo nella scheda «Next lesson», dove Figma lo spezza a mano. */
  nextLessonLines?: string[]
}

export type Week = {
  number: number
  title: string
  lessons: Lesson[]
}

export type ModuleId = 'outer' | 'inner' | 'core'

export type Module = {
  id: ModuleId
  title: string
  /* La frase sotto il titolo nella schermata del programma */
  promise: string
  /* La stessa frase in due righe, sotto il titolo nella lista delle lezioni */
  description: [string, string]
  weeks: Week[]
  /* Core è il mantenimento: non insegna, ogni settimana dà esercizi ed extra facoltativi. */
  maintenance?: boolean
}

type Row = [LessonKind, string, string, string, string, string[]?]

const MINUTES = 15

function weeks(list: [string, Row[]][]): Week[] {
  return list.map(([title, rows], w) => ({
    number: w + 1,
    title,
    lessons: rows.map(([kind, lessonTitle, inThisLesson, whatYoullPractice, afterTheLesson, nextLessonLines], i) => ({
      number: String(w * 3 + i + 1).padStart(2, '0'),
      title: lessonTitle,
      kind,
      minutes: MINUTES,
      inThisLesson,
      whatYoullPractice,
      afterTheLesson,
      nextLessonLines,
    })),
  }))
}

export const MODULES: Record<ModuleId, Module> = {
  outer: {
    id: 'outer',
    title: 'Outer',
    promise: 'See others’ emotions without making it your own',
    description: ['See others’ emotions', 'without making it your own.'],
    weeks: weeks([
      ["READ THE MIRROR", [
        ["lesson", "Your face answers first", "Within a fraction of a second of seeing a face, the muscles of your own face begin to copy it. This is expressive mimicry, the first way interference reaches you. In this lesson you learn where it starts: the brow, the corners of the mouth, the eyes.", "Notice the first movement of your face before it becomes an expression.", "During three conversations today, pay attention to your brow and mouth. Write down one moment when your face moved before you decided it should."],
        ["lesson", "The mirror reflex", "A smile returned, a frown shared, eyebrows raised together: faces copy faces, and the feeling follows the face. Your assessment showed how much of this reaches you. Here you see why a copied expression becomes a felt emotion.", "Recognize mirroring as it happens, in yourself and in others.", "Watch two people talking, on a train or in a café. Count how many expressions pass from one face to the other in one minute."],
        ["exercise", "Watch your own face", "A guided exercise with your camera on. Faces appear on screen, each showing a strong emotion, while a small window shows you your own face. You watch for the moment it starts to answer.", "See your outer boundary at work, from the outside.", "Repeat the exercise once more before the week ends. Note which emotion your face copied most easily."],
      ]],
      ["FIND THE GAP", [
        ["lesson", "The half second", "Between the face you see and the face you make there is a short interval, about half a second. It is where the outer boundary is built. Learn to find it, and to stay in it a little longer each time.", "Stretch the moment between seeing an expression and answering it.", "Before you return a smile today, take one breath. Notice whether the smile you give back is one you chose."],
        ["lesson", "See without wearing it", "Reading a face and copying it are two separate acts. You can understand exactly what someone shows while your own face keeps its line. In this lesson you train your attention on the eyes and mouth of others, and on the calm of your own.", "Read another person’s expression fully while yours stays your own.", "In your next conversation, name to yourself what the other person shows. Keep your own face neutral while you do it."],
        ["exercise", "Your neutral face", "A guided exercise to find your neutral expression: forehead smooth, jaw loose, gaze level. Once you have found it, you hold it while a sequence of faces changes in front of you.", "Hold your neutral expression for three minutes.", "Find your neutral face three times today: in a queue, at a meal, in a meeting. Each time, hold it for ten breaths."],
      ]],
      ["UNDER LOAD", [
        ["lesson", "Many faces at once", "In a crowd, at a full table, in an open office, interference comes from every side, and the face copies the strongest expression in the room. Learn to choose where your eyes rest, so that no single face sets the tone for yours.", "Direct your gaze to protect your expression in busy places.", "The next time you are in a group, pick a neutral point to rest your eyes on when the mood rises. Notice how your face responds."],
        ["lesson", "Faces on screens", "Video calls and feeds put close-up faces in front of you for hours. On a screen a face is larger, nearer and harder to look away from. Your outer boundary works there too, as long as you train it there.", "Keep your expression steady in front of faces on screen.", "During your next video call, glance at your own image a few times. Note when your face followed the speaker’s."],
        ["exercise", "Steady in the crowd", "A guided sequence of crowded scenes: a celebration, an argument, a stadium. Faces fill the screen at a growing pace while you keep your expression level from start to finish.", "Keep your face steady while the faces around you intensify.", "Repeat the sequence at a faster pace tomorrow. Compare how long you held your expression."],
      ]],
      ["MAKE IT YOURS", [
        ["lesson", "Choose what you show", "A reaction happens to you; an expression can be chosen. Once your outer boundary holds, every smile and every frown becomes a decision. In this lesson you plan what your face will show in the situations you meet most often.", "Replace automatic expressions with chosen ones.", "Pick one person you see every day. Decide in advance what your face will show them tomorrow, and keep to it."],
        ["lesson", "Present, not absent", "A steady face is not an empty one. People feel listened to through your words, your posture and your attention, not through a copy of their expression. Learn to stay fully present in a conversation while your outer boundary holds.", "Listen with full attention without mirroring.", "Ask someone about their day and listen for five minutes with a neutral face. Notice that the conversation goes on just the same."],
        ["exercise", "Your daily outer ritual", "A short guided routine to repeat every day: a few seconds of faces on screen, the half second before answering, your neutral face. Five minutes to keep the outer boundary in training.", "Make the outer boundary a daily habit.", "Repeat the ritual every day at the same time. Your next assessment at the center will show how well it holds."],
      ]],
    ]),
  },
  inner: {
    id: 'inner',
    title: 'Inner',
    promise: 'Stop reacting to those close to you, even those you love',
    description: ['Stop reacting to those', 'close to you, even those you love.'],
    weeks: weeks([
      ["FEEL THE PULL", [
        ["lesson", "Where their mood lands", "When someone near you is anxious, your heartbeat, your breath and the moisture of your skin begin to follow theirs. This is physiological synchrony, the second way interference reaches you. In this lesson you learn to locate it: chest, stomach, hands, breath.", "Locate the bodily signal of someone else’s emotion.", "The next time someone close to you shares news, place a hand where you feel it. Write down the place and how long the feeling lasted."],
        ["lesson", "Your body tunes in", "Bodies near each other tend to align: heart rates converge and breathing falls into step. The closer the bond, the stronger the pull. Your assessment measured it in your skin. Here you see why the people you love reach you first.", "Recognize synchrony with the people closest to you.", "Sit next to someone you live with for ten minutes. Notice whether your breathing starts to follow theirs."],
        ["exercise", "Read your inner signal", "A guided body scan. While a voice names people close to you, you notice heartbeat, warmth and tension, without trying to change them. Reading the signal comes before holding it.", "Read your inner activation without judging it.", "Repeat the scan tonight with one name only. Compare it with this morning."],
      ]],
      ["FIND THE BOUNDARY", [
        ["lesson", "Breath is the boundary", "Of all the signals your body sends, breath is the one you can steer. A long, slow exhale lowers your heart rate and brings your body back to its own rhythm. Learn to use it the moment you feel another person’s state arriving.", "Use a slow exhale to bring your body back to its own pace.", "Three times today, breathe in for four counts and out for six. Do it once in the presence of someone tense."],
        ["lesson", "Care without carrying", "You can look after someone without taking on their state. Helping is an action; resonance is a reaction. In this lesson you learn where one ends and the other begins, so that you stay useful to others without carrying what they feel.", "Help others without taking on their emotions.", "Offer help to someone today, then let their worry stay with them. Note how you feel an hour later."],
        ["exercise", "Release the knot", "A guided breathing exercise for the tension that builds when someone close to you is upset. Slow exhales lower your inner activation step by step, until your body runs on its own rhythm again.", "Lower your inner activation with your breath.", "Use the exercise the next time you feel your heart speed up near someone you love."],
      ]],
      ["CLOSE AND STEADY", [
        ["lesson", "When someone you love falls apart", "Tears, anger, panic: the moments when everyone expects you to feel the same. This is where your physiological boundary is tested most. Learn to stay present and helpful while your body keeps its own pace.", "Keep your body steady while someone close to you is overwhelmed.", "Think of the last time someone close to you broke down. Write what your body did, and what you would like it to do next time."],
        ["lesson", "Joy is interference too", "Excitement, pride and enthusiasm raise your heart rate as much as fear does. Interference is not only the painful emotions of others: it is every emotion that is not yours. In this lesson you notice how shared happiness moves your body too.", "Stay steady in the face of others’ joy.", "The next time someone shares good news, check your pulse before you answer."],
        ["exercise", "Steady heartbeat", "A guided exercise with the voices of loved ones: laughter, crying, shouting. You follow your breath and keep your heartbeat at its own pace from start to finish.", "Keep your heartbeat steady through emotional sounds.", "Repeat the exercise with your eyes closed. Note which voice was the hardest."],
      ]],
      ["MAKE IT YOURS", [
        ["lesson", "You don’t owe them your calm", "Many people believe that feeling with someone is a duty of love. It is not. Your steadiness is yours, and keeping it does not mean caring less: it means you have something stable to offer.", "Let go of guilt when your body stays calm.", "Write one sentence that begins with “I don’t have to feel…”. Read it before your next family meal."],
        ["lesson", "Set the distance", "Not every bond reaches you in the same way. A partner, a parent and a colleague each pull on your body with a different force. Learn to set the right distance for each relationship, so that closeness no longer means resonance.", "Set the right distance for each relationship.", "Draw three circles and place the people close to you inside them. Next to each name, write how much of their mood reaches your body."],
        ["exercise", "Your evening reset", "A short guided routine for every evening: a body scan, slow breathing and a moment to return the day’s interference to where it came from. Five minutes to fall asleep on your own rhythm.", "Clear the day’s interference before sleep.", "Repeat the reset every evening. Note how you wake up the next morning."],
      ]],
    ]),
  },
  core: {
    id: 'core',
    title: 'Core',
    promise: 'Maintain the calm you’ve reached',
    description: ['Maintain the calm', 'you’ve reached.'],
    maintenance: true,
    weeks: weeks([
      ["CHECK YOUR STATE", [
        ["lesson", "What Absolute feels like", "Both your boundaries hold: your face keeps its line and your body keeps its own rhythm. Learn to recognize this state clearly, so that you notice the moment it starts to change. From here, Core also teaches you to keep your own emotions at a distance.", "Recognize your Absolute state.", "Describe your calm in three words. Keep them where you can see them."],
        ["lesson", "Small leaks", "Interference rarely returns all at once. It comes back in small leaks: a sigh you absorb, a smile you return without choosing, a pulse that rises in a tense room. Learn to spot them early.", "Spot the first signs of interference.", "At the end of the day, write down one small leak and where it came from."],
        ["exercise", "Daily scan", "A two-minute guided check of both boundaries: forehead, jaw and gaze first, then heartbeat, breath and hands. A quick way to measure your state every day.", "Measure both boundaries in two minutes.", "Do the scan at the same time every day this week."],
      ]],
      ["GUARD BOTH BOUNDARIES", [
        ["lesson", "Old reflexes", "Under stress, old patterns come back: the mirrored frown, the racing heart, the urge to comfort. They are not a failure, only a signal. Learn to let them pass without acting on them.", "Let old reflexes pass without acting on them.", "Write down the reflex that returned most often this week."],
        ["lesson", "Interference everywhere", "Messages, feeds and busy places carry other people’s emotions all day, at every distance. Learn to move through them with both boundaries in place, and to notice which channels reach you most.", "Stay steady in emotionally crowded places.", "Spend ten minutes on your feed today and note which posts tried to move you."],
        ["exercise", "Close the door", "A guided visualization: you close a door between yourself and the interference around you. A tool to use whenever the outside gets too loud.", "Shut out interference on demand.", "Use the exercise once a day, in the place where you feel most exposed."],
      ]],
      ["YOUR OWN WEATHER", [
        ["lesson", "Your own weather", "Other people’s emotions are the first interference; your own are the next. Now that your boundaries hold, you can see that not every feeling rising in you is useful: some are echoes of people you met hours ago, some are habits your body learned long ago. Learn to notice them, name them and keep them at a distance.", "Hold your own passing emotions at a distance.", "Today, when a strong feeling rises, ask yourself: where does this come from, and is it useful now? Write down the answer."],
        ["lesson", "Feelings are not instructions", "Anger asks you to answer, worry asks you to check, sadness asks you to withdraw. You can hear the request without following it. Learn to keep a short distance between what you feel and what you do.", "Separate what you feel from what you do.", "The next time an emotion pushes you to act, wait ten minutes. Note what the urge has become."],
        ["exercise", "Stress test", "A guided sequence of intense scenes and sounds. You check both boundaries before, during and after, and see how stable your steadiness really is.", "Test the stability of both boundaries.", "Repeat the test at the end of the month and compare the results."],
      ]],
      ["OWN YOUR MIND", [
        ["lesson", "Calm is not a mood", "A mood comes and goes; steadiness is a state you keep by training it every week. In this lesson you plan how to keep your Absolute state through the months ahead: the routines to keep and the situations to watch.", "Plan how to keep your state.", "Mark on your calendar the dates of your next three checks."],
        ["lesson", "Back to the center", "Every three months you return to the center for a new Resonance Assessment. Your body shows us what words cannot: how well both boundaries hold. Learn what the assessment measures and how to read your new result.", "Prepare for your next assessment.", "Book your next visit to the center. Write down one situation that tested you since the last one."],
        ["exercise", "Your maintenance ritual", "A short guided routine to repeat every week: scan, breath, neutral face and a moment to set your own emotions at a distance. Fifteen minutes to keep both boundaries intact.", "Keep both boundaries steady with a weekly routine.", "Repeat the ritual once a week, until your next assessment at the center."],
      ]],
    ]),
  },
}

/* Moduli di ogni profilo, mese per mese (guida viva e schermate «Program» della riga H):
   Exposed fa Outer, Inner e poi Core; Disguised Inner e poi Core; Dramatic Outer e poi Core;
   Absolute solo Core. Core viene sempre dopo il GOAL Absolute e non finisce; per Absolute
   è l'unico modulo e Absolute è il punto di partenza. */
export const PATHS: Record<ProfileId, ModuleId[]> = {
  1: ['core'],
  2: ['inner', 'core'],
  3: ['outer', 'core'],
  4: ['outer', 'inner', 'core'],
}

/* Senza QR si mostra il profilo del mock, Disguised, come nel Test result. */
export function userPath(): Module[] {
  return PATHS[cabinResult()?.profile ?? 2].map((id) => MODULES[id])
}

/* Il mese in corso è il primo del percorso: gli altri sono ancora bloccati. */
export const CURRENT_MONTH = 1

export function currentModule(): Module {
  return userPath()[CURRENT_MONTH - 1]
}

export function lessonsOf(module: Module): Lesson[] {
  return module.weeks.flatMap((week) => week.lessons)
}

export function findLesson(module: Module, number: string) {
  for (const week of module.weeks) {
    const lesson = week.lessons.find((l) => l.number === number)
    if (lesson) return { lesson, week }
  }
  return undefined
}

/* «4 weeks · 12 lessons · 3 h»: gli esercizi guidati sono lezioni e non si contano due volte.
   Ogni frammento dopo «·» comincia con la maiuscola. */
export function moduleSummary(module: Module) {
  if (module.maintenance) return '2 exercises a week · Optional extras'
  const lessons = lessonsOf(module)
  const hours = lessons.reduce((sum, l) => sum + l.minutes, 0) / 60
  return `${module.weeks.length} weeks · ${lessons.length} lessons · ${hours} h`
}

export const programGoal = {
  label: 'GOAL',
  text: 'Absolute, free from the noise of others',
}

/* Mantenimento (Core). Ogni settimana due esercizi guidati: il rituale fisso (12) e uno a
   turno fra scan, porta chiusa e stress test (03, 06, 09). Le altre 8 lezioni sono gli
   extra facoltativi: ne esce uno nuovo a settimana. Nella demo si è alla prima settimana. */
export const MAINTENANCE_WEEK = 1
const RITUAL = '12'
const ROTATION = ['03', '06', '09']

export function weekExercises(module: Module, week = MAINTENANCE_WEEK): Lesson[] {
  const byNumber = (n: string) => lessonsOf(module).find((l) => l.number === n)!
  return [byNumber(RITUAL), byNumber(ROTATION[(week - 1) % ROTATION.length])]
}

/* Gli extra usciti fino a questa settimana, il più nuovo per primo. */
export function releasedExtras(module: Module, week = MAINTENANCE_WEEK): Lesson[] {
  return lessonsOf(module)
    .filter((l) => l.kind === 'lesson')
    .slice(0, week)
    .reverse()
}

/* Le lezioni si sbloccano per settimana: una settimana si apre quando tutte le lezioni delle
   settimane prima sono fatte (Figma «Training videos», 350:288: con la settimana 1 aperta,
   le lezioni delle settimane dopo hanno la copertina grigia). In Core gli esercizi non sono
   una sequenza: sono tutti aperti. */
export function isUnlocked(module: Module, lesson: Lesson) {
  if (module.maintenance) return true
  const done = completedLessons()
  const week = module.weeks.findIndex((w) => w.lessons.includes(lesson))
  return module.weeks.slice(0, week).every((w) => w.lessons.every((l) => done.includes(l.number)))
}

/* Una lezione del mese in corso con la settimana in cui sta e il suo ruolo:
   nei moduli normali la settimana è la sua; in Core è la settimana di mantenimento. */
export function lessonInMonth(number: string) {
  const module = currentModule()
  const found = findLesson(module, number)
  if (!found) return undefined
  if (!module.maintenance) {
    if (!isUnlocked(module, found.lesson)) return undefined
    return { module, lesson: found.lesson, week: found.week.number, role: found.lesson.kind }
  }
  const exercises = weekExercises(module)
  if (exercises.some((l) => l.number === number)) return { module, lesson: found.lesson, week: MAINTENANCE_WEEK, role: 'exercise' as const }
  if (releasedExtras(module).some((l) => l.number === number)) return { module, lesson: found.lesson, week: MAINTENANCE_WEEK, role: 'extra' as const }
  return undefined
}

/* La riga sotto il titolo di una lezione (lista, dettagli, player, prossima lezione):
   nei moduli «LESSON 05 · 15 MIN»; in Core l'esercizio fisso, quello della settimana, l'extra. */
export function lessonMeta(module: Module, lesson: Lesson) {
  const minutes = `${lesson.minutes} MIN`
  if (!module.maintenance) return `LESSON ${lesson.number} · ${minutes}`
  if (lesson.kind === 'lesson') return `EXTRA · ${minutes}`
  return lesson.number === RITUAL ? `EVERY WEEK · ${minutes}` : `THIS WEEK · ${minutes}`
}
