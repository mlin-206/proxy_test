import { useEffect, useId, useRef } from 'react'
import type { FestivalEvent } from '../content'

// Rotate a hypercube through the XW and YZ planes, then project twice.
export function Tesseract({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let frame = 0,
      angle = 0.32,
      progress = still ? 1 : 0,
      last = 0
    const rotate = (a: number, b: number, t: number) => [
      a * Math.cos(t) - b * Math.sin(t),
      b * Math.cos(t) + a * Math.sin(t),
    ]
    function draw(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!still) {
        frame = requestAnimationFrame(draw)
        if (dt < 0.001) return
        angle += dt * 0.28
        progress = Math.min(1, progress + dt * 0.62)
      }
      const points = Array.from({ length: 16 }, (_, i) => {
        const [x, w] = rotate(i & 1 ? 1 : -1, i & 8 ? 1 : -1, angle)
        const [y, z] = rotate(i & 2 ? 1 : -1, i & 4 ? 1 : -1, angle * 0.67)
        const [u, v] = rotate(x, y, angle * 0.24)
        const scale = 134 / (1 - w / 3 - z / 5)
        return [440 + u * scale, 440 + v * scale]
      })
      ctx.clearRect(0, 0, 880, 880)
      ctx.lineWidth = 2
      points.forEach(([x, y], i) => {
        for (const edge of [1, 2, 4, 8]) {
          if (i & edge) continue
          const [u, v] = points[i | edge]
          const f = Math.min(1, Math.max(0, progress * 2 - i / 16))
          ctx.strokeStyle = edge === 8 ? '#ff813d' : i & 8 ? '#d4edebaa' : '#ffb566c9'
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + (u - x) * f, y + (v - y) * f)
          ctx.stroke()
        }
        ctx.fillStyle = '#fff9dc'
        ctx.beginPath()
        ctx.arc(x, y, 5 * progress, 0, 2 * Math.PI)
        ctx.fill()
      })
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) draw(performance.now())
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [still])
  return (
    <div className="tesseract" aria-hidden="true">
      <canvas width="880" height="880" ref={ref} />
    </div>
  )
}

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
