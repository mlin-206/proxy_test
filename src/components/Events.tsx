import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { mailto, site, number, type FestivalEvent } from '../content'
import { Artwork } from './Artwork'

function Details({ event, close }: { event: FestivalEvent; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const register = event.registrationUrl
  useEffect(() => {
    const modal = ref.current!
    modal.showModal()
    return () => modal.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="event-name"
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close()
      }}
    >
      <article>
        <button
          className="circle dismiss"
          aria-label="Close details"
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <div className="event-visual">
          <Artwork art={event.art} />
        </div>
        <div className="details">
          <div className="micro">{event.category}</div>
          <h3 id="event-name">{event.title}</h3>
          <p>{event.description}</p>
          <dl>
            {event.details?.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <a
            className="button primary"
            href={register || mailto('Registration enquiry for ' + event.title)}
            target={register ? '_blank' : undefined}
            rel="noreferrer"
          >
            {register ? 'Register now' : 'Ask about registration'} <ArrowUpRight size={18} />
          </a>
          {!register && (
            <small>Registration link coming soon. Email the festival team for updates.</small>
          )}
        </div>
      </article>
    </dialog>
  )
}

function Cards({ events }: { events: FestivalEvent[] }) {
  const [selected, setSelected] = useState<FestivalEvent>()
  return (
    <>
      <div className="cards">
        {events.map((event, i) => (
          <button
            key={event.title}
            className="event-card"
            aria-haspopup="dialog"
            onClick={() => setSelected(event)}
          >
            <span className="micro">
              <span>{event.category}</span>
              <span>{number(i)}</span>
            </span>
            <Artwork art={event.art} />
            <span className="event-name">
              {event.title}
              <span className="circle">
                <ArrowUpRight />
              </span>
            </span>
          </button>
        ))}
      </div>
      {selected && <Details event={selected} close={() => setSelected(undefined)} />}
    </>
  )
}

export function Events() {
  const [filter, setFilter] = useState('All')
  const options = ['All', ...new Set(site.events.map((item) => item.category))]
  const events = site.events.filter((event) => filter === 'All' || event.category === filter)
  return (
    <section id="events" className="block reveal">
      <div className="section-head">
        <h2>Events</h2>
        <div className="filters" role="group" aria-label="Filter events">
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
      </div>
      <Cards events={events} />
    </section>
  )
}

export function PreEvents() {
  return (
    <section id="pre-events" className="block reveal">
      {site.preEvents.length ? (
        <>
          <h2>Pre-events</h2>
          <Cards events={site.preEvents} />
        </>
      ) : (
        <div className="split">
          <div>
            <span className="micro label">Coming soon</span>
            <h2>Pre-events</h2>
            <p>{site.preEventMessage}</p>
            <a className="button outline" href={site.contact.instagram} target="_blank" rel="noreferrer">
              Follow on Instagram <ArrowUpRight size={18} />
            </a>
          </div>
          <div className="echo" aria-hidden="true">
            {Array.from({ length: 13 }, (_, i) => (
              <i
                key={i}
                style={{
                  transform: `rotateX(62deg) translateZ(${(i - 6) * 17}px) scale(${1 - 0.012 * (i - 6) ** 2})`,
                  animationDelay: i * 0.085 + 's',
                }}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
