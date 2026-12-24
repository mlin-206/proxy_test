import * as T from 'three'
import { hypercube } from './hypercube'
import { exhibition } from './eventObject'
import { explorer, release } from './explorer'
import type { FestivalEvent } from '../content'

// The landing and the gallery share the same horizon. Receding rails, staircases
// and reflected light give the visitor scale as they move between exhibits.
const spacing = 8.6
const walkRate = 0.68
const walkerScale = 0.88
const plankSpacing = 0.43
// The planted foot travels about 0.8 model units per second of the clip.
const strideSpeed = 0.8 * walkerScale

function hall() {
  const group = new T.Group()
  const backdrop = new T.Mesh(
    new T.PlaneGeometry(46, 25),
    new T.ShaderMaterial({
      uniforms: { door: { value: false }, phase: { value: 0 } },
      vertexShader: `varying vec2 v; void main(){
      v=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
      varying vec2 v;
      uniform bool door;
      uniform float phase;
      void main(){
        vec2 p=v;
        p.x=mod(p.x+phase+7.,14.)-7.;
        float beam=exp(-pow(abs(p.x)*.43,2.));
        float mist=exp(-.055*dot(p,p));
        vec3 ink=mix(vec3(.012,.055,.064),vec3(.03,.39,.39),mist);
        float light=exp(-length(p*vec2(.48,1.35)+vec2(0.,2.5)));
        ink+=vec3(1.,.44,.16)*light*1.75;
        ink+=vec3(.86,.3,.05)*beam*.32;
        if(door) {
          float d=max(abs(p.x)*.65,abs(p.y)*.29);
          ink+=vec3(1.,.44,.085)*(1.-smoothstep(.97,1.,d)+.6*exp(-abs(d-1.)*6.));
          ink+=vec3(1.,.55,.36)*beam*(1.-smoothstep(.65,1.,d));
        }
        gl_FragColor=vec4(ink,1.);
      }`,
    }),
  )
  backdrop.position.z = -6
  group.add(backdrop)

  const unit = new T.BoxGeometry()
  const material = new T.ShaderMaterial({
    vertexShader: `varying vec3 n,p; varying vec2 v;
      void main(){
        v=uv;
        n=normalize(mat3(instanceMatrix)*normal);
        vec4 pos=instanceMatrix*vec4(position,1.);
        p=(modelMatrix*pos).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*pos;
      }`,
    fragmentShader: `
      varying vec3 n,p; varying vec2 v;
      void main(){
        float x=mod(p.x+4.3,8.6)-4.3;
        float light=exp(-abs(x)*.72);
        float rim=1.-smoothstep(0.,max(fwidth(v.y)*1.2,.01),1.-v.y);
        float side=max(0.,-n.x*sign(x));
        float glow=max(0.,n.y);
        vec3 col=vec3(.012,.05,.06)+vec3(.018,.14,.15)*(side+.55*glow);
        col+=vec3(1.,.37,.075)*(rim*(.18+.8*light)+(.62*glow+.37*side)*light);
        col+=vec3(.04,.28,.28)*smoothstep(.5,5.,-p.z)*.51;
        gl_FragColor=vec4(col,1.);
      }`,
  })
  const part = new T.Object3D()
  function blocks(
    build: (
      box: (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        angle?: number,
      ) => void,
    ) => void,
  ) {
    const matrices: T.Matrix4[] = []
    build((x, y, z, w, h, d, angle = 0) => {
      part.position.set(x, y, z)
      part.scale.set(w, h, d)
      part.rotation.set(0, 0, angle)
      part.updateMatrix()
      matrices.push(part.matrix.clone())
    })
    const mesh = new T.InstancedMesh(unit, material, matrices.length)
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
    group.add(mesh)
    return mesh
  }
  // Vanishing stairways continue on the ceiling and on the side walls.
  const city = blocks((box) => {
    for (let i = 0; i < 25; i++) {
      for (const sign of [-1, 1]) {
        const x = sign * (2.94 + i * 0.39)
        const h = 2.8 + 1.85 * Math.sin(i * 3.12 + i * i * 0.49 + sign)
        box(x, -4.7 + h / 2, -3.3 + 0.5 * Math.sin(i), 0.37, h, 0.76)
        box(x, 5.75 - h / 2, -3.8 + 0.6 * Math.cos(i), 0.33, h, 0.8)
        box(sign * (3.3 + i * 0.26), 0.72 + i * 0.165, -1.6, 0.29, 0.158, 1.15)
        box(sign * (1.85 + i * 0.25), -2.7 + i * 0.115, -2.8, 0.27, 0.11, 1.05)
      }
    }
  })
  const steps = blocks((box) => {
    for (let i = 0; i < 24; i++) {
      box(0, -1.54 - i * 0.115, 1.6 + i * 0.27, 2.7, 0.105, 0.25)
    }
    box(0, -1.63, 0.55, 2.7, 0.27, 1.91)
  })
  const walkway = blocks((box) => {
    for (let i = -40; i <= 40; i++) {
      box(i * plankSpacing, -1.62, 0.55, 0.418, 0.25, 2.4)
    }
  })
  const deck = blocks((box) => {
    for (let i = -2; i <= 2; i++) {
      for (let j = 0; j < 5; j++)
        box(i * spacing, -1.9 - j * 0.16, 0, 3.8 - j * 0.24, 0.14, 3.2 - j * 0.24)
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 4; j++)
          box(i * spacing + sign * (3.78 + j * 0.28), 0, -2 + j * 0.36, 0.15, 13, 0.27)
      }
    }
  })
  const frames = blocks((box) => {
    for (let i = 0; i < 14; i++) {
      const d = 1.42 + i * 0.14
      for (const sign of [-1, 1]) {
        box(sign * d, 0, -4 + i * 0.29, 0.06, 7.8, 0.09)
        box(0, sign * (2.42 + i * 0.136), -4 + i * 0.29, d * 2, 0.065, 0.09)
      }
    }
  })
  return {
    group,
    update(mode: string, offset: number, walkPhase: number) {
      const moving = mode === 'events' || mode === 'pre-events'
      walkway.visible = moving
      deck.visible = moving
      frames.visible = mode === 'gate'
      steps.visible = !moving
      city.position.x = -Math.sin(offset * Math.PI * 2) * 0.45
      walkway.position.x = -((walkPhase * strideSpeed) % plankSpacing)
      deck.position.x = -(offset - Math.round(offset)) * spacing
      backdrop.material.uniforms.door.value = frames.visible
      backdrop.material.uniforms.phase.value = offset * 14
    },
  }
}

