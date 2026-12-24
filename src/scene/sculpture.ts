import * as T from 'three'
import { fragments } from './fragments'

// The disk is sampled in polar coordinates. Bend the far side around the
// silhouette so both edges of the accretion disk remain visible.
const fragmentShader = `
uniform float time, ratio, radius, phase, zoom, pulse;
uniform vec2 mouse;
varying vec2 coord;
float hash(vec2 p){
  vec3 q=fract(p.xyx*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float filaments(float d,float a){
  vec2 p=vec2(d*26.,a*2.+time*.14+d*5.);
  return .41*noise(p)+.29*noise(p*3.1)+.19*noise(p*7.)+.11*noise(p*18.);
}
void main(){
  vec2 p=(coord-vec2(.5,.55))*vec2(ratio,1.)/radius/zoom-mouse*.045;
  float angle=.27+mouse.x*.07+.52*phase;
  p=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p;
  float a=atan(p.y,p.x);
  float r=length(p);
  float warp=.12*sin(phase*1.57)*sin(3.*a+time*.24)+.20*sin(phase*.785)*cos(4.*a-time*.17);
  float d=r-1.+warp+.045*pulse*sin(8.*a+time*3.);
  float grain=hash(gl_FragCoord.xy);
  float n=filaments(d,a);
  float glow=.041/(abs(d+.01*(n-.5))+.018);
  glow*=.33+1.6*n*n+.27*sin(a*3.+time*.32);
  glow*=smoothstep(-.14,.01,d);
  glow+=.24*exp(-abs(d)*3.)*n;
  float y=p.y+.115+mouse.y*.04;
  float h=abs(y)/(.09+.068*abs(p.x));
  float streak=filaments(h*.42,p.x*.5);
  float disc=(.065/(h+.042)+.27*exp(-h))*pow(streak*2.,2.);
  disc*=smoothstep(.84,1.29,abs(p.x))*exp(-max(abs(p.x)-1.3,0.)*.75);
  float light=(disc+glow+.32*pulse*exp(-abs(r-2.+pulse*1.17)*55.))*(1.+.17*grain);
  vec3 fire=vec3(1.65,.54,.14)*light+vec3(.3,.52,.48)*pow(light,2.);
  fire=mix(fire,fire.bgr, .87*smoothstep(0.,1.,phase)*(1.-smoothstep(1.,2.,phase)));
  float alpha=max(1.-smoothstep(-.01,.025,d),min(1.,light*1.85));
  gl_FragColor=vec4((fire+vec3(.004,.011,.014))/max(.01,alpha),alpha);
}`

export function mountScene(canvas: HTMLCanvasElement, mode: { current: number }) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: false })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(50, 1, 0.1, 50)
  camera.position.z = 5
  const uniforms = {
    time: { value: 0 },
    pulse: { value: 0 },
    ratio: { value: 1 },
    radius: { value: 0.29 },
    phase: { value: 0 },
    zoom: { value: 1 },
    mouse: { value: new T.Vector2() },
  }
  const disk = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      fragmentShader,
      depthWrite: false,
      vertexShader: `varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    }),
  )
  disk.renderOrder = -2
  const shards = fragments()
  scene.add(disk, shards.mesh)
  function burst() {
    uniforms.pulse.value = 1
  }
  const hero = canvas.closest('section')!
  hero.addEventListener('pointerdown', burst)

  // A Clifford torus rotated in the XW plane, then projected into 3D.
  const count = 4200
  const points = new T.BufferGeometry()
  const source = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const u = Math.random() * Math.PI * 2,
      v = Math.random() * Math.PI * 2
    source.set([Math.cos(u), Math.sin(u), Math.cos(v), Math.sin(v)], i * 4)
  }
  const position = new T.BufferAttribute(new Float32Array(count * 3), 3)
  points.setAttribute('position', position)
  const field = new T.Points(
    points,
    new T.PointsMaterial({
      color: 0xffae68,
      size: 0.009,
      transparent: true,
      opacity: 0.76,
      blending: T.AdditiveBlending,
    }),
  )
  field.frustumCulled = false
  scene.add(field)
  const pointer = new T.Vector2()
  function move(e: PointerEvent) {
    pointer.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const scale = Math.min(1.5, devicePixelRatio, Math.sqrt(1800000 / (w * h)))
    renderer.setSize(w * scale, h * scale, false)
    uniforms.ratio.value = camera.aspect = w / h
    uniforms.radius.value = Math.min(0.292, (0.41 * w) / h)
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  window.addEventListener('pointermove', move)
  resize()
  let last = 0
  renderer.setAnimationLoop((now) => {
    if (document.hidden || scrollY > canvas.clientHeight || now - last < 22) return
    last = now
    const t = now * 0.001,
      travel = scrollY / canvas.clientHeight
    uniforms.time.value = t
    uniforms.pulse.value *= 0.92
    shards.animate(t, camera.aspect, uniforms.mouse.value, travel, uniforms.pulse.value)

    uniforms.zoom.value = 1 + travel * travel * 12
    uniforms.phase.value += (mode.current - uniforms.phase.value) * 0.065
    uniforms.mouse.value.lerp(pointer, 0.045)
    const angle = t * 0.12 + uniforms.phase.value + travel * 4
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const twist = travel * 1.35 + uniforms.mouse.value.x * 0.45
    const tc = Math.cos(twist),
      ts = Math.sin(twist)
    const fold = travel * 0.9 - uniforms.mouse.value.y * 0.35
    const fc = Math.cos(fold),
      fs = Math.sin(fold)
    for (let i = 0; i < count; i++) {
      const j = i * 4,
        x = source[j],
        y = source[j + 1],
        z = source[j + 2],
        w = source[j + 3]
      const x1 = x * c - w * s,
        w1 = x * s + w * c
      const y1 = y * tc - z * ts,
        z1 = y * ts + z * tc
      const z2 = z1 * fc - w1 * fs,
        w2 = z1 * fs + w1 * fc
      const k = 3.5 / (1.75 - w2)
      position.setXYZ(i, k * x1, k * y1, k * z2)
    }
    position.needsUpdate = true
    field.rotation.set(0.35 + uniforms.mouse.value.y, 0.25 + uniforms.mouse.value.x, t * 0.04)
    camera.position.z = 5 - travel * 4
    camera.position.x += (uniforms.mouse.value.x * 0.55 - camera.position.x) * 0.08
    camera.position.y += (uniforms.mouse.value.y * 0.35 - camera.position.y) * 0.08
    camera.lookAt(0, 0, 0)
    renderer.render(scene, camera)
  })
  return () => {
    hero.removeEventListener('pointerdown', burst)
    shards.dispose()
    observer.disconnect()
    window.removeEventListener('pointermove', move)
    renderer.setAnimationLoop(null)
    points.dispose()
    field.material.dispose()
    disk.geometry.dispose()
    disk.material.dispose()
    renderer.dispose()
  }
}
