import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Title } from './Identity'
import { site, number } from '../content'


function Portal({ index, still, loading }: { index: number; still: boolean;loading:boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    if (still || loading) return
    let cancelled = false
    let dispose: (() => void) | undefined
    import('../scene/sculpture')
      .then(({ mountScene }) => {
        if (cancelled || !canvas.current) return
        dispose = mountScene(canvas.current, index)
        setFallback(!dispose)
      })
      .catch(() => {
        if (!cancelled) setFallback(true)
      })
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [index, still, loading])
  return (
    <div className="portal" aria-hidden="true">
      <div className="aura" />
      <div className="orbital">
        <i />
        <i />
      </div>
      <div className="orbital second">
        <i />
      </div>
      {(still || fallback) && <img className="still" src={'/portal-' + index + '.webp'} alt="" />}
      {!still && <canvas ref={canvas} />}
    </div>
  )
}

export function Hero({ still, loading }: { still: boolean; loading:boolean }) {
  const [index, setIndex] = useState(0)
  return (
    <section id="home" className="hero">
      <div className="landscape" />
      <div className="dust" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 100) + '%',
              top: 12 + ((i * 11) % 61) + '%',
              animationDelay: -i * 1.21 + 's',
            }}
          />
        ))}
      </div>
      <Portal loading={loading} index={index} still={still} />
      <div className="hero-copy">
        <div className="eyebrow">{site.tagline}</div>
        <Title />
        <div className="festival-meta">
          {site.date}
          <i />
          {site.location}
        </div>
        <a className="button primary" href="#events">
          Explore Events <ArrowUpRight size={20} strokeWidth={2.2} />
        </a>
      </div>
      <div className="hero-controls">
        <span className="coordinates" aria-hidden="true">10.55° N &nbsp; 76.22° E</span>
        <a href="#about" className="scroll-link">
          Scroll to explore <ArrowDown size={16} />
        </a>
        <div className="switcher" role="group" aria-label="Change portal geometry">
          <span aria-live="polite">
            {number(index)} <b>/</b> <span>03</span>
          </span>
          <button
            className="circle"
            aria-label="Previous portal"
            onClick={() => setIndex((index + 2) % 3)}
          >
            <ArrowLeft />
          </button>
          <button className="circle" aria-label="Next portal" onClick={() => setIndex((index + 1) % 3)}>
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  )
}
