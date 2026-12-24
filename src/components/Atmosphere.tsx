import { useEffect, useRef } from 'react'

export function Atmosphere({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || still) return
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
    import('../scene/passage')
      .then(({ mountPassage }) => {
        if (stopped) return
        dispose = mountPassage(canvas)
        canvas.parentElement?.classList.remove('failed')
        canvas.classList.add('active')
      })
      .catch(stop)
    return () => {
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
