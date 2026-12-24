import * as T from 'three'
import { exhibition } from './eventObject'
import { explorer, release } from './explorer'
import { hall, spacing } from './hall'
import { frameClock, renderResolution, visibleFrames } from './renderSettings'
import { isCompactDevice } from '../device'
import type { FestivalEvent } from '../content'

// The landing and the gallery share the same horizon. Receding rails, staircases
// and reflected light give the visitor scale as they move between exhibits.
const walkRate = 0.68
const walkerScale = 0.88
// The planted foot travels about 0.8 model units per second of the clip.
const strideSpeed = 0.8 * walkerScale

export function mountPassage(canvas: HTMLCanvasElement, rooms: HTMLElement[], onReady: () => void) {
  const compact = isCompactDevice()
  const tick = frameClock(compact)
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: !compact })
  const resolution = renderResolution(renderer, compact, 1.45)
  renderer.autoClear = false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(39, 1, 0.1, 65)
  const display = exhibition(compact)
  const models = new Map<string, T.Group>()
  const architecture = hall()
  const actor = explorer()
  const key = new T.DirectionalLight(0xffd6a4, 3)
  key.position.set(2, 6, 3)
  const sky = new T.DirectionalLight(0x70ffef, 2)
  sky.position.set(-3, 3, -4)
  scene.add(
    architecture.group,
    actor.walker,
    key,
    sky,
    new T.AmbientLight(0xffead7, 1.7),
  )
  const pointer = new T.Vector2(),
    target = new T.Vector2()
  function move(e: PointerEvent) {
    target.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight)
  }
  const observer = new ResizeObserver(resolution.resize)
  observer.observe(canvas)
  if (!compact) window.addEventListener('pointermove', move, { passive: true })
  resolution.resize()
  let previous = scrollY,
    speed = 0
  const walks = new Map<HTMLElement, { position: number; phase: number; weight: number }>()
  let ready = false
  const stopFrames = visibleFrames(renderer, rooms, (now, nearby) => {
    const delta = tick(now)
    if (!delta || !actor.settled) return
    resolution.sample(delta)
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const time = now * 0.001
    pointer.lerp(target, 1 - Math.exp(-4 * delta))
    speed = T.MathUtils.damp(speed, Math.min(1, Math.abs(scrollY - previous) / (delta * 400)), 7, delta)
    previous = scrollY
    const masks: string[] = []
    renderer.clear()
    for (const room of rooms) {
      if (!nearby.has(room)) continue
      const rect = room.getBoundingClientRect()
      const mode = room.dataset.scene!
      const gate = mode === 'gate'
      const x = rect.left + rect.width * 0.5
      const y = rect.top + rect.height * 0.47
      const { width, height } = rect
      if (rect.top > h * 1.04 || y + height * 0.75 < 0 || width < 1 || height < 1) continue
      const halfWidth = width * (gate ? 0.74 : 0.69),
        halfHeight = height * 0.675
      masks.push(
        `radial-gradient(ellipse ${halfWidth}px ${halfHeight}px at ${x}px ${y}px, black 40%,transparent 100%)`,
      )
      renderer.setViewport(x - halfWidth, h - y - halfHeight, 2 * halfWidth, 2 * halfHeight)
      camera.aspect = halfWidth / halfHeight
      camera.fov =
        (2 * Math.atan(Math.max(1, (height / width) * 0.94) * 0.385 * 1.35) * 180) / Math.PI
      camera.updateProjectionMatrix()
      const desired = Number(room.dataset.position || 0)
      const exhibit = !gate
      let offset = desired
      let walkPhase = 0
      let walkWeight = 0
      if (exhibit) {
        const walk = walks.get(room) ?? { position: desired, phase: 0, weight: 0 }
        const distance = desired - walk.position
        const travel = Math.abs(distance) < 0.001
          ? distance
          : T.MathUtils.clamp(distance * (1 - Math.exp(-5 * delta)), -delta, delta)
        walk.position += travel
        const pace = Math.min(1, Math.abs(travel) / (delta * 0.12))
        walk.phase += delta * walkRate * pace
        walk.weight = T.MathUtils.damp(walk.weight, pace, 12, delta)
        if (walk.weight < 0.005 && pace === 0) walk.weight = 0
        walks.set(room, walk)
        offset = walk.position
        walkPhase = walk.phase
        walkWeight = walk.weight
      }
      const depth = (h / 2 - y) / h

      camera.position.set(
        pointer.x * 0.86 + Math.sin(offset * Math.PI * 2) * 0.22,
        0.4 + pointer.y * 0.41 + depth * 1.5,
        10,
      )
      camera.lookAt(0, -0.14, 0)
      architecture.update(mode, offset, walkPhase * strideSpeed)
      models.forEach((model) => (model.visible = false))
      if (exhibit) {
        const art = room.dataset.art?.split(',') || []
        for (
          let i = Math.max(0, Math.floor(offset) - 1);
          i <= Math.min(art.length - 1, Math.ceil(offset) + 1);
          i++
        ) {
          const id = i + art[i]
          let object = models.get(id)
          if (!object) {
            object = display.build(art[i] as FestivalEvent['art'])
            models.set(id, object)
            scene.add(object)
          }
          object.visible = true
          object.position.set((i - offset) * spacing, 0.95 + Math.sin(time + i) * 0.11, -0.3)
          object.rotation.set(0.36 + pointer.y * 0.35, time * 0.21 + i * 0.63 + pointer.x * 0.58, 0)
          object.scale.setScalar(1.18)
        }
      }
      const walker = actor.walker
      walker.scale.setScalar(walkerScale)
      walker.position.set(exhibit ? -1.05 : 0, -1.49, 1.38)
      walker.rotation.y = exhibit ? -Math.PI / 2 : 0
      actor.animate(exhibit ? walkPhase : Math.abs(depth) * 4, exhibit ? walkWeight : speed)
      renderer.clearDepth()
      renderer.render(scene, camera)
    }
    const mask = masks.join(',') || 'none'
    if (canvas.style.maskImage !== mask) canvas.style.maskImage = mask
    if (masks.length > 0 && !ready) {
      ready = true
      onReady()
    }
  }, () => {
    renderer.clear()
    canvas.style.maskImage = 'none'
    previous = scrollY
    speed = 0
  })
  return () => {
    stopFrames()
    observer.disconnect()
    window.removeEventListener('pointermove', move)
    actor.dispose()
    display.dispose()
    release(scene)
    renderer.dispose()
  }
}
