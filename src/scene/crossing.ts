import * as T from 'three'
import { threshold } from './portal'
import { explorer, release } from './explorer'
import { hypercube } from './hypercube'
import { hall } from './hall'
import { frameClock, renderResolution, visibleFrames } from './renderSettings'
import { isCompactDevice } from '../device'

const smooth = T.MathUtils.smoothstep

// Project the curved grid onto the edges of the opening view.
function fabric() {
  const geometry = new T.BufferGeometry()
  const coords = []
  const edges = []
  for (let row = 0; row < 34; row++) {
    for (let col = 0; col <= 96; col++) {
      const i = coords.length / 3
      coords.push(col / 96, row / 33, 0)
      if (col) edges.push(i - 1, i)
      if (row && col % 3 === 0) edges.push(i - 97, i)
    }
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geometry.setIndex(edges)
  const uniforms = { time: { value: 0 }, pointer: { value: new T.Vector2() }, side: { value: 1 } }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      uniform float time, side;
      uniform vec2 pointer;
      varying float intensity;
      void main(){
        float u = position.x, v = position.y;
        float x = u*1.65-1.08;
        float fold = sin(u*7.5-v*2.2+time*.19)*.095;
        float y = .61+v*.72+fold+.18*sin(6.*u+v+time*.17);
        y += .26*u + pointer.y*.08 + pointer.x*fold;
        if(side>0.) y += .13;
        gl_Position=vec4(x,side*y,.3,1.);
        intensity = (1.-smoothstep(.18,.85,u))*.36*(1.-v);
      }
    `,
    fragmentShader: `varying float intensity;
    void main(){gl_FragColor=vec4(.19,.68,.64,intensity);}`,
  })
  const grid = new T.LineSegments(geometry, material)
  grid.frustumCulled = false
  const bottom = new T.LineSegments(geometry, material.clone())
  bottom.material.uniforms.side.value = -1
  bottom.frustumCulled = false
  return { grid, bottom }
}

const floorHeight = -1.18
const startZ = 0.8
const endZ = -22
const landingZ = endZ - 1.38

function corridor(compact: boolean) {
  const group = new T.Group()
  // Each layer is a square aperture. As the camera advances the squares
  // rotate around the path while the floor stays in the walker's frame.
  const count = compact ? 92 : 132
  const frame = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ transparent: true }), count * 4)
  frame.frustumCulled = false
  const part = new T.Object3D()
  const color = new T.Color()
  for (let i = 0; i < count; i++) {
    const radius = 3.65 + Math.cos(i * 0.14) * 0.32
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2 + i * 0.068
      part.position.set(radius * Math.sin(a), radius * Math.cos(a), -1.55 - i * 0.51)
      part.rotation.z = -a
      part.scale.set(radius * 2 + 0.08, i % 6 === 0 ? 0.145 : 0.048, 0.28)
      part.updateMatrix()
      frame.setMatrixAt(i * 4 + j, part.matrix)
      frame.setColorAt(
        i * 4 + j,
        color.setHex(i % 6 === 0 ? 0xff782a : j % 2 === 0 ? 0x236164 : 0x0d383c),
      )
    }
  }
  const length = startZ - endZ
  const center = (startZ + endZ) / 2
  const path = new T.GridHelper(90, 180, 0xff7d32, 0x47aaa1)
  path.material.transparent = true
  path.material.opacity = 0.6
  path.position.set(0, floorHeight + 0.003, center)
  path.scale.z = length / 90
  path.scale.x = 0.067
  const floor = new T.Mesh(
    new T.PlaneGeometry(6, length),
    new T.ShaderMaterial({
      transparent: true,
      uniforms: { fade: { value: 1 } },
      vertexShader:
        'varying vec2 v; void main(){ v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 v; uniform float fade;
    void main(){
      float r = abs(v.x-.5);
      vec3 c=mix(vec3(.64,.245,.08),vec3(.04,.18,.185),smoothstep(.0,.31,r));
      gl_FragColor=vec4(c,fade);
    }`,
    }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, floorHeight, center)
  const light = new T.Mesh(
    new T.PlaneGeometry(54, 54),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { fade: { value: 1 } },
      vertexShader:
        'varying vec2 v; void main(){ v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 v; uniform float fade;
      void main(){
        float r=length(v-.5);
        vec3 ink=mix(vec3(1.,.98,.76),vec3(1.,.4,.09),smoothstep(.025,.17,r));
        gl_FragColor=vec4(mix(ink,vec3(.01,.09,.11),smoothstep(.18,.47,r)),fade);
      }`,
    }),
  )
  light.position.z = landingZ - 4
  group.add(frame, path, floor, light)
  return { group, frame, light, floor, path }
}

export function crossing(
  canvas: HTMLCanvasElement,
  about: HTMLElement,
  journey: { progress: number },
  onReady: () => void,
) {
  const control = about.querySelector<HTMLButtonElement>('.hyper-control')!
  const room = about.querySelector<HTMLElement>('.perspective')!
  const compact = isCompactDevice()
  const tick = frameClock(compact)
  const renderer = new T.WebGLRenderer({ canvas, antialias: !compact, alpha: true })
  const resolution = renderResolution(renderer, compact, 1.6)
  renderer.autoClear = false
  renderer.setClearColor(0, 0)
  const scene = new T.Scene()
  const backdrop = new T.Color(0x05171c)
  const camera = new T.PerspectiveCamera(53.13, 1, 0.035, 65)
  const update = threshold(scene, compact)
  const { grid, bottom } = fabric()
  const tunnel = corridor(compact)
  const actor = explorer()
  const walker = actor.walker
  const landing = hall()
  landing.update('arrival', 0, 0)
  landing.group.position.set(0, floorHeight + 1.49, landingZ)
  const cube = hypercube(control)
  cube.group.position.set(0, 1.03 + landing.group.position.y, landingZ - 0.7)
  cube.group.scale.setScalar(1.12)
  const fog = new T.FogExp2(0xef7529, 0)
  scene.fog = fog
  scene.add(tunnel.group, landing.group, walker, cube.group, new T.AmbientLight(0xffead7, 1.7))
  const key = new T.DirectionalLight(0xffd6a4, 3)
  key.position.set(2, 6, 3)
  const sky = new T.DirectionalLight(0x70ffef, 2)
  sky.position.set(-3, 3, -4)
  scene.add(key, sky)
  const pointer = new T.Vector2(),
    target = new T.Vector2()
  const flecks = new T.BufferGeometry()
  const seeds = Float32Array.from({ length: compact ? 480 : 1800 }, () => Math.random() * 2 - 1)
  flecks.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const dust = new T.Points(
    flecks,
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, pointer: { value: pointer }, fade: { value: 1 } },
      transparent: true,
      vertexShader: `uniform float time;uniform vec2 pointer;varying float a;
      void main(){
        vec2 p=position.xy;
        p.x+=.04*sin(time*.2+position.z*5.);
        p.y=mod(p.y+time*.014*(1.+position.z),2.)-1.;
        gl_Position=vec4(p+pointer*.026*position.z,.1,1.);
        a=.46+.33*sin(time*.8+position.x*44.);
        gl_PointSize=1.+1.6*pow(abs(position.z),8.);
      }`,
      fragmentShader: 'uniform float fade; varying float a; void main(){gl_FragColor=vec4(1.,.6,.23,a*fade);}',
    }),
  )
  dust.frustumCulled = false
  scene.add(grid, bottom, dust)
  const box = new T.BoxGeometry()
  const shapes = [0, 1, 2].map((i) => {
    const shape = new T.Group()
    const lines = new T.LineBasicMaterial({
      color: i === 1 ? 0xfb8e46 : 0x75c9c1,
      transparent: true,
      opacity: 0.74,
    })
    shape.add(new T.LineSegments(new T.EdgesGeometry(box), lines))
    scene.add(shape)
    return shape
  })
  box.dispose()
  function move(e: PointerEvent) {
    target.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight)
  }
  const observer = new ResizeObserver(resolution.resize)
  observer.observe(canvas)
  resolution.resize()
  if (!compact) window.addEventListener('pointermove', move, { passive: true })
  let presented = false
  let progress = journey.progress
  const home = document.getElementById('home')!
  const stopFrames = visibleFrames(renderer, [home, room], (now) => {
    const delta = tick(now)
    if (!delta) return
    const bounds = room.getBoundingClientRect()
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    if (journey.progress >= 1 && bounds.bottom < -h * 0.2) {
      if (canvas.style.visibility !== 'hidden') canvas.style.visibility = 'hidden'
      progress = 1
      return
    }
    if (!actor.settled) return
    if (canvas.style.visibility) canvas.style.visibility = ''
    resolution.sample(delta)
    if (!presented) progress = journey.progress
    const remaining = journey.progress - progress
    const travel = remaining * (1 - Math.exp(-14 * delta))
    progress = Math.abs(remaining) < 0.0005
      ? journey.progress
      : progress + T.MathUtils.clamp(travel, -0.45 * delta, 0.45 * delta)
    const p = progress
    const time = now * 0.001
    pointer.lerp(target, 1 - Math.exp(-4 * delta))
    about.style.setProperty('--arrival-copy', String(smooth(p, 0.81, 0.95)))

    // One camera follows the walker through the doorway, then reframes the
    // same landing in the About illustration as its bounds enter the page.
    const arrive = smooth(p, 0.65, 0.985)
    const pan = smooth(p, 0.64, 0.94)
    const width = T.MathUtils.lerp(w, bounds.width * 1.38, arrive)
    const height = T.MathUtils.lerp(h, bounds.height * 1.35, arrive)
    const x = T.MathUtils.lerp(w / 2, bounds.left + bounds.width / 2, arrive)
    const y = T.MathUtils.lerp(h / 2, bounds.top + bounds.height * 0.47, arrive)
    const spread = T.MathUtils.lerp(2.9, 0.5, smooth(p, 0.65, 0.94))
    canvas.style.maskImage = arrive === 0
      ? 'none'
      : `radial-gradient(ellipse ${width * spread}px ${height * spread}px at ${x}px ${y}px, black 47%, transparent 100%)`

    const narrow = w / h <= 1.1
    const establish = smooth(p, 0.08, 0.33)
    const distance = (startZ - endZ) * T.MathUtils.clamp((p - 0.025) / 0.94, 0, 1)
    const z = startZ - distance
    walker.position.set(0, floorHeight, z)
    walker.scale.setScalar(T.MathUtils.lerp(1, 0.88, pan))
    actor.animate(distance * 0.67, smooth(distance, 0, 0.72) * smooth(z, endZ, endZ + 1.1))

    const length = narrow ? Math.max(14.5, 8.3 / (w / h)) : Math.max(9.65, 15.2 / (w / h))
    const followZ = z + 5.6
    const followY = -0.26 + pointer.y * 0.24
    camera.fov = T.MathUtils.lerp(T.MathUtils.lerp(53.13, 57, establish),
      (2 * Math.atan(Math.max(1, (height / width) * 0.94) * 0.385 * 1.35) * 180) / Math.PI, pan)
    // Extend the projection beyond the illustration bounds so only the
    // feathered mask defines its edge as the camera settles into About.
    camera.setViewOffset(width, height,
      width / 2 - x + (narrow ? 0 : -0.22 * width) * (1 - establish),
      height / 2 - y + height * (narrow ? -0.06 : 0.025) * (1 - establish), w, h)
    camera.position.set(
      pointer.x * T.MathUtils.lerp(1.1, 0.58, establish) + Math.sin(pan * Math.PI) * 1.25,
      T.MathUtils.lerp(T.MathUtils.lerp(0.12 - pointer.y * 0.5, followY, establish),
        landing.group.position.y + 0.4 + pointer.y * 0.41, pan),
      T.MathUtils.lerp(T.MathUtils.lerp(length, followZ, establish), landingZ + 10, pan),
    )
    camera.lookAt(0,
      T.MathUtils.lerp(-0.24 * establish, landing.group.position.y - 0.14, pan),
      T.MathUtils.lerp((z - 8) * establish, landingZ, pan))

    update(time, pointer, 1 - smooth(distance, 1.55, 2.25))
    tunnel.frame.rotation.z = time * 0.08 + p * 0.7 + 0.94
    const enter = smooth(p, 0.1, 0.32)
    const exit = smooth(p, 0.64, 0.9)
    tunnel.frame.material.opacity = enter * (1 - exit)
    tunnel.frame.visible = tunnel.frame.material.opacity > 0
    tunnel.light.material.uniforms.fade.value = enter * (1 - exit)
    tunnel.light.position.z = z - 29
    tunnel.path.material.opacity = 0.6 * enter * (1 - exit)
    tunnel.path.visible = tunnel.path.material.opacity > 0
    tunnel.floor.material.uniforms.fade.value = enter * (1 - smooth(p, 0.925, 0.979))
    tunnel.floor.visible = tunnel.floor.material.uniforms.fade.value > 0
    landing.setOpacity(smooth(p, 0.5, 0.83))
    cube.group.visible = p > 0.48
    cube.group.scale.setScalar(1.12 * smooth(p, 0.48, 0.73))
    fog.density = 0.031 * smooth(p, 0.14, 0.38) * (1 - exit)
    cube.group.position.y = 1.03 + landing.group.position.y + Math.sin(time) * 0.09
    cube.update(time, 0, pointer)
    const fade = 1 - smooth(p, 0.12, 0.42)
    dust.material.uniforms.fade.value = fade
    for (const layer of [grid, bottom, dust]) {
      layer.visible = p < 0.43 && (layer === dust || !narrow)
      layer.material.uniforms.time.value = time
      layer.material.uniforms.pointer.value = pointer
    }
    shapes.forEach((shape, i) => {
      const sx = narrow ? [-0.78, 0.76, -0.74] : [-0.24, 0.04, 0.92]
      const sy = narrow ? [-0.01, -0.47, -0.65] : [0.54, -0.5, 0.49]
      shape.position.set(
        (sx[i] - (narrow ? 0 : 0.44)) * (w / h) * length * 0.45 + pointer.x * 0.3,
        (sy[i] + (narrow ? 0.12 : -0.05)) * length * 0.45 + 0.12 * Math.sin(i + time * 0.71),
        1,
      )
      shape.rotation.set(
        0.5 + i + time * 0.18 + pointer.x,
        0.7 + time * 0.24 + pointer.y,
        0.15 + i + time * 0.08,
      )
      shape.scale.setScalar((narrow ? 0.048 : [0.065, 0.096, 0.057][i]) * length * 0.45)
      const lines = shape.children[0] as T.LineSegments<T.EdgesGeometry, T.LineBasicMaterial>
      lines.material.opacity = 0.74 * fade
    })

    renderer.setViewport(0, 0, w, h)
    renderer.setClearColor(backdrop, 1)
    renderer.clear()
    renderer.render(scene, camera)
    if (!presented) {
      presented = true
      canvas.classList.add('active')
      onReady()
    }
  }, () => {
    canvas.style.visibility = 'hidden'
    if (journey.progress === 1) progress = 1
  })
  return () => {
    observer.disconnect()
    window.removeEventListener('pointermove', move)
    stopFrames()
    cube.group.removeFromParent()
    cube.dispose()
    actor.dispose()
    release(scene)
    renderer.dispose()
    canvas.classList.remove('active')
    canvas.removeAttribute('style')
    about.style.removeProperty('--arrival-copy')
  }
}