export function mountPassage(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.autoClear = false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(39, 1, 0.1, 65)
  const rooms = Array.from(document.querySelectorAll<HTMLElement>('.world-stage'))
  const cube = hypercube(document.querySelector<HTMLButtonElement>('.hyper-control')!)
  const display = exhibition()
  const models = new Map<string, T.Group>()
  const architecture = hall()
  const actor = explorer()
  const key = new T.DirectionalLight(0xffd6a4, 3)
  key.position.set(2, 6, 3)
  const sky = new T.DirectionalLight(0x70ffef, 2)
  sky.position.set(-3, 3, -4)
  scene.add(
    cube.group,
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
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.45, Math.sqrt(1600000 / (w * h))))
    renderer.setSize(w, h, false)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  window.addEventListener('pointermove', move)
  resize()
  let last = 0,
    previous = scrollY,
    speed = 0
  const walks = new Map<HTMLElement, { position: number; phase: number; weight: number }>()
  let painted = false
  renderer.setAnimationLoop((now) => {
    if (document.hidden || now - last < 14) return
    const delta = Math.min((now - last) * 0.001, 0.05)
    last = now
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const time = now * 0.001
    pointer.lerp(target, 1 - Math.exp(-4 * delta))
    speed = T.MathUtils.damp(speed, Math.min(1, Math.abs(scrollY - previous) / (delta * 400)), 7, delta)
    previous = scrollY
    if (
      !painted &&
      !rooms.some((room) => {
        const bounds = room.getBoundingClientRect()
        return bounds.top < 1.04 * h && bounds.bottom > 0
      })
    )
      return
    const masks: string[] = []
    renderer.clear()
    for (const room of rooms) {
      const rect = room.getBoundingClientRect()
      const mode = room.dataset.scene!
      const arrival = mode === 'arrival'
      const gate = mode === 'gate'
      // Match the centre of the tunnel on entry, then pan left to reveal the text.
      const approach = arrival ? T.MathUtils.smoothstep(rect.top / h, 0.17, 0.92) : 0
      const x = T.MathUtils.lerp(rect.left + rect.width * 0.5, w * 0.5, approach)
      const y = T.MathUtils.lerp(rect.top + rect.height * 0.47, h * 0.5, approach)
      const height = rect.height * (1 + approach * 0.86)
      const width = rect.width * (1 + approach * 0.68)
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
      const exhibit = !arrival && !gate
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
        10 - approach * 4,
      )
      camera.lookAt(0, -0.14, 0)
      architecture.update(mode, offset, walkPhase)
      cube.group.visible = arrival
      if (arrival) {
        cube.update(time, depth, pointer)
        cube.group.position.set(0, 1.03 + Math.sin(time) * 0.09, -0.7)
        cube.group.scale.setScalar(1.12)
      }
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
    painted = masks.length > 0
    canvas.style.maskImage = masks.join(',') || 'none'
  })
  return () => {
    renderer.setAnimationLoop(null)
    observer.disconnect()
    window.removeEventListener('pointermove', move)
    cube.group.removeFromParent()
    cube.dispose()
    actor.dispose()
    display.dispose()
    release(scene)
    renderer.dispose()
  }
}
