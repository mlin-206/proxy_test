import type { WebGLRenderer } from 'three'

export function renderResolution(renderer: WebGLRenderer, compact: boolean, desktopLimit: number) {
  let scale = 1
  let slow = 0
  let width = 0
  let height = 0
  const resize = () => {
    const { clientWidth, clientHeight } = renderer.domElement
    if (!clientWidth || !clientHeight) return
    const budget = compact ? 480_000 : 1_600_000
    const ratio = scale * Math.min(devicePixelRatio, compact ? 1.15 : desktopLimit, Math.sqrt(budget / (clientWidth * clientHeight)))
    if (ratio !== renderer.getPixelRatio()) renderer.setPixelRatio(ratio)
    if (width !== clientWidth || height !== clientHeight) {
      width = clientWidth
      height = clientHeight
      renderer.setSize(width, height, false)
    }
  }
  return {
    resize,
    sample(delta: number) {
      if (!compact || scale <= 0.65) return
      slow = delta > 0.045 ? slow + delta : Math.max(0, slow - delta * 0.7)
      if (slow < 0.9) return
      slow = 0
      scale = Math.max(0.65, scale * 0.82)
      resize()
    },
  }
}

export function frameClock(mobile: boolean) {
  const interval = 1000 / (mobile ? 30 : 60)
  let due = 0
  let previous: number | undefined
  return (now: number) => {
    if (document.hidden || now + 1 < due || now === previous) return 0
    due = due ? Math.max(due + interval, now + interval / 2) : now + interval
    const delta = Math.min((now - (previous ?? now - interval)) / 1000, 0.07)
    previous = now
    return delta
  }
}

export function visibleFrames(
  renderer: WebGLRenderer,
  elements: HTMLElement[],
  draw: (now: number, nearby: ReadonlySet<Element>) => void,
  onPause?: () => void,
) {
  const nearby = new Set<Element>()
  let running = false
  const frame = (now: number) => draw(now, nearby)
  function update() {
    const active = nearby.size > 0 && !document.hidden
    if (active === running) return
    running = active
    renderer.setAnimationLoop(active ? frame : null)
    if (!active) onPause?.()
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) nearby.add(entry.target)
      else nearby.delete(entry.target)
    }
    update()
  }, { rootMargin: '80px 0px' })
  elements.forEach((element) => observer.observe(element))
  document.addEventListener('visibilitychange', update)
  return () => {
    renderer.setAnimationLoop(null)
    observer.disconnect()
    document.removeEventListener('visibilitychange', update)
  }
}
