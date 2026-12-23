import { About, Sponsors, Closing } from './components/Sections'
import { Events, PreEvents } from './components/Events'
import { Gallery } from './components/Gallery'
import { createRoot } from 'react-dom/client'
import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Navigation } from './components/Navigation'
import { Hero } from './components/Hero'
import { Intro } from './components/Intro'
import { Atmosphere } from './components/Atmosphere'
import './style.css'
import './motion.css'
import { Contact } from './components/Contact'

function App() {
  const [still, setStill] = useState(matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [phase, setPhase] = useState<'loading' | 'opening' | 'ready'>(() =>
    still || location.hash || window.scrollY ? 'ready' : 'loading',
  )
  const loading = phase === 'loading'
  const open = useCallback(() => setPhase('opening'), [])
  function replay() {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setPhase('loading')
  }
  useLayoutEffect(() => {
    if (location.hash && !window.scrollY) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])
  useEffect(() => {
    if (still) {
      setPhase('ready')
      return
    }
    if (phase !== 'opening') return
    const timer = setTimeout(() => setPhase('ready'), 850)
    return () => clearTimeout(timer)
  }, [phase, still])
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add('entered')
            observer.unobserve(entry.target)
          }
      },
      { rootMargin: '0px 0px -5% 0px' },
    )
    document
      .querySelectorAll('.reveal,.partners,.contact-grid,footer,.programme,.filmstrip')
      .forEach((section) => observer.observe(section))
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setStill(motion.matches)
    motion.addEventListener('change', update)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', update)
    }
  }, [])
  return (
    <div className={phase}>
      {phase !== 'ready' && <Intro finish={open} />}
      <div inert={loading}>
        <Atmosphere still={still} />
        <Navigation />
        <main>
          <Hero still={still} loading={loading} />
          <About still={still} />
          <Events />
          <Gallery still={still} />
          <PreEvents />
          <Sponsors />
          <Contact still={still} />
          <Closing replay={still ? undefined : replay} />
        </main>
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
