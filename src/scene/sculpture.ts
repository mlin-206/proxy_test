import * as THREE from 'three'

// A continuous, fluted tunnel built from cross sections perpendicular
// to the camera. The ridges twist at different speeds with depth.
const vertexShader = `
uniform float time,travel;
uniform vec3 mode;
uniform vec2 pointer;
varying vec3 pos;
varying vec2 coord;
void main(){
  float a=uv.x*6.283185307;
  float z=uv.y;
  float t=time*.28;
  float b=a+z*1.8+.15*sin(t)+travel;
  vec3 frequencies=vec3(2.,3.,5.)*b;
  vec3 radii=.18*sin(frequencies+t*.26)+.088*cos(frequencies+b-t*.58);
  float r=1.+dot(mode,radii);
  r+=.09*sin(z*13.+a*2.+t)+.04*sin(a*4.-z*23.+t);
  vec2 xy=vec2(cos(a),sin(a))*r;
  xy+=.13*vec2(sin(z*7.+t),cos(z*8.+t));
  xy+=pointer*(z-.22);
  xy.x*=1.36;
  vec3 p=vec3(xy,-.4-z*6.);
  pos=(modelViewMatrix*vec4(p,1.)).xyz;
  coord=vec2(a,z);
  gl_Position=projectionMatrix*vec4(pos,1.);
}`
const fragmentShader = `
varying vec3 pos;
varying vec2 coord;
uniform float time,travel;
float line(float x,float w){return exp(-abs(x)/w);}
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
void main(){
  vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
  vec3 v=normalize(-pos);
  float z=coord.y;
  float a=coord.x;
  float t=time*.22;
  float phase=2.*a+z*11.+.58*sin(3.*a+z*16.+t)+t+travel;
  float relief=sin(phase);
  float hot=smoothstep(-.1,.95,relief);
  float shine=dot(n,v);
  float ridge=clamp(.07+.73*pow(1.-abs(shine),1.4)+.52*hot,0.,1.);
  float angle=cos(a*2.+z*7.-t*.54);
  vec3 teal=vec3(.018,.39,.415);
  vec3 amber=vec3(1.,.276,.026);
  vec3 ivory=vec3(1.,.88,.61);
  vec3 c=vec3(.01,.065,.078)+teal*(ridge*.64+.22*cos(phase*2.));
  c+=mix(teal,amber,hot)*ridge*ridge;
  c+=amber*hot*(.18+.46*line(shine,.29));
  c+=ivory*line(shine,.052)*.9;
  c+=mix(teal,amber,hot)*line(shine,.11)*.39;
  float threads=z*204.+3.*sin(a*4.+t)+t;
  float strand=1.-smoothstep(.02,.02+fwidth(threads),abs(fract(threads)-.5));
  c+=mix(teal,ivory,hot)*strand*.16*smoothstep(.15,.86,ridge);
  c+=line(fract(threads*.069)-.5,.016)*vec3(.4,.68,.58)*.22;
  float depth=1.-smoothstep(.26+angle*.12,.96,z);
  c=mix(vec3(.008,.042,.053),max(c,vec3(.008,.043,.054)),depth);
  c*=vec3(.99,.91,.91);
  c+=(hash(gl_FragCoord.xy)-.5)*(.05+.125*c);
  gl_FragColor=vec4(c,1.);
}`

export function mountScene(canvas: HTMLCanvasElement, selection: { current: number }) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true })
  if (!context) return
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false, antialias: true })
  renderer.setClearColor(0x020b0e)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 18)
  const modes = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)]
  const uniforms = {
    pointer: { value: new THREE.Vector2() },
    time: { value: 0 },
    travel: { value: 0 },
    mode: { value: modes[selection.current].clone() },
  }
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    side: THREE.DoubleSide,
  })
  const geometry = new THREE.PlaneGeometry(1, 1, 256, 160)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false
  scene.add(mesh)
  const hero = canvas.closest('section')!
  const target = new THREE.Vector2()
  let frame = 0,
    last = 0,
    slowFrames = 0,
    pixels = 1600000
  function move(e: PointerEvent) {
    target.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight)
  }
  function render(now: number) {
    frame = requestAnimationFrame(render)
    const dt = Math.min((now - last) * 0.001, 0.1)
    if (dt < 0.016) return
    last = now
    // Reduce fill cost on slower devices while keeping native CSS dimensions.
    slowFrames = dt > 0.052 ? slowFrames + 1 : 0
    if (slowFrames >= 9 && pixels > 480000) {
      pixels *= 0.6
      slowFrames = 0
      resize()
    }
    const scroll = Math.max(0, Math.min(window.scrollY / hero.offsetHeight, 1))
    uniforms.mode.value.lerp(modes[selection.current], dt * 4)
    uniforms.time.value += dt
    uniforms.travel.value = scroll * 1.35
    uniforms.pointer.value.lerp(target, dt * 4)
    const p = uniforms.pointer.value
    camera.position.set(p.x * 0.36, p.y * 0.36, -scroll * 3.85)
    mesh.rotation.z = scroll * 1.8 + 0.36 * Math.exp(-uniforms.time.value * 2)
    renderer.render(scene, camera)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const dpr = Math.min(devicePixelRatio, 1.5, Math.sqrt(pixels / (w * h)))
    renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false)
    camera.aspect = w / h
    camera.fov = 58
    camera.updateProjectionMatrix()
    mesh.scale.x = Math.max(0.42, camera.aspect / 1.72)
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
    sizing.disconnect()
    visible.disconnect()
    hero.removeEventListener('pointermove', move)
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}
