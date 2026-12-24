import * as T from 'three'

// One vertex per sign combination. Each bit flip follows one edge of the 4-cube.
export function hypercube(control: HTMLButtonElement) {
  const group = new T.Group()
  const vertices = Array.from({ length: 16 }, () => new T.Vector3())
  const links: [number, number][] = []
  for (let i = 0; i < 16; i++)
    for (const bit of [1, 2, 4, 8]) if (!(i & bit)) links.push([i, i | bit])
  const beams = new T.InstancedMesh(
    new T.CylinderGeometry(1, 1, 1, 8),
    new T.MeshPhongMaterial({ shininess: 85, specular: 0xffffff }),
    32,
  )
  const joints = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.068, 1),
    new T.MeshPhongMaterial({ color: 0xffab53, emissive: 0x7d2d03, shininess: 95 }),
    16,
  )
  const signals = new T.InstancedMesh(
    new T.SphereGeometry(0.026, 8, 6),
    new T.MeshBasicMaterial({ color: 0xfffbdc }),
    32,
  )
  group.add(beams, joints, signals)
  for (const mesh of [beams, joints, signals]) mesh.frustumCulled = false
  const orange = new T.Color(0xff771e),
    silver = new T.Color(0x81dada)
  const axis = new T.Vector3(0, 1, 0),
    dir = new T.Vector3(),
    obj = new T.Object3D()
  let drag = 0,
    offset = 0,
    held = false,
    start = 0,
    lastX = 0,
    lastMove = 0,
    base = 0,
    velocity = 0
  const down = (e: PointerEvent) => {
    start = lastX = e.clientX
    base = drag
    velocity = 0
    held = true
    control.setPointerCapture(e.pointerId)
    control.classList.add('dragging')
  }
  const move = (e: PointerEvent) => {
    if (!held) return
    velocity = (e.clientX - lastX) * 0.016
    lastX = e.clientX
    lastMove = performance.now()
    drag = base + (e.clientX - start) * 0.016
  }
  const up = () => {
    if (performance.now() - lastMove > 90) velocity = 0
    held = false
    control.classList.remove('dragging')
  }
  const turn = (e: MouseEvent) => {
    if (!e.detail || Math.abs(e.clientX - start) < 5) drag += Math.PI / 2
  }
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    drag += e.key === 'ArrowRight' ? Math.PI / 10 : -Math.PI / 10
  }
  control.addEventListener('pointerdown', down)
  control.addEventListener('pointermove', move)
  control.addEventListener('lostpointercapture', up)
  control.addEventListener('click', turn)
  control.addEventListener('keydown', key)
  function update(time: number, scroll: number, pointer: T.Vector2) {
    if (!held) {
      drag += velocity
      velocity *= 0.9
    }
    offset += (drag - offset) * 0.14
    const a = time * 0.29 + offset + scroll * 0.8
    const b = Math.sin(time * 0.36) * 0.62 + offset * 0.42
    const c = Math.cos(a),
      s = Math.sin(a)
    vertices.forEach((v, i) => {
      const x = i & 1 ? 1 : -1,
        y = i & 2 ? 1 : -1,
        z = i & 4 ? 1 : -1,
        w = i & 8 ? 1 : -1
      const k = 1.95 / (2.95 - x * s - w * c)
      v.set(
        (x * c - w * s) * k,
        (y * Math.cos(b) - z * Math.sin(b)) * k,
        (z * Math.cos(b) + y * Math.sin(b)) * k,
      )
      obj.position.copy(v)
      obj.scale.setScalar(1)
      obj.updateMatrix()
      joints.setMatrixAt(i, obj.matrix)
    })
    links.forEach(([i, j], n) => {
      const v = vertices[i],
        w = vertices[j]
      dir.subVectors(w, v)
      const thickness = (i ^ j) === 8 ? 0.012 : 0.022
      obj.scale.set(thickness, dir.length(), thickness)
      obj.quaternion.setFromUnitVectors(axis, dir.normalize())
      obj.position.lerpVectors(v, w, 0.5)
      obj.updateMatrix()
      beams.setMatrixAt(n, obj.matrix)
      beams.setColorAt(n, i & 8 ? silver : orange)
      obj.position.lerpVectors(v, w, (time * 0.34 + n * 0.365) % 1)
      obj.scale.setScalar(1)
      obj.updateMatrix()
      signals.setMatrixAt(n, obj.matrix)
    })
    for (const mesh of [beams, joints, signals]) mesh.instanceMatrix.needsUpdate = true
    group.rotation.set(0.38 - pointer.y * 0.4, time * 0.16 + pointer.x * 0.52, scroll * 0.5 + 0.2)
  }
  return {
    group,
    update,
    dispose() {
      control.removeEventListener('pointerdown', down)
      control.removeEventListener('pointermove', move)
      control.removeEventListener('lostpointercapture', up)
      control.removeEventListener('click', turn)
      control.removeEventListener('keydown', key)
      control.classList.remove('dragging')
      for (const mesh of [beams, joints, signals]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
        mesh.dispose()
      }
    },
  }
}
