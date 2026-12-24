import { useEffect, useRef } from 'react'
import { afterOpening } from '../opening'

export function Atmosphere({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || still) return
    const rooms = Array.from(document.querySelectorAll<HTMLElement>('.world-stage'))
    let stopped = false
    let dispose: (() => void) | undefined
    const stop = () => {
      stopped = true
      canvas.parentElement?.classList.add('failed')
      canvas.classList.remove('active')
      dispose?.()
      dispose = undefined
    }
    canvas.addEventListener('webglcontextlost', stop)
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      Promise.all([import('../scene/passage'), afterOpening()])
        .then(([{ mountPassage }]) => {
          if (stopped) return
          dispose = mountPassage(canvas, rooms, () => {
            canvas.parentElement?.classList.remove('failed')
            canvas.classList.add('active')
          })
        })
        .catch(stop)
    }, { rootMargin: '320px' })
    rooms.forEach((room) => observer.observe(room))
    return () => {
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', stop)
      stop()
    }
  }, [still])
  return (
    <div className="atmosphere" aria-hidden="true">
      {!still && <canvas ref={ref} />}
    </div>
  )
}
