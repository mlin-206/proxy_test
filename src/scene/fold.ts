import * as THREE from 'three'

// A (2,3) torus knot on the Clifford torus in R4. Rotate the curve in
// XW and YZ, project into 3D, then sweep a ribbed surface along it.
const vertexShader = `
uniform float time,travel;
uniform vec2 pointer;
varying vec3 viewPoint;
varying vec2 grid;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 curve(float u,float t){
  vec4 p=vec4(.83*cos(2.*u),.83*sin(2.*u),.558*cos(3.*u),.558*sin(3.*u));
  p.xw=turn(.14+.28*sin(t)+pointer.x*.54)*p.xw;
  p.yz=turn(.23+.22*cos(t*.85)+pointer.y*.51)*p.yz;
  p.zw=turn(.3*travel+pointer.y*.32)*p.zw;
  p.xy=turn(-.22*travel+pointer.x*.36)*p.xy;
  return 1.63*p.xyz/(1.64-p.w);
}
void main(){
  grid=uv;
  float u=uv.x*6.2831853,v=uv.y*6.2831853;
  float t=.48*time+2.*travel;
  vec3 center=curve(u,t);
  vec3 tangent=normalize(curve(u+.003,t)-curve(u-.003,t));
  vec3 axis=normalize(cross(tangent,normalize(center)));
  vec3 other=cross(axis,tangent);
  float radius=.225+.05*sin(6.*u+t);
  vec3 pos=center+radius*(axis*cos(v)+other*sin(v));
  pos.xz=turn(.32*sin(t))*pos.xz;
  pos.xy=turn(t*.55+.55)*pos.xy;
  pos.x*=1.2;
  viewPoint=(modelViewMatrix*vec4(pos,1.)).xyz;
  gl_Position=projectionMatrix*vec4(viewPoint,1.);
}`
const fragmentShader = `
uniform float time;
varying vec3 viewPoint;
varying vec2 grid;
float strip(float a,float width){return 1.-smoothstep(0.,width,abs(a));}
void main(){
  vec3 n=normalize(cross(dFdx(viewPoint),dFdy(viewPoint)));
  vec3 v=normalize(-viewPoint);
  vec3 r=reflect(-v,n);
  float edge=pow(1.-abs(dot(n,v)),2.);
  float s=.72*r.y+.48*r.x+.34*r.z;
  float heat=smoothstep(-.55,.48,r.x+.4*r.z);
  vec3 hot=vec3(1.,.31,.035);
  vec3 cold=vec3(.14,.72,.71);
  vec3 c=mix(cold,hot,heat)*(.21+.68*strip(s-.23,.61));
  c+=vec3(.97,.93,.78)*(strip(s-.36,.11)+.5*strip(s+.84,.21));
  c+=edge*mix(cold,vec3(1.,.68,.36),heat);
  float line=grid.x*115.+grid.y*2.;
  float width=fwidth(line);
  float rib=1.-smoothstep(.016,.016+width,abs(fract(line)-.5));
  c*=.65+.35*cos(line*6.283);
  c+=mix(vec3(.52,.89,.94),vec3(1.,.59,.18),heat)*rib*.72;
  float pulse=fract(grid.y-grid.x*3.-time*.17);
  c+=strip(pulse-.5,.045)*vec3(1.,.43,.11)*.8;
  gl_FragColor=vec4(c,1.);
}`
export function mountFold(canvas: HTMLCanvasElement, still: boolean, onLost?: () => void) {
  const context = canvas.getContext('webgl2', { alpha: true })
  if (!context) return
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(39, 1.55, 0.1, 30)
  camera.position.z = 5.35
  const pointer = new THREE.Vector2()
  const target = new THREE.Vector2()
  const uniforms = { time: { value: 0 }, travel: { value: 0 }, pointer: { value: pointer } }
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
  })
  const quad = new THREE.PlaneGeometry(1, 1, 280, 40)
  scene.add(new THREE.Mesh(quad, material))
  let frame = 0,
    last = 0,
    lost = false
  function draw(now: number) {
    if (lost) return
    if (!still) frame = requestAnimationFrame(draw)
    if (!still && now - last < 30) return
    uniforms.time.value += still ? 0 : Math.min((now - last) * 0.001, 0.08)
    pointer.lerp(target, 0.09)
    uniforms.travel.value = still ? 0 : canvas.getBoundingClientRect().top / innerHeight - 0.15
    renderer.render(scene, camera)
    last = now
  }
  const resize = new ResizeObserver(() => {
    const w = Math.min(1250, Math.round(canvas.clientWidth * devicePixelRatio))
    renderer.setSize(w, Math.round(w * 0.646), false)
    if (still) draw(0)
  })
  resize.observe(canvas)
  function move(e: PointerEvent) {
    const box = canvas.getBoundingClientRect()
    target.set(
      ((e.clientX - box.left) / box.width) * 2 - 1,
      1 - ((e.clientY - box.top) / box.height) * 2,
    )
  }
  const visible = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) draw(performance.now())
  })
  function contextLost() {
    lost = true
    cancelAnimationFrame(frame)
    onLost?.()
  }
  visible.observe(canvas)
  canvas.addEventListener('webglcontextlost', contextLost)
  canvas.addEventListener('pointermove', move)
  return () => {
    visible.disconnect()
    resize.disconnect()
    cancelAnimationFrame(frame)
    canvas.removeEventListener('webglcontextlost', contextLost)
    canvas.removeEventListener('pointermove', move)
    quad.dispose()
    material.dispose()
    renderer.dispose()
  }
}
