import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// A brushed, reflective surface lit by a cool sky, white strip lights and
// a warm source at the aperture. No environment texture has to be fetched.
const metal = new THREE.ShaderMaterial({
  vertexShader: `
    varying vec3 n, p, local;
    void main(){
      mat4 model = modelMatrix * instanceMatrix;
      vec4 world = model * vec4(position,1.);
      p = world.xyz;
      mat3 m = mat3(model);
      vec3 lengths = vec3(length(m[0]), length(m[1]), length(m[2]));
      n = normalize(m * (normal/lengths));
      local = position;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: `
    varying vec3 n, p, local;
    float band(float x,float c,float w){ return exp(-pow(abs(x-c)/w,2.)); }
    void main(){
      vec3 v = normalize(cameraPosition-p);
      vec3 N = normalize(n);
      vec3 R = reflect(-v,N);
      float facing = max(dot(v,N),0.);
      float inner = dot(-normalize(vec3(p.xy,0.)),N);
      float angle = atan(p.y,p.x);
      float s = R.y + R.x*.34 + .14*sin(5.*angle+R.z*4.);
      vec3 sky = vec3(.46,.78,.81);
      vec3 white = vec3(.99,.99,.93);
      vec3 ember = vec3(1.,.30,.048);
      vec3 c = vec3(.012,.045,.056) + sky*(.19+.2*R.y);
      c += sky*(.44*band(s,.63,.29)+.25*band(s,-.35,.1));
      c += white*(.7*band(s,.65,.09)+.9*band(s,-.48,.028)+.42*band(R.x,.4,.13));
      c *= .35+.65*smoothstep(-.7,.4,cos(3.*angle-1.));
      c += white*.48*pow(1.-facing,3.);
      float hot = smoothstep(.08,.95,inner);
      float shine = band(R.z+.5*R.x,.55,.14);
      c = mix(c,ember*(.6+shine)+vec3(.55,.26,.09)*shine,hot);
      c += ember*.58*band(s,.14,.055);
      float rim = smoothstep(.47,.5,abs(local.x));
      c += mix(sky,white,.5)*rim*.45;
      float occlusion = .34+.66*smoothstep(.025,.08,.5-abs(local.y));
      c = pow(max(c,vec3(0.)),vec3(1.52,1.65,1.62))*occlusion;
      c += ember*(.13+.6*rim)*hot;
      c *= .52+.48*smoothstep(.12,.64,abs(p.y));
      gl_FragColor = vec4(c,1.);
    }
  `,
})

const tau = Math.PI * 2
const { sin, cos } = Math
const axis = new THREE.Vector3(0, 1, 0)
const normal = new THREE.Vector3(0, 0, 1)
const segment = new THREE.Object3D()

export function sculpture(index: number) {
  const group = new THREE.Group()
  const count = [192, 128, 156][index]
  const geometry = new RoundedBoxGeometry(1, 1, 1, 1, 0.05)
  const blades = new THREE.InstancedMesh(geometry, metal, count)
  blades.frustumCulled = false
  group.add(blades)
  const core = new THREE.Mesh(
    new THREE.TorusGeometry(0.819, 0.004, 8, 256),
    new THREE.MeshBasicMaterial({ color: 0xff8b3b }),
  )
  group.add(core)

  function pose(t: number, progress: number) {
    const phase = t * 0.25
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count
      const part = 1 - THREE.MathUtils.smoothstep(progress, 0.3 * (0.5 + 0.5 * cos(a * 3 + 1)), 1)
      let r = 1 + 0.045 * cos(3 * a + phase),
        z = 0.12 * sin(3 * a + phase)
      let twist = 1.5 * a + phase + 0.26 * sin(3 * a + phase)
      let w = 0.415,
        d = 0.125
      if (index === 1) {
        r = 1 + 0.146 * cos(4 * a + phase)
        z = 0.24 * sin(4 * a + phase)
        twist = 2 * a - phase
        w = 0.22
        d = 0.25
      } else if (index === 2) {
        r = 0.98 + 0.12 * cos(2 * a + phase)
        z = 0.24 * sin(2 * a + phase)
        twist = 3 * a + phase
        w = 0.54
        d = 0.075
      }
      r += part * (0.38 + 0.82 * (0.5 + 0.5 * sin(i * 93)))
      const angle = a + 0.56 * part
      segment.position.set(r * cos(angle), r * sin(angle), z + part * sin(i * 13))
      segment.quaternion.setFromAxisAngle(normal, angle)
      segment.rotateOnAxis(axis, twist + part * 3)
      segment.scale.set(w, (tau / count) * 0.87, d).multiplyScalar(1 - part * 0.97)
      segment.updateMatrix()
      blades.setMatrixAt(i, segment.matrix)
    }
    blades.instanceMatrix.needsUpdate = true
    core.scale.setScalar((index === 0 ? 1 : 0.84) * (0.72 + 0.28 * progress))
    core.visible = progress > 0.48
  }
  function dispose() {
    geometry.dispose()
    core.geometry.dispose()
    core.material.dispose()
    blades.dispose()
  }
  return { group, pose, dispose }
}

export function mountScene(canvas: HTMLCanvasElement, index: number) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20)
  camera.position.z = 4.5
  const object = sculpture(index)
  scene.add(object.group)
  const hero = canvas.closest('section')!
  const portal = canvas.parentElement!
  let previousScroll = -1
  let x = 0,
    y = 0,
    px = 0,
    py = 0,
    time = 0,
    frame = 0,
    last = 0
  function move(e: PointerEvent) {
    px = e.clientX / window.innerWidth - 0.5
    py = e.clientY / window.innerHeight - 0.5
  }
  function render(now: number) {
    frame = requestAnimationFrame(render)
    const elapsed = (now - last) * 0.001
    if (elapsed < 0.015) return
    const dt = Math.min(elapsed, 0.05)
    last = now
    time += Math.min(elapsed, 0.13)
    const scroll = Math.max(0, Math.min(window.scrollY / hero.offsetHeight, 1))
    x += (px - x) * dt * 4
    y += (py - y) * dt * 4
    const t = time
    object.pose(t, Math.min(time / 1.48, 1))
    object.group.rotation.set(
      0.075 + 0.045 * sin(0.48 * t) + y * 0.38 + scroll * 0.46,
      0.05 + x * 0.5 + 0.08 * sin(0.33 * t),
      t * 0.047 + scroll * 0.7,
    )
    // Scale the canvas with the camera so no part of the portal is cut off.
    const zoom = 1 + scroll * scroll * 1.6
    if (previousScroll !== scroll) {
      portal.style.transform = `translate(-50%,-50%) scale(${zoom})`
      previousScroll = scroll
    }
    camera.position.z = 4.5 - 0.16 * scroll
    renderer.render(scene, camera)
  }
  function resize() {
    const ratio = Math.max(1.4, window.devicePixelRatio)
    const size = Math.min(Math.round(canvas.clientWidth * ratio), 1440)
    renderer.setSize(size, size, false)
  }
  const sizing = new ResizeObserver(resize)
  sizing.observe(canvas)
  const visible = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) {
      last = performance.now()
      frame = requestAnimationFrame(render)
    }
  })
  resize()
  visible.observe(hero)
  hero.addEventListener('pointermove', move)
  return () => {
    cancelAnimationFrame(frame)
    portal.style.removeProperty('transform')
    sizing.disconnect()
    visible.disconnect()
    hero.removeEventListener('pointermove', move)
    object.dispose()
    metal.dispose()
    renderer.dispose()
  }
}
