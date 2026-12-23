import { useId } from 'react'
import type { FestivalEvent } from '../content'

export function Artwork({ art }: { art: FestivalEvent['art'] }) {
  const id = useId()
  const ink = ['orbit', 'grid', 'pulse'].includes(art)
    ? ['#85e1d7', '#138795', '#feeac0']
    : ['#ff893c', '#97300d', '#ffeec3']
  return (
    <svg aria-hidden="true" viewBox="-170 -115 340 230" className="artwork" fill="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={ink[2]} />
          <stop offset=".28" stopColor={ink[0]} />
          <stop offset=".5" stopColor={ink[1]} />
          <stop offset=".81" stopColor={ink[0]} />
          <stop offset="1" stopColor={ink[2]} />
        </linearGradient>
      </defs>
      <g stroke={'url(#' + id + ')'} strokeWidth="1.35">
        {Array.from({ length: 42 }, (_, i) => {
          const t = i / 41,
            a = t * Math.PI * 2
          switch (art) {
            case 'orbit':
              return (
                <ellipse key={i} rx="108" ry="40" transform={'rotate(' + t * 180 + ') translate(0 9)'} />
              )
            case 'wave':
              return (
                <path
                  key={i}
                  d={`M-138 ${-55 + i * 2} C-32 ${-165 + i * 7} 5 ${178 - i * 7} 138 ${49 - i * 2}`}
                  transform="rotate(-18)"
                />
              )
            case 'grid':
              return (
                <rect
                  key={i}
                  x="-66"
                  y="-66"
                  width="132"
                  height="132"
                  rx="5"
                  transform={`translate(${40 - 80 * t} ${-24 + 48 * t}) rotate(${90 * t})`}
                />
              )
            case 'knot':
              return (
                <ellipse
                  key={i}
                  rx="76"
                  ry="34"
                  transform={`translate(${48 * Math.cos(a * 2)} ${48 * Math.sin(a * 2)}) rotate(${t * 540})`}
                />
              )
            case 'pulse':
              return (
                <ellipse
                  key={i}
                  rx={22 + 12 * Math.sin(a * 2)}
                  ry={60 + 24 * Math.cos(a * 2)}
                  transform={`rotate(-22) translate(${t * 176 - 88} 0)`}
                />
              )
            default:
              return (
                <path
                  key={i}
                  d="M0 -109 96 68H-96Z"
                  transform={`rotate(${t * 85}) scale(${1 - t * 0.7})`}
                />
              )
          }
        })}
      </g>
    </svg>
  )
}
