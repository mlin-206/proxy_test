import { useEffect, useRef, useState } from 'react'
import { CalendarDays, MapPin, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Wordmark } from './Identity'
import { site } from '../content'

function Portal({ index, still }: { index: number; still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  const mode = useRef(index)
  useEffect(() => {
    mode.current = index
  }, [index])
  useEffect(() => {
    if (still || failed) return
    let cancelled = false
    let dispose: (() => void) | undefined
    const el = canvas.current!
    const lost = () => setFailed(true)
    el.addEventListener('webglcontextlost', lost)
    import('../scene/sculpture')
      .then(({ mountScene }) => {
        if (!cancelled && canvas.current) dispose = mountScene(canvas.current, mode)
      })
      .catch(lost)
    return () => {
      cancelled = true
      el.removeEventListener('webglcontextlost', lost)
      dispose?.()
    }
  }, [still, failed])
  return (
    <div className="sky" aria-hidden="true">
      <div className="terrain" />
      {(still || failed) && (
        <div className="eclipse" style={{ backgroundImage: 'url(/eclipse-' + index + '.webp)' }} />
      )}
      {!still && !failed && <canvas ref={canvas} />}
    </div>
  )
}

export function Hero({ still }: { still: boolean }) {
  const [index, setIndex] = useState(0)
  const hero = useRef<HTMLElement>(null)
  useEffect(() => {
    if (still) return
    const el = hero.current!
    const style = el.style
    let travel = 0
    let target = 0
    let frame = 0
    function update() {
      target = Math.max(0, Math.min(window.scrollY / el.offsetHeight, 1))
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function draw() {
      travel += (target - travel) * 0.2
      if (Math.abs(target - travel) < 0.001) travel = target
      style.setProperty('--travel', String(travel))
      const opacity = Math.max(0, 1 - travel * 3.4)
      style.setProperty('--opacity', String(Math.min(1, Math.max(0, 1.42 - travel * 2.5))))
      if (el.inert !== opacity < 0.02) el.inert = opacity < 0.02
      if (travel !== target) frame = requestAnimationFrame(draw)
      else frame = 0
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      cancelAnimationFrame(frame)
      el.removeAttribute('style')
      el.inert = false
    }
  }, [still])
  return (
    <div id="home" className="journey">
      <section ref={hero} className="hero">
        <Portal index={index} still={still} />
        <div className="hero-copy">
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
            Explore Events <ArrowUpRight size={20} strokeWidth={2.2} />
          </a>
        </div>
        <div className="hero-controls">
          <a href="#about" className="scroll-link">
            Scroll to explore <ArrowDown size={16} />
          </a>
          <div className="switcher" role="group" aria-label="Change portal geometry">
            <button
              className="circle"
              aria-label="Previous portal"
              onClick={() => setIndex((index + 2) % 3)}
            >
              <ArrowLeft />
            </button>
            <button
              className="circle"
              aria-label="Next portal"
              onClick={() => setIndex((index + 1) % 3)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
