import { useRef, useState, useEffect, type FormEvent } from 'react'
import { ArrowRight, MapPin, Mail, Instagram, Linkedin, Phone } from 'lucide-react'
import { site, mailto } from '../content'
import './contact.css'

function Fold({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (still) return
    const canvas = ref.current!
    let cancelled = false
    let dispose: (() => void) | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        import('../scene/fold')
          .then(({ mountFold }) => {
            if (cancelled) return
            dispose = mountFold(canvas, still, () => setActive(false))
            setActive(!!dispose)
          })
          .catch(() => setActive(false))
      },
      { rootMargin: '160px 0px', threshold: 0.08 },
    )
    observer.observe(box.current!)
    return () => {
      cancelled = true
      observer.disconnect()
      dispose?.()
    }
  }, [still])
  return (
    <div ref={box} className={'fold' + (active ? ' active' : '')} aria-hidden="true">
      {(still || !active) && <img src="/fold.webp" alt="" loading="lazy" />}
      {!still && <canvas ref={ref} />}
    </div>
  )
}

function MessageForm() {
  const [prepared, setPrepared] = useState(false)
  function compose(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const message = [data.get('message'), '', data.get('name'), data.get('email')].join('\r\n')
    window.location.href = mailto(String(data.get('subject'))) + '&body=' + encodeURIComponent(message)
    setPrepared(true)
  }
  return (
    <form onSubmit={compose} onChange={() => setPrepared(false)}>
      <h3>Send Us a Message</h3>
      <div className="field-pair">
        <input
          name="name"
          autoComplete="name"
          placeholder="Your Name"
          aria-label="Your name"
          required
          maxLength={100}
        />
        <input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Your Email"
          aria-label="Your email"
          required
          maxLength={150}
        />
      </div>
      <input name="subject" placeholder="Subject" aria-label="Subject" required maxLength={120} />
      <textarea
        name="message"
        rows={4}
        placeholder="Your Message..."
        aria-label="Your message"
        required
        maxLength={1200}
      />
      <div className="compose">
        <button className="button outline" type="submit">
          Send Message <ArrowRight size={18} />
        </button>
        <small role="status">
          {prepared
            ? 'Send the draft in your email app. If it didn’t open, use the email link.'
            : 'Opens a draft in your email app.'}
        </small>
      </div>
    </form>
  )
}

export function Contact({ still }: { still: boolean }) {
  const { contact } = site
  return (
    <section id="contact" className="block reveal">
      <div className="contact-intro">
        <Fold still={still} />
        <div>
          <span className="micro">Get in touch</span>
          <h2>
            Contact
            <br /> Us
          </h2>
          <p>
            Have a question, an idea,
            <br /> or just want to say hi?
          </p>
          <p>We’d love to hear from you.</p>
        </div>
      </div>
      <div className="contact-grid">
        <aside>
          <a href={'mailto:' + contact.email}>
            <Mail />
            <span>
              <strong>Email Us</strong>
              {contact.email}
            </span>
          </a>
          <a href={contact.map} target="_blank" rel="noreferrer">
            <MapPin />
            <span>
              <strong>Visit Us</strong>
              {contact.address}
            </span>
          </a>
          <a href={contact.instagram} target="_blank" rel="noreferrer">
            <Instagram />
            <span>
              <strong>Follow Us</strong>
              {contact.instagram.replace(/^https?:\/\/(www\.)?instagram.com\//, '@').replace(/\/$/, '')}
            </span>
          </a>
          <div className="coordinators">
            {contact.coordinators.map(({ name, phone }) => (
              <a
                key={name}
                href={'tel:' + phone.replaceAll(' ', '')}
                aria-label={'Call ' + name + ' ' + phone}
              >
                <Phone />
                {name}
              </a>
            ))}
            <a href={contact.linkedin} target="_blank" aria-label="LinkedIn" rel="noreferrer">
              <Linkedin />
            </a>
          </div>
        </aside>
        <MessageForm />
      </div>
      <div className="contact-end micro">
        <i />
        Let’s build
        <br />
        something together
      </div>
    </section>
  )
}
