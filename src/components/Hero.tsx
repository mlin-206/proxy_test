import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { CalendarDays, MapPin, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Wordmark } from './Identity'
import { number, site } from '../content'

const worlds = ['spiral', 'tesseract', 'threshold']

function Opening() {
  const [done, finish] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => finish(true), 2000)
    const skip = () => finish(true)
    window.addEventListener('scroll', skip)
    window.addEventListener('keydown', skip)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', skip)
      window.removeEventListener('keydown', skip)
    }
  }, [])
  return done ? null : (
    <div className="opening" aria-hidden="true" onClick={() => finish(true)}>
      <div>
        {Array.from({ length: 19 }, (_, i) => (
          <i
            key={i}
            style={{ transform: 'rotate(' + i * 8 + 'deg) scale(' + Math.pow(1.082, i) + ')' }}
          />
        ))}
      </div>
      <img src="/mark.svg" alt="" />
    </div>
  )
}

export function Hero({ still }: { still: boolean }) {
  const [index, setIndex] = useState(0)
  const hero = useRef<HTMLElement>(null)
  const ride = useRef(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const journey = useRef({ progress: 0, world: 0 })
  useEffect(() => {
    journey.current.world = index
  }, [index])
  useEffect(() => {
    if (still) return
    const el = hero.current!
    const surface = canvas.current!
    let stopped = false
    let dispose: (() => void) | undefined
    function fallback() {
      el.classList.remove('ready')
      el.parentElement!.classList.add('flat')
      dispose?.()
      dispose = undefined
    }
    surface.addEventListener('webglcontextlost', fallback)
    import('../scene/crossing')
      .then(({ crossing }) => {
        if (!stopped) dispose = crossing(surface, journey.current)
      })
      .catch(fallback)

    function interrupt() {
      cancelAnimationFrame(ride.current)
    }
    const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    inputs.forEach((type) => window.addEventListener(type, interrupt, { passive: true }))
    function update() {
      const frame = el.parentElement!
      const p = Math.min(
        1,
        Math.max(
          0,
          -frame.getBoundingClientRect().top / Math.max(1, frame.offsetHeight - el.offsetHeight),
        ),
      )
      journey.current.progress = p
      el.style.setProperty('--travel', String(p))
      el.style.setProperty('--push', String(Math.min(1, p * 2.75)))
      el.inert = p > 0.2 && frame.offsetHeight > el.offsetHeight
    }
    const observer = new ResizeObserver(update)
    observer.observe(el.parentElement!)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      interrupt()
      inputs.forEach((type) => window.removeEventListener(type, interrupt))
      stopped = true
      observer.disconnect()
      surface.removeEventListener('webglcontextlost', fallback)
      window.removeEventListener('scroll', update)
      el.removeAttribute('style')
      el.inert = false
      el.classList.remove('ready')
      dispose?.()
    }
  }, [still])
  function enter(event: MouseEvent<HTMLAnchorElement>) {
    const about = document.getElementById('about')
    if (
      !about ||
      still ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      hero.current?.parentElement?.classList.contains('flat')
    )
      return
    event.preventDefault()
    const start = scrollY
    const distance = about.getBoundingClientRect().top - 76
    const now = performance.now()
    function advance(time: number) {
      const t = Math.min(1, Math.max(0, (time - now) / 2800))
      window.scrollTo({ top: start + distance * (t * t * (3 - 2 * t)), behavior: 'instant' })
      if (t < 1) ride.current = requestAnimationFrame(advance)
      else {
        history.pushState(null, '', '#about')
        about?.focus({ preventScroll: true })
      }
    }
    ride.current = requestAnimationFrame(advance)
  }

  function cycle(direction: number) {
    setIndex((i) => (i + direction + worlds.length) % worlds.length)
  }
  return (
    <div id="home" className="journey">
      {!still && !location.hash && <Opening />}
      <section ref={hero} className="hero" aria-label="PROXY CSE">
        <div className="vista" aria-hidden="true">
          <div
            className="worlds"
            style={{ backgroundImage: 'url(/worlds/' + worlds[index] + '.webp)' }}
          />
        </div>
        {!still && <canvas className="crossing" ref={canvas} aria-hidden="true" />}
        <a href="#about" className="enter" onClick={enter} aria-label="Enter the portal">
          <span className="micro">
            Enter <ArrowDown size={14} />
          </span>
        </a>
        <div className="hero-copy">
          <div className="eyebrow micro">
            <svg viewBox="-14 -14 28 28" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <path
                  key={i}
                  d="M0 -14V14"
                  transform={'rotate(' + 15 * i + ')'}
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
              ))}
            </svg>
            National Tech Fest
          </div>
          <h1 aria-label={'PROXY ' + site.edition}>
            <Wordmark />
            <sup>{site.edition}</sup>
          </h1>
          <div className="festival-meta">
            <CalendarDays />
            {site.date}
            <i />
            <MapPin />
            {site.location}
          </div>
          <a className="button primary" href="#events">
            Explore Events <ArrowUpRight size={21} />
          </a>
        </div>
        <div className="hero-controls micro">
          <a href="#about" className="scroll-link" onClick={enter}>
            <ArrowDown size={18} /> Scroll to explore
          </a>
          <div className="switcher" role="group" aria-label="Change portal">
            <span aria-live="polite">
              <span className="world-name">{worlds[index]}</span>
              <b>{number(index)}</b>
              <i />
              03
            </span>
            <button className="circle" aria-label="Previous portal" onClick={() => cycle(-1)}>
              <ArrowLeft />
            </button>
            <button className="circle" aria-label="Next portal" onClick={() => cycle(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
