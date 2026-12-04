import { useEffect } from 'react'
import { Route, Routes, useLocation, useSearchParams } from 'react-router'
import { SiteNav } from './components/SiteNav'
import { Home } from './pages/Home'
import { Hero } from './components/Hero'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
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
      <ScrollToTop />
      <SiteNav tone={tone} />
      <Routes>
        <Route path="/" element={<HomeOrDark />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </>
  )
}
