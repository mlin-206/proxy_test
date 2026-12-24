import { Heading } from './Heading'
import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { mailto, site, number, type FestivalEvent } from '../content'
import { Impossible } from './Impossible'
import { Artwork } from './Artwork'
import './events.css'

function moveArtwork(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  const stage = event.currentTarget
  const { left, top, width, height } = stage.getBoundingClientRect()
  stage.style.setProperty('--art-x', String((event.clientX - left) / width - 0.5))
  stage.style.setProperty('--art-y', String((event.clientY - top) / height - 0.5))
}

function Sculpture({ art }: { art: FestivalEvent['art'] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof import('../scene/eventObject').mountEventObject> | null>(
    null,
  )
  const currentArt = useRef(art)
  useEffect(() => {
    currentArt.current = art
    scene.current?.select(art)
  }, [art])
  useEffect(() => {
    const el = canvas.current!
    let cancelled = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        import('../scene/eventObject')
          .then(({ mountEventObject }) => {
            if (!cancelled) scene.current = mountEventObject(el, currentArt.current)
          })
          .catch(() => {
            /* The inline illustration is the WebGL fallback. */
          })
      },
      { rootMargin: '150px' },
    )
    observer.observe(el)
    return () => {
      cancelled = true
      observer.disconnect()
      scene.current?.dispose()
      scene.current = null
    }
  }, [])
  return (
    <>
      <span>
        <Artwork art={art} />
      </span>
      <canvas ref={canvas} />
    </>
  )
}

function Dial({ position }: { position: number }) {
  return (
    <svg className="event-dial" viewBox="-205 -205 410 410" fill="none" aria-hidden="true">
      <circle r="180" stroke="#adcabc" strokeOpacity=".42" />
      <circle r="151" stroke="#c5d9c9" strokeOpacity=".25" />
      <circle r="140" stroke="#f5bc88" strokeOpacity=".38" strokeDasharray="1 8" />
      <g className="dial-graduations">
        {Array.from({ length: 120 }, (_, i) => (
          <path
            key={i}
            d={i % 10 === 0 ? 'M0 -184v-10' : 'M0 -184v-3'}
            transform={'rotate(' + i * 3 + ')'}
            stroke={i % 10 === 0 ? '#ffaa61' : '#85a79e'}
          />
        ))}
      </g>
      <g
        className="dial-arm"
        style={{ transform: `rotate(${[-90, 22, 142][position] ?? -90}deg)` }}
      >
        <circle r="163" stroke="#ffae70" strokeWidth="2" strokeDasharray="110 914" />
        <circle cx="163" r="4" fill="#ffd4a4" />
      </g>
    </svg>
  )
}

function Programme({ events }: { events: FestivalEvent[] }) {
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(0)
  const titleId = useId()
  const previewId = useId()
  const options = ['All', ...new Set(events.map((event) => event.category))]
  const visible = events
    .map((event, i) => ({ event, i }))
    .filter(({ event }) => filter === 'All' || event.category === filter)
  const active = visible.find(({ i }) => i === selected) ?? visible[0]

  if (!active) return null

  const { event } = active
  const registration = event.registrationUrl
  return (
    <div className="programme">
      {options.length > 2 && (
        <div className="event-filters" role="group" aria-label="Filter events">
          {options.map((category) => (
            <button
              key={category}
              aria-pressed={category === filter}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}
      <div className="event-index" role="group" aria-label="Choose an event">
        {visible.map(({ event: entry, i }) => (
          <button
            key={entry.title}
            aria-pressed={active.i === i}
            aria-controls={previewId}
            onClick={() => setSelected(i)}
          >
            <span className="micro" aria-hidden="true">
              {number(i)} / {entry.category}
            </span>
            <span>{entry.title}</span>
          </button>
        ))}
      </div>
      <div className="programme-layout">
        <div className="event-instrument">
          <div
            className="event-stage"
            aria-hidden="true"
            onPointerMove={moveArtwork}
            onPointerLeave={(e) => {
              e.currentTarget.style.removeProperty('--art-x')
              e.currentTarget.style.removeProperty('--art-y')
            }}
          >
            <Dial position={visible.indexOf(active)} />
            <div className="event-figure">
              <Sculpture art={event.art} />
            </div>
          </div>
        </div>
        <article className="event-summary" id={previewId} aria-labelledby={titleId}>
          <div aria-live="polite" aria-atomic="true">
            <div className="event-copy" key={event.title}>
              <span className="micro">
                Event {number(active.i)} / {number(events.length - 1)} · {event.category}
              </span>
              <h3 id={titleId}>{event.title}</h3>
              <p>{event.description}</p>
              {!!event.details?.length && (
                <dl>
                  {event.details.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          <a
            className="button primary"
            href={registration || mailto('Registration enquiry for ' + event.title)}
            target={registration ? '_blank' : undefined}
            rel="noreferrer"
          >
            {registration ? 'Register now' : 'Ask about registration'} <ArrowUpRight size={18} />
          </a>
        </article>
      </div>
    </div>
  )
}

export function Events() {
  return (
    <section id="events" className="block reveal">
      <Heading>Events</Heading>
      <Programme events={site.events} />
    </section>
  )
}

export function PreEvents() {
  return (
    <section id="pre-events" className="block reveal">
      {site.preEvents.length ? (
        <>
          <Heading>Pre-events</Heading>
          <Programme events={site.preEvents} />
        </>
      ) : (
        <div className="split">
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
          <Impossible />
        </div>
      )}
    </section>
  )
}
