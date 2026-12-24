import { Heading } from './Heading'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { site, mailto } from '../content'
import { Perspective } from './Perspective'
import { Wordmark } from './Identity'

export function About({ still }: { still: boolean }) {
  return (
    <section id="about" tabIndex={-1} className="block reveal">
      <div className="split">
        <Perspective still={still} />
        <div className="about-copy">
          <span className="micro label">The fourth dimension</span>
          <Heading>About PROXY</Heading>
          <p>{site.about}</p>
          <p>{site.intro}</p>
        </div>
      </div>
      <dl className="metrics">
        {site.stats.map(([value, label], i) => (
          <div key={label} style={{ animationDelay: i * 0.1 + 's' }}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
export function Sponsors() {
  return (
    <section id="sponsors" className="block reveal">
      <div className="section-head">
        <Heading>{site.sponsorHeading}</Heading>
        <a className="button outline" href={mailto('Sponsorship enquiry')}>
          Become a sponsor <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="partners">
        {site.sponsors.map(({ name, logo }) => (
          <img src={logo} key={name} alt={name} loading="lazy" decoding="async" />
        ))}
      </div>
    </section>
  )
}
export function Closing() {
  return (
    <div className="closing">
      <footer>
        <a href="#home" className="return" aria-label="Return through the portal">
          <Wordmark />
        </a>
        <div className="micro">
          <span>© PROXY CSE · {site.location}</span>
          <a href="/credits.txt" target="_blank" rel="noreferrer">
            Credits
          </a>
          <a href="#home">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </footer>
    </div>
  )
}
