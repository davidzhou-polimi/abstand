import { useEffect } from 'react'
import { Route, Routes, useLocation, useSearchParams } from 'react-router'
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

/* La hero della home è quella scura (Hero E scura). Anteprima della chiara: ?tone=light */
function HomeWithTone() {
  const [params] = useSearchParams()
  // ?mouse=scatter: il mouse spinge via la sabbia e basta (come prima), senza far risuonare lo spicchio
  return (
    <Home
      heroTone={params.get('tone') === 'light' ? 'light' : 'dark'}
      mouse={params.get('mouse') === 'scatter' ? 'scatter' : 'resonate'}
    />
  )
}

export function SiteApp() {
  return (
    <>
      <ScrollOnNavigate />
      <SiteNav />
      <Routes>
        <Route path="/" element={<HomeWithTone />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/programme" element={<Programme />} />
        <Route path="/research" element={<Research />} />
        <Route path="/our-mission" element={<OurMission />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="*" element={<HomeWithTone />} />
      </Routes>
      <SiteFooter />
    </>
  )
}
