import { interludes } from './interludes'
import * as T from 'three'
import { hypercube } from './hypercube'

// The same particle lattice wraps into a tunnel, opens into a wave, then
// twists around the archive and forms a crown around the partners.
function lattice() {
  const geometry = new T.BufferGeometry()
  const rows = 96,
    columns = 400
  const seeds = new Float32Array(rows * columns * 3)
  for (let i = 0; i < rows * columns; i++) {
    seeds.set([(i % columns) / columns, Math.floor(i / columns) / rows, Math.random()], 3 * i)
  }
  geometry.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const uniforms = {
    clock: { value: 0 },
    travel: { value: 0 },
    aspect: { value: 1 },
    mouse: { value: new T.Vector2() },
    stage: { value: 0 },
    speed: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
   uniform float clock,travel,aspect,stage,speed;
   uniform vec2 mouse;
   varying vec3 tint;
   void main(){
     float u=position.x, v=position.y, seed=position.z;
     float a=u*6.2831853, t=clock*.25;
     float depth=fract(v-travel*.48-t*.07);
     float theta=a+depth*2.7+t;
     float radius=1.24+.11*cos(theta*5.+depth*8.);
     vec3 tube=vec3(radius*vec2(cos(theta),sin(theta)),5.-depth*22.);
     tube.xy+=mouse*.7*sin(depth*5.);
     float x=(u-.5)*6.2*aspect;
     float f=x*1.4+t+travel*1.5;
     vec3 wave=vec3(x,.68*sin(f+v*3.)+.36*cos(2.3*f-v*2.)+v*1.3-.65,1.-v*3.);
     wave.y+=1.1*cos(travel*2.)+.35*mouse.y;
     float helix=a+t*.26+v*.8;
     float rad=1.8+.45*cos(a*3.+v*5.+t);
     vec3 orbit=vec3(cos(helix)*rad*aspect,sin(helix)*rad,v*2.-1.);
     orbit.z+=sin(a*4.+clock*.3)*.92;
     vec3 p=mix(wave,orbit,stage);
     p.xy+=mouse*.24;
     float opening=smoothstep(.88,1.54,travel);
     p=mix(tube,p,opening);
     float dust=step(.94,seed);
     #ifdef THREADS
     dust=0.;
     #endif
     p+=dust*vec3(fract(seed*135.)-.5,fract(seed*64.)-.5,fract(seed*18.)-.5)*4.;
     vec4 mv=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*mv;
     gl_PointSize=clamp((3.+seed*4.+dust*5.+speed*8.)/max(.1,-mv.z),1.,6.);
     float brightness=mix(.54*smoothstep(.02,.18,depth)*(1.-depth),.08+.055*stage,opening);
     tint=mix(vec3(.11,.62,.65),vec3(1.,.32,.065),smoothstep(-.6,.65,sin(v*7.+t+travel)));
     #ifdef THREADS
     float glint=pow(.5+.5*cos(12.*a+v*9.-clock*2.),14.);
     tint*=opening*(.042+.12*glint)*(.86+.14*sin(v*32.));
     #else
     tint*=brightness*(.68+seed)+dust*.27;
     #endif
   }`,
    fragmentShader: `
     varying vec3 tint;
     void main(){gl_FragColor=vec4(tint,1.-smoothstep(.15,.5,length(gl_PointCoord-.5)));}
   `,
  })
  const mesh = new T.Points(geometry, material)
  mesh.frustumCulled = false
  // Connect alternate rows with fine luminous threads. Only the particles
  // scatter out of the surface, keeping the thread paths continuous.
  const indices: number[] = []
  for (let row = 0; row < rows; row += 2) {
    for (let i = row * columns; i < (row + 1) * columns - 1; i++) indices.push(i, i + 1)
  }
  const curves = new T.BufferGeometry()
  curves.setAttribute('position', geometry.getAttribute('position'))
  curves.setIndex(indices)
  const threads = new T.LineSegments(
    curves,
    new T.ShaderMaterial({
      uniforms,
      defines: { THREADS: 1 },
      vertexShader: material.vertexShader,
      fragmentShader: 'varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);}',
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  threads.frustumCulled = false
  return { mesh, threads, uniforms }
}

export function mountPassage(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene()
  const nets = interludes()
  scene.add(nets.group)
  const camera = new T.PerspectiveCamera(50, 1, 0.08, 65)
  camera.position.z = 5
  const { mesh, threads, uniforms } = lattice()
  const control = document.querySelector<HTMLButtonElement>('.hyper-control')!
  const cube = hypercube(control)
  const key = new T.DirectionalLight(0xfff4df, 3.4)
  key.position.set(4, 7, 3)
  const rim = new T.DirectionalLight(0x61d9fa, 3)
  rim.position.set(-3, 1, -2)
  scene.add(mesh, threads, cube.group, key, rim, new T.AmbientLight(0xffffff, 1.2))
  const gates = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
    48 * 4,
  )
  gates.frustumCulled = false
  scene.add(gates)
  const obj = new T.Object3D(),
    color = new T.Color()
  const pointer = new T.Vector2()
  const stops = [...document.querySelectorAll<HTMLElement>('#glimpses,#sponsors,.closing')]
  const move = (e: PointerEvent) =>
    pointer.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight)
  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35, Math.sqrt(1700000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.aspect = uniforms.aspect.value = w / h
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  window.addEventListener('pointermove', move)
  resize()
  let last = 0,
    previous = 0
  renderer.setAnimationLoop((now) => {
    const h = canvas.clientHeight,
      w = canvas.clientWidth
    const travel = scrollY / h
    if (document.hidden || travel < 1.14 || now - last < 22) return
    threads.visible = travel > 0.88
    last = now
    const time = now * 0.001
    uniforms.mouse.value.lerp(pointer, 0.09)
    uniforms.clock.value = time
    uniforms.travel.value = travel
    uniforms.speed.value +=
      (Math.min(1, Math.abs(previous - travel) * 14) - uniforms.speed.value) * 0.15
    previous = travel
    let stage = 0
    for (const el of stops) {
      const rect = el.getBoundingClientRect()
      stage = Math.max(
        stage,
        1 - T.MathUtils.smoothstep(Math.abs(rect.top + rect.height / 2 - h * 0.5) / h, 0.08, 0.91),
      )
    }
    uniforms.stage.value = stage
    const enter = T.MathUtils.smoothstep(travel, 0.78, 1.54)
    gates.visible = enter < 1
    if (gates.visible) {
      gates.material.opacity = (1 - enter) * 0.93
      for (let i = 0; i < 48; i++) {
        const z = T.MathUtils.euclideanModulo(i * 0.53 - travel * 12 - time * 0.32, 25.44)
        const angle = i * 0.132 + time * 0.19 + travel * 0.94
        const radius = 1.54 + enter * 4 + 0.12 * Math.cos(i * 0.54 + time)
        color
          .setHex(i % 5 === 0 ? 0xff7024 : 0x62b9b3)
          .multiplyScalar(Math.exp(-z * 0.134) * (i % 5 === 0 ? 2.4 : 0.6))
        for (let side = 0; side < 4; side++) {
          const a = angle + (side * Math.PI) / 2
          obj.rotation.z = a
          obj.scale.set(i % 5 === 0 ? 0.028 : 0.009, 2 * radius, 0.016)
          obj.position.set(radius * Math.cos(a), radius * Math.sin(a), 5 - z)
          obj.updateMatrix()
          gates.setMatrixAt(i * 4 + side, obj.matrix)
          gates.setColorAt(i * 4 + side, color)
        }
      }
      gates.instanceMatrix.needsUpdate = true
      gates.instanceColor!.needsUpdate = true
      gates.position.x = uniforms.mouse.value.x * 0.55
      gates.position.y = uniforms.mouse.value.y * 0.55
    }
    const rect = control.getBoundingClientRect()
    const dock = T.MathUtils.smoothstep(travel, 1.32, 1.76)
    cube.group.visible = travel > 0.35 && rect.bottom > 0
    if (cube.group.visible) {
      const unit = (2 * 5 * Math.tan((camera.fov * Math.PI) / 360)) / h
      cube.group.position.set(
        (rect.left + rect.width / 2 - w / 2) * unit * dock,
        (h / 2 - rect.top - rect.height * 0.46) * unit * dock,
        0,
      )
      const target = Math.min(rect.width, rect.height) * unit * 0.216
      const scale =
        T.MathUtils.lerp(0.69 * Math.min(1, w / h), target, dock) *
        T.MathUtils.smoothstep(travel, 0.35, 0.94)
      cube.group.scale.setScalar(scale)
      cube.update(time, travel, uniforms.mouse.value)
    }
    nets.update(time, uniforms.mouse.value, h)
    renderer.render(scene, camera)
  })
  return () => {
    window.removeEventListener('pointermove', move)
    observer.disconnect()
    renderer.setAnimationLoop(null)
    nets.dispose()
    cube.dispose()
    gates.dispose()
    for (const object of [mesh, threads, gates]) {
      object.geometry.dispose()
      object.material.dispose()
    }
    renderer.dispose()
  }
}
