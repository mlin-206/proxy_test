import { useEffect, useRef } from 'react'
import { site } from '../content'

const rects = [
  [50, 28, 643, 452],
  [10, 61, 647, 450],
  [249, 178, 218, 171],
  [221, 207, 220, 172],
]
const corners = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
]
// Four linked rectangles form the 16 projected vertices of a tesseract.
// Two receding faces follow the pointer with opposite parallax.
export function Perspective({ still }: { still: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (still) return
    const svg = ref.current!
    const paths = svg.querySelectorAll('polygon')
    const edges = svg.querySelectorAll('line')
    let px = 0,
      py = 0,
      x = 0,
      y = 0,
      frame = 0,
      last = 0
    function move(event: PointerEvent) {
      const box = svg.getBoundingClientRect()
      px = ((event.clientX - box.left) / box.width - 0.5) * 56
      py = ((event.clientY - box.top) / box.height - 0.5) * 45
    }
    function reset() {
      px = py = 0
    }
    function draw(t: number) {
      frame = requestAnimationFrame(draw)
      if (t - last < 32) return
      last = t
      x += (px - x) * 0.12
      y += (py - y) * 0.12
      const offsetX = x + 9 * Math.sin(t * 0.001)
      const offsetY = y + 8 * Math.cos(t * 0.0012)
      const sets = rects.map(([left, top, w, h], i) => {
        const d = [0.64, -0.25, 1.05, -0.56][i]
        const points = corners.map(([u, v]) => [left + w * u + d * offsetX, top + h * v + d * offsetY])
        paths[i].setAttribute('points', points.join(' '))
        return points
      })
      pairs.forEach(([a, b], i) =>
        corners.forEach((_, c) => {
          const line = edges[i * 4 + c]
          const [ax, ay] = sets[a][c],
            [bx, by] = sets[b][c]
          line.setAttribute('x1', String(ax))
          line.setAttribute('y1', String(ay))
          line.setAttribute('x2', String(bx))
          line.setAttribute('y2', String(by))
        }),
      )
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) draw(performance.now())
    })
    observer.observe(svg)
    svg.addEventListener('pointermove', move)
    svg.addEventListener('pointerleave', reset)
    return () => {
      observer.disconnect()
      svg.removeEventListener('pointermove', move)
      svg.removeEventListener('pointerleave', reset)
      cancelAnimationFrame(frame)
    }
  }, [still])
  return (
    <div className="perspective">
      <svg ref={ref} viewBox="0 0 710 540" strokeWidth="1.45" fill="none" aria-hidden="true">
        {rects.map(([x, y, w, h], i) => (
          <polygon
            key={i}
            pathLength={1}
            points={corners.map(([u, v]) => [x + u * w, y + v * h]).join(' ')}
            stroke={i % 2 ? '#e4fcfd' : '#ffb379'}
          />
        ))}
        {pairs.map(([a, b], i) =>
          corners.map(([u, v], j) => (
            <line
              key={i * 4 + j}
              pathLength={1}
              stroke={i === 0 ? '#eb985a' : '#e7fdff'}
              x1={rects[a][0] + u * rects[a][2]}
              y1={rects[a][1] + v * rects[a][3]}
              x2={rects[b][0] + u * rects[b][2]}
              y2={rects[b][1] + v * rects[b][3]}
            />
          )),
        )}
      </svg>
      <dl>
        {site.stats.slice(0, 5).map(([value, label], i) => (
          <div key={label} style={{ animationDelay: 0.56 + i * 0.08 + 's' }}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
const pairs = [
  [0, 2],
  [1, 3],
  [0, 1],
  [2, 3],
]
