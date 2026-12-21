import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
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
import { ExposureFeed } from './screens/ExposureFeed'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<TestResult />} />
        <Route path="/report" element={<TestReport />} />
        <Route path="/report/film" element={<ResonanceReport />} />
        <Route path="/report/nuovo" element={<ReportFour />} />
        <Route path="/report/cinque" element={<ReportFive />} />
        <Route path="/report/sei" element={<ReportSix />} />
        <Route path="/report/step" element={<ReportSteps />} />
        <Route path="/profile" element={<ProfileCreation />} />
        <Route path="/program" element={<PersonalizedProgram />} />
        <Route path="/program/active" element={<OnboardingComplete />} />
        <Route path="/training" element={<TrainingVideos />} />
        <Route path="/training/video/:number" element={<VideoDetails />} />
        <Route path="/training/video/:number/player" element={<VideoPlayer />} />
        <Route path="/training/video/:number/complete" element={<LessonComplete />} />
        <Route path="/exposure" element={<ExposureIntro />} />
        <Route path="/exposure/feed" element={<ExposureFeed />} />
      </Routes>
    </>
  )
}
