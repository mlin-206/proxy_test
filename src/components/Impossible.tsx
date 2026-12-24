import { useState, type PointerEvent } from 'react'
import { RefreshCw } from 'lucide-react'

// The three congruent faces share their seams in projection, yet the
// near face of each beam becomes the far face at the opposite corner.
const face = 'M-12 -139.22H12L126.56 59.22H-78.56L-66.56 38.43H90.56Z'

function tilt(e: PointerEvent<HTMLButtonElement>) {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--tilt-x', (((e.clientY - top) / height - 0.5) * 2).toFixed(3))
  e.currentTarget.style.setProperty('--tilt-y', (((e.clientX - left) / width - 0.5) * 2).toFixed(3))
}

export function Impossible() {
  const [mirrored, setMirrored] = useState(false)
  return (
    <button
      type="button"
      className="impossible"
      aria-pressed={mirrored}
      onClick={() => setMirrored(!mirrored)}
      onPointerMove={tilt}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty('--tilt-x')
        e.currentTarget.style.removeProperty('--tilt-y')
      }}
    >
      <svg viewBox="-170 -160 340 280" aria-hidden="true">
        <defs>
          {[
            ['#ffe1a2', '#fe792d', '#70300e'],
            ['#a1f0e2', '#158681', '#043038'],
            ['#417478', '#0c343b', '#061e26'],
          ].map(([start, mid, end], i) => (
            <linearGradient id={'beam' + i} key={i} x1="0" y1="0" x2="0.4" y2="1">
              <stop stopColor={start} />
              <stop offset=".58" stopColor={mid} />
              <stop offset="1" stopColor={end} />
            </linearGradient>
          ))}
          <g id="paradox">
            {[0, 1, 2].map((i) => (
              <g key={i} transform={'rotate(' + i * 120 + ')'}>
                <g className="beam" style={{ animationDelay: i * 0.14 + 's' }}>
                  <path d={face} stroke="#e6f9dd" strokeWidth=".45" fill={'url(#beam' + i + ')'} />
                  <path d={face} className="beam-glint" fill="none" stroke="#fff1c7" strokeWidth="1.1" />
                </g>
              </g>
            ))}
          </g>
        </defs>
        <g className="paradox">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <g transform={'scale(' + Math.pow(0.42, n) + ')'} key={n}>
              <use href="#paradox" className="inset-loop" style={{ animationDelay: -n * 1.8 + 's' }} />
            </g>
          ))}
        </g>
      </svg>
      <span className="micro">
        <RefreshCw size={14} /> Flip perspective
      </span>
    </button>
  )
}
