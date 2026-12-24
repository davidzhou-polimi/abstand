import { useLayoutEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { TestResult } from './screens/TestResult'
import { TestReport } from './screens/TestReport'
import { ResonanceReport } from './screens/ResonanceReport'
import { ReportFour } from './screens/ReportFour'
import { ReportFive } from './screens/ReportFive'
import { ReportSix, ReportSteps } from './screens/ReportSix'
import { ProfileCreation } from './screens/ProfileCreation'
import { PersonalizedProgram } from './screens/PersonalizedProgram'
import { OnboardingComplete } from './screens/OnboardingComplete'
import { TrainingVideos } from './screens/TrainingVideos'
import { VideoDetails } from './screens/VideoDetails'
import { VideoPlayer } from './screens/VideoPlayer'
import { LessonComplete } from './screens/LessonComplete'
import { ExposureIntro } from './screens/ExposureIntro'
import { Programme } from './screens/wip/Programme'
import { Challenge } from './screens/wip/Challenge'
import { LessonEnd } from './screens/wip/LessonEnd'
import { WeekDone } from './screens/wip/WeekDone'
import { Core, CoreExplore } from './screens/wip/Core'
import { MockStories } from './screens/mock/ReactionStories'
import { MockReportTab } from './screens/mock/ReportTab'
import { Registration } from './screens/wip/Registration'

function ScrollToTop() {
  const { pathname, search } = useLocation()
  /* Prima di disegnare: la schermata nuova, o il passo nuovo, compare già dall'inizio. */
  useLayoutEffect(() => {
    document.getElementById('root')?.scrollTo(0, 0)
  }, [pathname, search])
  return null
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<TestResult />} />
        <Route path="/report" element={<ReportSteps />} />
        {/* Solo mock (24 dic): conta se hai reagito, non quale emozione hai mostrato. */}
        <Route path="/mock/stories" element={<MockStories />} />
        <Route path="/mock/report" element={<MockReportTab />} />
        <Route path="/report/old" element={<TestReport />} />
        <Route path="/report/film" element={<ResonanceReport />} />
        <Route path="/report/nuovo" element={<ReportFour />} />
        <Route path="/report/cinque" element={<ReportFive />} />
        <Route path="/report/sei" element={<ReportSix />} />
        <Route path="/report/step" element={<ReportSteps />} />
        {/* Schermate WIP (21 dic): registrazione a passi, lista del modulo, challenge, fine
           lezione, chiusura della settimana, Core. Le vecchie restano raggiungibili. */}
        <Route path="/profile" element={<Registration />} />
        <Route path="/profile/old" element={<ProfileCreation />} />
        <Route path="/program" element={<PersonalizedProgram />} />
        <Route path="/program/active" element={<OnboardingComplete />} />
        <Route path="/training" element={<Programme />} />
        <Route path="/training/old" element={<TrainingVideos />} />
        <Route path="/training/challenge/:week" element={<Challenge />} />
        <Route path="/training/week/:n/done" element={<WeekDone />} />
        <Route path="/training/core" element={<Core />} />
        <Route path="/training/core/explore" element={<CoreExplore />} />
        <Route path="/training/video/:number" element={<VideoDetails />} />
        <Route path="/training/video/:number/player" element={<VideoPlayer />} />
        <Route path="/training/video/:number/complete" element={<LessonEnd />} />
        <Route path="/training/video/:number/complete/old" element={<LessonComplete />} />
        <Route path="/exposure" element={<ExposureIntro />} />
        {/* Il feed (ExposureFeed) resta chiuso finché non ci sono i video (David, 22 dic). */}
        <Route path="/exposure/feed" element={<Navigate to="/exposure" replace />} />
      </Routes>
    </>
  )
}
