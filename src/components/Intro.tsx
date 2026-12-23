import { useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { Wordmark } from './Identity'

const tau = Math.PI * 2
const clamp = (v: number) => Math.max(0, Math.min(1, v))

// Rings travel out of a common vanishing point. Each contour is sampled
// around its circumference so waves can travel through the whole tunnel.
function tunnel(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const width = canvas.clientWidth,
    height = canvas.clientHeight
  const ratio = Math.min(1.5, devicePixelRatio)
  canvas.width = width * ratio
  canvas.height = height * ratio
  ctx.scale(ratio, ratio)
  ctx.translate(width / 2, height / 2)
  const unit = Math.min(width * 0.32, height * 0.24)
  const count = width < 700 ? 38 : 65
  const points = 160
  const angles = Array.from({ length: points + 1 }, (_, i) => {
    const a = (tau * i) / points
    return [Math.cos(a), Math.sin(a), Math.cos(3 * a), Math.sin(3 * a), Math.cos(5 * a), Math.sin(5 * a)]
  })
  return (t: number, progress: number) => {
    ctx.clearRect(-width / 2, -height / 2, width, height)
    ctx.globalCompositeOperation = 'lighter'
    const speed = t * 0.28 + progress * progress * 0.52
    for (let n = 0; n < count; n++) {
      const z = (n / count + speed) % 1
      const twist = 5 * z - t * 2.4
      const r = unit * (0.84 + 0.28 * z + z ** 5 * 3)
      const fold = 0.03 + 0.125 * Math.sin(z * 4 + 0.3) ** 2
      const ax = Math.cos(twist) * fold,
        ay = Math.sin(twist) * fold
      const bx = Math.cos(3 * twist) * 0.042,
        by = Math.sin(3 * twist) * 0.042
      ctx.globalAlpha = Math.sin(Math.PI * z) ** 0.75 * (0.19 + 0.5 * (1 - z))
      ctx.strokeStyle = n % 7 === 0 ? '#f8f2ce' : z < 0.55 ? '#ff6325' : '#48c7c4'
      ctx.lineWidth = n % 7 === 0 ? 1.4 : 0.8
      ctx.beginPath()
      for (const [x, y, x3, y3, x5, y5] of angles) {
        const radius = r * (1 + x3 * ax + y3 * ay + x5 * bx + y5 * by)
        ctx.lineTo(radius * x, radius * y)
      }
      ctx.stroke()
    }
    for (let n = 0; n < 240; n++) {
      const z = (n * 0.618 + speed * 0.6) % 1
      const a = 2.4 * n + t * 0.17
      const r = unit * (0.9 + z ** 3 * 4)
      const x = r * Math.cos(a),
        y = r * Math.sin(a)
      ctx.globalAlpha = Math.sin(z * Math.PI) * 0.78
      ctx.strokeStyle = n % 4 ? '#8edbd6' : '#ff8e45'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, y)
      const trail = 1.007 + 0.055 * z * z + 0.15 * progress ** 12
      ctx.lineTo(x * trail, y * trail)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    ctx.lineWidth = 1.6
    ctx.strokeStyle = '#ff8b44'
    ctx.beginPath()
    ctx.arc(0, 0, unit * 0.74, -Math.PI / 2, tau * progress - Math.PI / 2)
    ctx.stroke()
  }
}

export function Intro({ finish }: { finish: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const start = performance.now()
    const texture = new Image()
    texture.src = '/nebula.webp'
    let ready = false,
      frame = 0
    Promise.allSettled([texture.decode(), document.fonts.ready, import('../scene/sculpture')]).then(
      () => {
        ready = true
      },
    )
    let draw = tunnel(canvas.current!)
    function resize() {
      draw = tunnel(canvas.current!)
    }
    function tick(now: number) {
      const elapsed = (now - start) / 1000
      const progress = Math.min(ready ? 1 : 0.92, clamp(elapsed / 2))
      draw(elapsed, progress)
      if (progress === 1 || elapsed > 4) finish()
      else frame = requestAnimationFrame(tick)
    }
    function skip(e: KeyboardEvent) {
      if (e.key === 'Escape') finish()
    }
    window.addEventListener('keydown', skip)
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('resize', resize)
    }
  }, [finish])
  return (
    <div className="intro" role="dialog" aria-label="PROXY opening sequence">
      <canvas ref={canvas} aria-hidden="true" />
      <div className="seal">
        <div className="emblem" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <img key={i} src="/mark.svg" alt="" />
          ))}
        </div>
        <Wordmark />
      </div>
      <button onClick={finish} className="micro">
        Skip intro <ArrowRight size={16} />
      </button>
    </div>
  )
}
