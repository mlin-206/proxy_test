import { Heading } from './Heading'
import { RotateCcw, ArrowUp, ArrowUpRight } from 'lucide-react'
import { site, mailto } from '../content'
import { Perspective } from './Perspective'
import { DisplayMark, Wordmark } from './Identity'

export function About({ still }: { still: boolean }) {
  return (
    <section id="about" className="block reveal">
      <div className="about-layout">
        <Perspective still={still} />
        <h2 aria-label="About PROXY">
          <span>About</span>
          <DisplayMark />
        </h2>
      </div>
      <p>
        {site.about} {site.intro}
      </p>
      <div className="about-code" aria-hidden="true" />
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
          <img src={logo} key={name} alt={name} loading="lazy" />
        ))}
      </div>
    </section>
  )
}
export function Closing({ replay }: { replay?: () => void }) {
  return (
    <div className="closing">
      <footer>
        <Wordmark />
        <div className="micro">
          <span>© PROXY CSE · {site.location}</span>
          {replay && (
            <button onClick={replay}>
              <RotateCcw size={15} />
              Replay intro
            </button>
          )}
          <a href="#home">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </footer>
    </div>
  )
}
