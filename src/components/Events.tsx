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
  const start = useRef({ x: 0, y: 0 })
  const titleId = useId()
  const filters = ['All', ...new Set(events.map((e) => e.category))]
  const visible = events.filter((e) => filter === 'All' || e.category === filter)
  const last = visible.length - 1
  const current = Math.min(selected, last)
  const event = visible[current]

  // One viewport of vertical motion carries the camera between adjacent exhibits.
  // Short windows and reduced motion use the same stops with direct controls.
  useLayoutEffect(() => {
    const parent = section.current!,
      room = stage.current!
    const panel = room.parentElement!
    function sync() {
      const span = parent.clientHeight - panel.offsetHeight
      if (span < 2) {
        room.dataset.position = room.dataset.stop || '0'
        return
      }
      const distance = 76 - parent.getBoundingClientRect().top
      const x = Math.max(0, Math.min(last, (last * distance) / span))
      const local = Math.min(1, Math.max(0, ((x % 1) - 0.19) / 0.62))
      const position = Math.floor(x) + local * local * (3 - 2 * local)
      room.dataset.position = String(position)
      setSelected(Math.round(position))
    }
    function measure() {
      parent.classList.toggle('unpinned', panel.offsetHeight > window.innerHeight - 74)
      sync()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(parent)
    observer.observe(panel)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', sync, { passive: true })
    sync()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', sync)
    }
  }, [filter, last])

  function select(target: number) {
    const i = Math.max(0, Math.min(last, target))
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
                stage.current!.dataset.position = '0'
                section.current?.scrollIntoView({ behavior: 'instant' })
              }}
            >
              {filters.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          )}
          <div className="event-index" role="group" aria-label="Choose an event">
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
            const delta = start.current.x - e.changedTouches[0].clientX
            if (
              Math.abs(delta) >
              Math.max(48, Math.abs(start.current.y - e.changedTouches[0].clientY))
            )
              select(current + Math.sign(delta))
          }}
        >
          {event && <Artwork art={event.art} />}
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
          <img src="/worlds/threshold.webp" loading="lazy" alt="" />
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
