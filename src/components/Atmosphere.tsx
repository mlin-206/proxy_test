import { useEffect, useRef } from 'react'

// One field spans the page. The phase moves with document travel so the
// filaments and lights cross section boundaries without restarting.
export function Atmosphere({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let w = 0,
      h = 0,
      frame = 0,
      last = 0,
      px = 0.5,
      py = 0.5,
      x = 0.5,
      y = 0.5
    const dust = Array.from({ length: 200 }, (_, i) => [
      (i * 0.618) % 1,
      (i * 0.7331) % 1,
      (i * 0.3083) % 1,
    ])
    function paint(now: number) {
      if (!still) frame = requestAnimationFrame(paint)
      if (!still && now - last < 35) return
      last = now
      const scroll = still ? h : window.scrollY
      if (scroll < h * 0.035) return
      const t = now * 0.00024
      x += (px - x) * 0.055
      y += (py - y) * 0.055
      const phase = (scroll / h) * 1.56
      ctx.clearRect(0, 0, w, h)
      const mid = h * 0.52 + Math.sin(t + phase) * h * 0.29
      const amplitude = Math.min(h * 0.36, w * 0.26)
      ctx.lineWidth = 0.8
      const gradient = ctx.createLinearGradient(0, 0, w, 0)
      gradient.addColorStop(0, '#ff884d6b')
      gradient.addColorStop(0.27, '#f38b4b12')
      gradient.addColorStop(0.5, '#8deae100')
      gradient.addColorStop(0.83, '#27b6b529')
      gradient.addColorStop(1, '#c9f3ec5c')
      ctx.strokeStyle = gradient
      for (let i = 0; i < 32; i++) {
        const d = i / 31
        ctx.beginPath()
        for (let j = 0; j <= 80; j++) {
          const u = j / 80
          const lift = Math.exp(-14 * (u - x) ** 2) * (y - 0.5)
          const a = u * 8 + t + phase + d * 1.25
          ctx.lineTo(
            w * u,
            mid + amplitude * (Math.sin(a) + 0.46 * Math.cos(1.6 * a + d + t) + lift + 0.21 * d),
          )
        }
        ctx.stroke()
      }
      for (const [u, v, z] of dust) {
        const velocity = 0.18 + 0.68 * z
        const dx = u * w + 18 * Math.sin(v * 62 + t) + 40 * z * (x - 0.5)
        const dy = (((v * h - scroll * velocity - 40 * t * velocity) % h) + h) % h
        ctx.fillStyle = z > 0.74 ? '#ff9656aa' : '#c9fff952'
        const size = 1 + z * z
        ctx.fillRect(dx, dy, size, size)
      }
      canvas.style.setProperty('--light-x', 50 + 50 * Math.cos(phase * 0.9 + t * 0.65) + '%')
      canvas.style.setProperty('--light-y', 45 + 40 * Math.sin(phase + t * 0.37) + '%')
    }
    function resize() {
      w = canvas.clientWidth
      h = canvas.clientHeight
      const ratio = Math.min(devicePixelRatio, 1, 1100 / w)
      canvas.width = w * ratio
      canvas.height = h * ratio
      ctx.scale(ratio, ratio)
      if (still) paint(0)
    }
    function move(e: PointerEvent) {
      px = e.clientX / w
      py = e.clientY / h
    }
    resize()
    if (!still) frame = requestAnimationFrame(paint)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [still])
  return (
    <div className="atmosphere" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}
