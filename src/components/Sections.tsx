import { RotateCcw, ArrowUp, ArrowUpRight,  } from 'lucide-react'
import { site, mailto } from '../content'
import { Tesseract } from './Artwork'
import { Wordmark } from './Identity'

export function About({ still }: { still: boolean }) {
  return (
    <section id="about" className="block reveal">
      <div className="split">
        <div>
          <span className="micro label">The fourth dimension</span>
          <h2>About PROXY</h2>
          <p>{site.about}</p>
          <p>{site.intro}</p>
        </div>
        <Tesseract still={still} />
      </div>
      <dl className="stats">
        {site.stats.map(([value, name]) => (
          <div key={name}>
            <dt className="micro">{name}</dt>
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
        <h2>{site.sponsorHeading}</h2>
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
export function Closing({replay}:{replay? : ()=>void}) {

  return (
    <div className="closing">
      <footer>
        <Wordmark />
        <div className="micro">
          <span>© PROXY CSE · {site.location}</span>
          {replay && <button onClick={replay}><RotateCcw size={15}/>Replay intro</button>}
          <a href="#home">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </footer>
    </div>
  )
}
