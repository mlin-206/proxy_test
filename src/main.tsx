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
import { useStaticScenes } from './device'
import { openingDismissed } from './opening'
import './orbit.css'

function App() {
  const [still, setStill] = useState(useStaticScenes)
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('static-scenes', still)
  }, [still])
  useLayoutEffect(() => {
    if (location.hash && !window.scrollY) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])
  useLayoutEffect(() => {
    const opening = document.querySelector<HTMLElement>('.opening')
    const root = document.getElementById('root')
    if (!opening || !root || opening.classList.contains('dismissed')) return
    const now = performance.now()
    const firstPaint = performance.getEntriesByName('first-contentful-paint', 'paint')[0]
    const remaining = Math.max(0, 2500 - (now - (firstPaint?.startTime ?? now)))
    root.inert = true
    const timer = window.setTimeout(() => {
      opening.classList.add('dismissed')
      root.inert = false
      window.dispatchEvent(new Event(openingDismissed))
    }, remaining)
    return () => {
      clearTimeout(timer)
      root.inert = false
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
    const update = () => setStill(useStaticScenes())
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
        <Events />
        <Gallery still={still} />
        <PreEvents />
        <Sponsors />
        <Contact />
        <Closing />
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
