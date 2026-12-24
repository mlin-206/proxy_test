import * as T from 'three'
import { landscape } from './portal'
import { explorer, release } from './explorer'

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

function corridor() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x041519)
  scene.fog = new T.FogExp2(0xef7529, 0.031)
  const camera = new T.PerspectiveCamera(57, 1, 0.08, 90)
  // Each layer is a square aperture. As the camera advances the squares
  // rotate around the path while the floor stays in the walker's frame.
  const count = 132
  const frame = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), count * 4)
  frame.frustumCulled = false
  const part = new T.Object3D()
  const color = new T.Color()
  for (let i = 0; i < count; i++) {
    const radius = 3.65 + Math.cos(i * 0.14) * 0.32
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2 + i * 0.068
      part.position.set(radius * Math.sin(a), radius * Math.cos(a), 8 - i * 0.51)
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
  const path = new T.GridHelper(90, 180, 0xff7d32, 0x47aaa1)
  path.material.transparent = true
  path.material.opacity = 0.6
  path.position.set(0, -1.42, -27)
  path.scale.x = 0.067
  const floor = new T.Mesh(
    new T.PlaneGeometry(6, 90),
    new T.ShaderMaterial({
      vertexShader:
        'varying vec2 v; void main(){ v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 v;
    void main(){
      float r = abs(v.x-.5);
      vec3 c=mix(vec3(.64,.245,.08),vec3(.04,.18,.185),smoothstep(.0,.31,r));
      gl_FragColor=vec4(c,1.);
    }`,
    }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -1.435, -27)
  const light = new T.Mesh(
    new T.PlaneGeometry(54, 54),
    new T.ShaderMaterial({
      vertexShader:
        'varying vec2 v; void main(){ v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 v;
      void main(){
        float r=length(v-.5);
        vec3 ink=mix(vec3(1.,.98,.76),vec3(1.,.4,.09),smoothstep(.025,.17,r));
        gl_FragColor=vec4(mix(ink,vec3(.01,.09,.11),smoothstep(.18,.47,r)),1.);
      }`,
    }),
  )
  const actor = explorer()
  const { walker } = actor
  scene.add(frame, walker, floor, path, light)
  return {
    get settled() {
      return actor.settled
    },
    render(
      renderer: T.WebGLRenderer,
      progress: number,
      time: number,
      pointer: T.Vector2,
      world: number,
    ) {
      if (walker.parent !== scene) scene.add(walker)
      const distance = progress * 22
      const pass = smooth(progress, 0.59, 0.97)
      frame.rotation.z = time * 0.08 + progress * 0.7 + world * 0.47
      light.position.z = -29 - distance
      walker.position.set(0, -1.42, -distance)
      actor.animate(distance * 0.67, 1)
      camera.position.set(
        pointer.x * (1 - pass) * 0.58 + Math.sin(pass * Math.PI) * 1.25,
        -0.26 + pointer.y * 0.24 + 0.5 * pass,
        5.6 - distance - pass * 7,
      )
      camera.lookAt(0, -0.24, -distance - 8)
      renderer.render(scene, camera)
    },
    pose(stage: T.Scene, p: number) {
      if (walker.parent !== stage) stage.add(walker)
      walker.position.set(0, -1.18, 0.8)
      actor.animate(p * 4.2, smooth(p, 0, 0.14))
    },
    resize(aspect: number) {
      camera.aspect = aspect
      camera.updateProjectionMatrix()
    },
    dispose() {
      actor.dispose()
      release(scene)
    },
  }
}

export function crossing(
  canvas: HTMLCanvasElement,
  journey: { progress: number; world: number },
  onReady: () => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(53.13, 1, 0.03, 65)
  const update = landscape(scene)
  let aspect = 1
  const { grid, bottom } = fabric()
  const tunnel = corridor()
  const pointer = new T.Vector2(),
    target = new T.Vector2()
  const flecks = new T.BufferGeometry()
  const seeds = Float32Array.from({ length: 1800 }, () => Math.random() * 2 - 1)
  flecks.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const dust = new T.Points(
    flecks,
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, pointer: { value: pointer } },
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
      fragmentShader: 'varying float a; void main(){gl_FragColor=vec4(1.,.6,.23,a);}',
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
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    aspect = w / h
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(1500000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    tunnel.resize(aspect)
    grid.visible = bottom.visible = aspect > 1.1
  }
  function move(e: PointerEvent) {
    target.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  window.addEventListener('pointermove', move)
  const hero = canvas.parentElement!
  let presented = false
  function present() {
    if (presented || !tunnel.settled) return
    presented = true
    hero.classList.add('ready')
    onReady()
  }
  let last = 0
  renderer.setAnimationLoop((now) => {
    const p = journey.progress
    if (document.hidden || p >= 1 || now - last < 21) return
    last = now
    const t = now * 0.001
    pointer.lerp(target, 0.065)

    const enter = smooth(p, 0.18, 0.34)
    const blend = 1 - Math.abs(enter * 2 - 1)
    hero.style.setProperty('--blend', String(blend))
    canvas.style.opacity = String(1 - blend * 0.82)
    if (enter > 0.5) {
      tunnel.render(renderer, Math.max(0, (p - 0.26) / 0.74), t, pointer, journey.world)
      present()
      return
    }
    for (const layer of [grid, bottom, dust]) {
      layer.material.uniforms.time.value = t
      layer.material.uniforms.pointer.value = pointer
    }
    const narrow = aspect <= 1.1
    const advance = smooth(p, 0, 0.29)
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const offset = narrow ? 0 : aspect < 1.4 ? 0.23 : 0.22
    camera.setViewOffset(
      w,
      h,
      -offset * w * (1 - advance),
      h * (narrow ? -0.06 : 0.025) * (1 - advance),
      w,
      h,
    )
    const length = narrow ? Math.max(14.5, 8.3 / aspect) : Math.max(9.65, 15.2 / aspect)
    camera.position.set(
      pointer.x * 1.1,
      0.12 - pointer.y * 0.5,
      length * (1 - advance) + 1.6 * advance,
    )
    camera.lookAt(0, 0, 0)
    tunnel.pose(scene, p)
    update(t, pointer, journey.world)
    shapes.forEach((shape, i) => {
      const x = narrow ? [-0.78, 0.76, -0.74] : [-0.24, 0.04, 0.92]
      const y = narrow ? [-0.01, -0.47, -0.65] : [0.54, -0.5, 0.49]
      shape.position.set(
        (x[i] - offset * 2) * aspect * length * 0.45 + pointer.x * 0.3,
        (y[i] + (narrow ? 0.12 : -0.05)) * length * 0.45 + 0.12 * Math.sin(i + t * 0.71),
        1,
      )
      shape.rotation.set(
        0.5 + i + t * 0.18 + pointer.x,
        0.7 + t * 0.24 + pointer.y,
        0.15 + i + t * 0.08,
      )
      shape.scale.setScalar((narrow ? 0.048 : [0.065, 0.096, 0.057][i]) * length * 0.45)
    })
    renderer.render(scene, camera)
    present()
  })
  return () => {
    observer.disconnect()
    window.removeEventListener('pointermove', move)
    renderer.setAnimationLoop(null)
    tunnel.dispose()
    release(scene)
    renderer.dispose()
  }
}
