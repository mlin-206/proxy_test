import { useState, type FormEvent } from 'react'
import { ArrowRight, MapPin, Mail, Instagram, Linkedin, Phone } from 'lucide-react'
import { site, mailto } from '../content'
import './contact.css'

function MessageForm() {
  const [prepared, setPrepared] = useState(false)
  function compose(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const message = [data.get('message'), '', data.get('name'), data.get('email')].join('\r\n')
    window.location.href =
      mailto(String(data.get('subject'))) + '&body=' + encodeURIComponent(message)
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

export function Contact() {
  const { contact } = site
  return (
    <section id="contact" className="block reveal">
      <h2>Contact us</h2>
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
              {contact.instagram
                .replace(/^https?:\/\/(www\.)?instagram.com\//, '@')
                .replace(/\/$/, '')}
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
    </section>
  )
}
