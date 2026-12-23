import * as THREE from 'three'

// Orthographic rays intersect the planet and moon. Surface noise is attached
// to the rotating sphere rather than the screen, with the disk behind both.
const fragmentShader=`
uniform float time;
uniform vec2 pointer;
varying vec2 plane;
float hash(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  vec2 p=plane*vec2(2.6,1.68)-pointer*.08;
  float r=length(p);
  vec2 disk=spin(-.53-.09*pointer.x)*p;
  float dust=noise(disk*vec2(4.,17.)-time*.16);
  float band=abs(disk.y+.3-.09*disk.x*disk.x+.115*(dust-.5));
  float glow=exp(-band*2.6);
  vec3 amber=vec3(1.,.4,.09);
  vec3 color=mix(vec3(.92,.12,.04),amber,smoothstep(.03,.23,band))*glow*1.47;
  color+=vec3(.07,.35,.36)*exp(-abs(r-1.)*5.);
  float alpha=clamp(glow*1.7+exp(-abs(r-1.)*4.),0.,1.);
  float a=time*.42+.55+pointer.x*.6;
  vec3 moon=vec3(1.23*cos(a),.94*sin(a),1.32*sin(a));
  moon.xy=spin(-.83)*vec2(moon.x,-moon.y);
  float orbit=length(spin(.83)*p/vec2(1.23,.94));
  float line=1.-smoothstep(.001,.006,abs(orbit-1.));
  float grain=hash(gl_FragCoord.xy)-.5;
  float depth=-2.;
  if(r<1.){
    vec3 n=vec3(p,sqrt(1.-r*r));
    depth=n.z;
    vec3 light=normalize(vec3(-.83+pointer.x*.36,.35+pointer.y*.4,-.15));
    float day=smoothstep(-.28,1.,dot(n,light));
    float rim=pow(1.-n.z,1.65);
    vec3 surface=n;
    surface.xz=spin(time*.15)*n.xz;
    float textureField=noise(surface.xy*9.+surface.z*3.)*.1+noise(surface.xy*48.)*.055;
    color=vec3(.023,.048,.065)+vec3(.012,.17,.18)*n.y*n.y;
    color+=vec3(1.,.48,.17)*day*(.9+textureField);
    color+=vec3(.97,.16,.025)*smoothstep(.57,1.,-p.y)*(.83+rim);
    color+=rim*vec3(.28,.17,.07);
    alpha=1.;
    if((spin(.83)*p).y>0.)line=0.;
  }
  if(moon.z>depth-.04){
    float dist=length(p-moon.xy);
    float aura=exp(-max(0.,dist-.158)*10.);
    color+=vec3(1.,.61,.22)*aura*.53;
    color=mix(color,vec3(1.,.943,.82),1.-smoothstep(.165,.175,dist));
    alpha=max(alpha,aura);
  }
  color+=grain*(.09+color*.16);
  color+=line*.44;
  alpha=max(alpha,line*.6);
  alpha*=1.-smoothstep(.72,1.,max(abs(plane.x),abs(plane.y)));
  gl_FragColor=vec4(color,alpha);
}`

export function mountEclipse(canvas:HTMLCanvasElement,still:boolean){
 const context=canvas.getContext('webgl2',{alpha:true})
 if(!context)return
 const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true})
 const scene=new THREE.Scene()
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,0,2)
 camera.position.z=1
 const pointer=new THREE.Vector2()
 const target=new THREE.Vector2()
 const uniforms={time:{value:0},pointer:{value:pointer}}
 const material=new THREE.ShaderMaterial({uniforms,fragmentShader,vertexShader:`
 varying vec2 plane;
 void main(){plane=position.xy;gl_Position=vec4(position,1.);}
 `})
 const quad=new THREE.PlaneGeometry(2,2)
 scene.add(new THREE.Mesh(quad,material))
 let frame=0,last=0
 function draw(now:number){
    if(!still) frame=requestAnimationFrame(draw)
    if(!still && now-last<30)return
    uniforms.time.value+=still?0:Math.min((now-last)*.001,.08)
    pointer.lerp(target,.09)
    renderer.render(scene,camera)
    last=now
 }
 const resize=new ResizeObserver(()=>{
   const w=Math.min(1250,Math.round(canvas.clientWidth*devicePixelRatio))
   renderer.setSize(w,Math.round(w*.646),false)
   if(still)draw(0)
 })
 resize.observe(canvas)
 function move(e:PointerEvent){
   const box=canvas.getBoundingClientRect()
   target.set((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2)
 }
 const visible=new IntersectionObserver(([entry])=>{
   cancelAnimationFrame(frame)
   if(entry.isIntersecting)draw(performance.now())
 })
 visible.observe(canvas)
 canvas.addEventListener('pointermove',move)
 return ()=>{
   visible.disconnect()
   resize.disconnect()
   cancelAnimationFrame(frame)
   canvas.removeEventListener('pointermove',move)
   quad.dispose()
   material.dispose()
   renderer.dispose()
 }
}
