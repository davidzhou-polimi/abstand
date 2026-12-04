import { useEffect } from 'react'
import { Route, Routes, useLocation, useSearchParams } from 'react-router'
import { Hero } from './components/Hero'
import { SiteFooter } from './components/SiteFooter'
import { SiteNav } from './components/SiteNav'
import { AboutUs } from './pages/AboutUs'
import { Home } from './pages/Home'
import { HowItWorks } from './pages/HowItWorks'
import { OurMission } from './pages/OurMission'
import { Programme } from './pages/Programme'
import { Research } from './pages/Research'

/* Cambiando pagina si torna in cima; con un'ancora (/#stories, /how-it-works#faq) si va alla sezione. */
function ScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const id = hash.replace('#', '')
    const target = id ? document.getElementById(id) : null
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

/* Anteprima del tono scuro della hero: ?tone=dark */
function HomeOrDark() {
  const [params] = useSearchParams()
  if (params.get('tone') === 'dark') {
    return (
      <main>
        <Hero tone="dark" />
      </main>
    )
  }
  return <Home />
}

export function SiteApp() {
  const [params] = useSearchParams()
  const tone = params.get('tone') === 'dark' ? 'dark' : 'light'
  return (
    <>
      <ScrollOnNavigate />
      <SiteNav tone={tone} />
      <Routes>
        <Route path="/" element={<HomeOrDark />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/programme" element={<Programme />} />
        <Route path="/research" element={<Research />} />
        <Route path="/our-mission" element={<OurMission />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <SiteFooter />
    </>
  )
}
