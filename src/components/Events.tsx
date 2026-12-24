import { useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { mailto, site, number, type FestivalEvent } from '../content'
import { Artwork } from './Artwork'
import { Heading } from './Heading'
import './events.css'

function Programme({ events, id }: { events: FestivalEvent[]; id: string }) {
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(0)
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const carousel = useRef<HTMLDivElement>(null)
  const index = useRef<HTMLDivElement>(null)
  const start = useRef({ x: 0, y: 0 })
  const titleId = useId()
  const filters = ['All', ...new Set(events.map((e) => e.category))]
  const visible = events.filter((e) => filter === 'All' || e.category === filter)
  const last = visible.length - 1
  const current = Math.min(selected, last)
  const event = visible[current]

  useLayoutEffect(() => {
    const parent = section.current!,
      room = stage.current!,
      slides = carousel.current!
    const panel = room.parentElement!
    let carouselWidth = slides.clientWidth
    let span = 0
    let start = 0
    let currentStop = -1
    function sync() {
      if (carouselWidth) return
      if (span < 2) {
        room.dataset.position = room.dataset.stop || '0'
        return
      }
      const position = Math.max(0, Math.min(last, (last * (scrollY - start)) / span))
      const value = String(position)
      if (room.dataset.position !== value) room.dataset.position = value
      const stop = Math.round(position)
      if (stop !== currentStop) {
        currentStop = stop
        setSelected(stop)
      }
    }
    function measure() {
      parent.classList.toggle('unpinned', panel.offsetHeight > window.innerHeight - 74)
      const width = slides.clientWidth
      if (width && width !== carouselWidth) {
        const stop = Number(room.dataset.stop)
        slides.scrollTo({ left: stop * width, behavior: 'instant' })
        room.dataset.position = String(stop)
      }
      carouselWidth = width
      span = parent.clientHeight - panel.offsetHeight
      start = scrollY + parent.getBoundingClientRect().top - 76
      if (span < 2 || carouselWidth) currentStop = -1
      sync()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(parent)
    observer.observe(panel)
    observer.observe(slides)
    observer.observe(document.querySelector('main')!)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', sync, { passive: true })
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', sync)
    }
  }, [filter, last])

  useLayoutEffect(() => {
    const strip = index.current!
    const active = strip.querySelector('[aria-pressed="true"]')?.getBoundingClientRect()
    if (!active) return
    const bounds = strip.getBoundingClientRect()
    if (active.left < bounds.left) strip.scrollLeft += active.left - bounds.left
    else if (active.right > bounds.right) strip.scrollLeft += active.right - bounds.right
  }, [current, filter])

  function select(target: number) {
    const i = Math.max(0, Math.min(last, target))
    const slides = carousel.current!
    if (slides.clientWidth) {
      slides.scrollTo({
        left: slides.clientWidth * i,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
      return
    }
    const room = stage.current!,
      parent = section.current!
    const span = parent.clientHeight - room.parentElement!.offsetHeight
    if (span >= 2 && last > 0) {
      window.scrollTo({
        top: scrollY + parent.getBoundingClientRect().top - 76 + (span * i) / last,
        behavior: 'smooth',
      })
    } else {
      room.dataset.position = String(i)
      setSelected(i)
    }
  }

  return (
    <section
      id={id}
      ref={section}
      className="showcase"
      style={{ '--stops': Math.max(0, last) } as React.CSSProperties}
    >
      <div className="exhibit block">
        <div className="exhibit-nav">
          <h2>{id === 'events' ? 'Events' : 'Pre-events'}</h2>
          {filters.length > 2 && (
            <select
              aria-label="Filter events"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                setSelected(0)
                carousel.current?.scrollTo({ left: 0, behavior: 'instant' })
                stage.current!.dataset.position = '0'
                section.current?.scrollIntoView({ behavior: 'instant' })
              }}
            >
              {filters.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          )}
          <div ref={index} className="event-index" role="group" aria-label="Choose an event">
            {visible.map(({ title }, i) => (
              <button
                key={title}
                aria-label={title}
                aria-pressed={i === current}
                onClick={() => select(i)}
              >
                <span>{number(i)}</span>
                {title}
              </button>
            ))}
          </div>
        </div>
        <div
          className="world-stage exhibit-view"
          data-scene={id}
          ref={stage}
          data-stop={current}
          data-art={visible.map((e) => e.art).join(',')}
          aria-hidden="true"
          onTouchStart={(e) =>
            (start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })
          }
          onTouchEnd={(e) => {
            if (carousel.current?.clientWidth) return
            const delta = start.current.x - e.changedTouches[0].clientX
            if (
              Math.abs(delta) >
              Math.max(48, Math.abs(start.current.y - e.changedTouches[0].clientY))
            )
              select(current + Math.sign(delta))
          }}
        >
          {event && <Artwork art={event.art} />}
          <div
            className="event-carousel"
            ref={carousel}
            onScroll={(e) => {
              const slides = e.currentTarget
              if (!slides.clientWidth) return
              const position = Math.max(0, Math.min(last, slides.scrollLeft / slides.clientWidth))
              stage.current!.dataset.position = String(position)
              setSelected(Math.round(position))
            }}
          >
            {visible.map(({ title, art }) => (
              <div className="event-slide" key={title}>
                <Artwork art={art} />
              </div>
            ))}
          </div>
        </div>
        {event && (
          <article className="event-summary" aria-labelledby={titleId} aria-live="polite">
            <div key={event.title} className="event-copy">
              <div className="micro label">
                {event.category} &nbsp; / &nbsp; {number(current)}
              </div>
              <h3 id={titleId}>{event.title}</h3>
              <p>{event.description}</p>
            </div>
            <a
              className="button primary"
              href={event.registrationUrl || mailto('Registration enquiry for ' + event.title)}
              target={event.registrationUrl ? '_blank' : undefined}
              rel="noreferrer"
            >
              {event.registrationUrl ? 'Register now' : 'Ask about registration'}{' '}
              <ArrowUpRight size={18} />
            </a>
          </article>
        )}
        {last > 0 && (
          <div className="exhibit-controls">
            <button
              className="circle"
              onClick={() => select(current - 1)}
              disabled={current === 0}
              aria-label="Previous event"
            >
              <ArrowLeft />
            </button>
            <span className="micro">
              {number(current)} / {number(last)}
            </span>
            <button
              className="circle"
              onClick={() => select(current + 1)}
              disabled={current === last}
              aria-label="Next event"
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export function Events() {
  return <Programme events={site.events} id="events" />
}

export function PreEvents() {
  if (site.preEvents.length) return <Programme events={site.preEvents} id="pre-events" />
  return (
    <section id="pre-events" className="block reveal">
      <div className="split">
        <div className="world-stage gate" data-scene="gate" aria-hidden="true">
          <img
            src="/worlds/threshold.webp"
            srcSet="/worlds/threshold-mobile.webp 592w, /worlds/threshold.webp 888w"
            sizes="(max-width: 740px) 90vw, 44vw"
            loading="lazy"
            decoding="async"
            alt=""
          />
        </div>
        <div>
          <span className="micro label">Coming soon</span>
          <Heading>Pre-events</Heading>
          <p>{site.preEventMessage}</p>
          <a
            className="button outline"
            href={site.contact.instagram}
            target="_blank"
            rel="noreferrer"
          >
            Follow on Instagram <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
    </section>
  )
}
