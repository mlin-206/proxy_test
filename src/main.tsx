import { Interlude } from './components/Interlude'
import { About, Sponsors, Closing } from './components/Sections'
import { Events, PreEvents } from './components/Events'
import { Gallery } from './components/Gallery'
import { createRoot } from 'react-dom/client'
import { useEffect, useLayoutEffect, useState } from 'react'
import { Navigation } from './components/Navigation'
import { Hero } from './components/Hero'

import { Atmosphere } from './components/Atmosphere'
import './style.css'
import './motion.css'
import { Contact } from './components/Contact'
import './orbit.css'

function App() {
  const [still, setStill] = useState(matchMedia('(prefers-reduced-motion: reduce)').matches)
  useLayoutEffect(() => {
    if (location.hash && !window.scrollY) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add('entered')
            observer.unobserve(entry.target)
          }
      },
      { rootMargin: '0px 0px -14% 0px', threshold: 0.08 },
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
    <>
      <Atmosphere still={still} />
      <Navigation />
      <main>
        <Hero still={still} />
        <About still={still} />
        <Interlude index={0} />
        <Events />
        <Interlude index={1} />
        <Gallery still={still} />
        <Interlude index={2} />
        <PreEvents />
        <Interlude index={3} />
        <Sponsors />
        <Interlude index={4} />
        <Contact still={still} />
        <Interlude index={5} />
        <Closing />
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
