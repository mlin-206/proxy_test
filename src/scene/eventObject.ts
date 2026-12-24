import * as THREE from 'three'
import type { FestivalEvent } from '../content'

// Sample a virtual studio on a sphere. The bright strips give the bevels a
// readable reflection without an environment-map bake on the visitor's GPU.
function studioReflection() {
  const size = 160
  const pixels = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (2 * x + 1) / size - 1
      const ny = (2 * y + 1) / size - 1
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))
      const rx = 2 * nx * nz,
        ry = 2 * ny * nz,
        rz = 2 * nz * nz - 1
      const horizon = 0.48 * Math.exp(-25 * (ry + 0.32) ** 2)
      const strip = 0.88 * Math.exp(-30 * (ry - 0.57 + rx * 0.23) ** 4)
      const rim = 0.66 * Math.exp(-14 * (rx + 0.78) ** 2 - 1.8 * (ry + 0.12) ** 2)
      const value = Math.min(1, 0.12 + horizon + strip + rim + 0.16 * (1 - rz))
      const i = (y * size + x) * 4
      pixels.fill(Math.round(255 * value), i, i + 3)
      pixels[i + 3] = 255
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}

export function mountEventObject(canvas: HTMLCanvasElement, art: FestivalEvent['art']) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65))
  renderer.setClearColor(0, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.28
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 50)
  camera.position.set(4.5, 3.4, 6.2)
  camera.lookAt(0, 0, 0)
  const reflection = studioReflection()
  const metal = (color: string) => new THREE.MeshMatcapMaterial({ color, matcap: reflection })
  const bronze = metal('#ff862e')
  const silver = metal('#ccede3')
  const graphite = metal('#496d68')
  const frame = new THREE.Shape()
  frame.moveTo(-1, -1)
  frame.lineTo(1, -1)
  frame.lineTo(1, 1)
  frame.lineTo(-1, 1)
  frame.closePath()
  const hole = new THREE.Path()
  hole.moveTo(-0.81, -0.81)
  hole.lineTo(-0.81, 0.81)
  hole.lineTo(0.81, 0.81)
  hole.lineTo(0.81, -0.81)
  hole.closePath()
  frame.holes.push(hole)
  const geometry = new THREE.ExtrudeGeometry(frame, {
    depth: 0.105,
    bevelEnabled: true,
    bevelSize: 0.032,
    bevelThickness: 0.034,
    bevelSegments: 3,
  })
  geometry.center()
  function build(shape: FestivalEvent['art']) {
    const object = new THREE.Group()
    const knot =
      shape === 'wave' || shape === 'knot'
        ? new THREE.TorusKnotGeometry(1.06, 0.25, 144, 6, 2, 3)
        : undefined
    if (knot) {
      object.add(new THREE.Mesh(knot, bronze))
      const wire = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.06, 0.268, 112, 6, 2, 3),
        new THREE.MeshBasicMaterial({ color: '#f8d7a2', wireframe: true }),
      )
      object.add(wire)
    } else {
      const cage = shape === 'grid' || shape === 'orbit'
      const count = cage ? 6 : 12
      for (let i = 0; i < count; i++) {
        const ring = new THREE.Mesh(
          geometry,
          cage ? (i % 2 ? graphite : silver) : i < 4 ? graphite : i < 8 ? bronze : silver,
        )
        if (cage) {
          const axis = i % 3
          ring.rotation.set(axis === 1 ? Math.PI / 2 : 0, axis === 0 ? Math.PI / 2 : 0, 0)
          ring.position.setComponent(axis, i < 3 ? 1 : -1)
        } else {
          ring.rotation.set(-Math.PI / 2, 0, i * 0.116)
          ring.position.y = (i - 5.5) * 0.197
        }
        object.add(ring)
      }
      if (cage) {
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.94), bronze)
        object.add(core)
      }
    }
    return object
  }
  const models = new Map<FestivalEvent['art'], THREE.Group>()
  let object = build(art)
  models.set(art, object)
  scene.add(object)
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const newScale = new THREE.Vector3(1, 1, 1)
  const pointer = new THREE.Vector2()
  const lean = new THREE.Vector2()
  const aim = (e: PointerEvent) => pointer.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5)
  window.addEventListener('pointermove', aim, { passive: true })
  let frameId = 0,
    previous = 0,
    visible = false,
    lost = false
  function draw(now: number) {
    frameId = 0
    if (lost) return
    if (visible && !document.hidden && !preference.matches) {
      const dt = Math.min((now - previous) / 1000, 0.04)
      object.scale.lerp(newScale, 1 - Math.exp(-8 * dt))
      lean.lerp(pointer, 1 - Math.exp(-4 * dt))
      object.rotation.y += dt * 0.22
      object.rotation.x = lean.y * 0.42
      object.rotation.z = -lean.x * 0.26
      frameId = requestAnimationFrame(draw)
    }
    previous = now
    renderer.render(scene, camera)
    canvas.style.opacity = '1'
    canvas.previousElementSibling?.setAttribute('hidden', '')
  }
  function restart() {
    cancelAnimationFrame(frameId)
    if (!lost && visible && !document.hidden) draw(performance.now())
  }
  function contextLost() {
    lost = true
    cancelAnimationFrame(frameId)
    frameId = 0
    canvas.style.opacity = '0'
    canvas.previousElementSibling?.removeAttribute('hidden')
  }
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    restart()
  })
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    cancelAnimationFrame(frameId)
    draw(performance.now())
  })
  viewport.observe(canvas)
  resize.observe(canvas)
  preference.addEventListener('change', restart)
  document.addEventListener('visibilitychange', restart)
  canvas.addEventListener('webglcontextlost', contextLost)
  function dispose() {
    viewport.disconnect()
    resize.disconnect()
    preference.removeEventListener('change', restart)
    document.removeEventListener('visibilitychange', restart)
    window.removeEventListener('pointermove', aim)
    canvas.removeEventListener('webglcontextlost', contextLost)
    cancelAnimationFrame(frameId)
    const geometries = new Set<THREE.BufferGeometry>([geometry])
    const materials = new Set<THREE.Material>([silver, bronze, graphite])
    models.forEach((model) =>
      model.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          geometries.add(node.geometry)
          materials.add(node.material)
        }
      }),
    )
    geometries.forEach((item) => item.dispose())
    materials.forEach((item) => item.dispose())
    reflection.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  function select(shape: FestivalEvent['art']) {
    if (shape === art) return
    scene.remove(object)
    art = shape
    object = models.get(shape) ?? build(shape)
    models.set(shape, object)
    object.scale.setScalar(preference.matches ? 1 : 0.78)
    scene.add(object)
    restart()
  }
  return { select, dispose }
}
