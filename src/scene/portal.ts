import * as T from 'three'

// The aperture sits behind the walkway. Depth and occlusion come from the
// steps, figure and the separate grid surface in front.
const vertex = `
  varying vec2 v;
  void main(){
    v=(uv-.5)*4.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`

const portal = `
  varying vec2 v;
  uniform float time, opacity;
  float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float stripe(float x){
    float width=max(.02,fwidth(x));
    return (1.-smoothstep(.06,.06+width*.74,abs(fract(x)-.5)))*(1.-smoothstep(.4,1.,width));
  }
  void main(){
    vec2 p=v;
    float r=length(p);
    float a=atan(p.y,p.x);
    float t=time*.21;
    float seed=hash(gl_FragCoord.xy)-.5;
    vec3 ember=vec3(1.,.32,.034);
    vec3 light=vec3(1.,.75,.37);
    vec2 q=abs(p*vec2(1.94,1.05));
    float d=max(q.x,q.y);
    float wires=stripe(d*36.-t*3.);
    float heat=(.19+.8*wires+.86*pow(.5+.5*cos(24.*d-t),3.))*(1.-smoothstep(1.,1.15,d));
    heat+=.9*(1.-smoothstep(.43,.48,d));
    float edge=exp(-abs(d-1.)*4.);
    float glow=exp(-d*d*4.9);
    float core=1.-smoothstep(.06,.42,d);
    vec3 c=ember*(heat+glow*1.6+edge*.22)+light*(heat*heat*.16+glow*.29+core*1.2);
    c+=vec3(0.,.27,.25)*exp(-pow(abs(r-1.16)*3.,2.))*(.7+.3*sin(4.*a+t));
    c+=seed*(.09+.08*min(length(c),1.))*(1.-smoothstep(.9,1.5,r));
    gl_FragColor=vec4(c,opacity*(1.-smoothstep(1.,1.82,r)));
  }`

function ground(mobile: boolean) {
  const geometry = new T.PlaneGeometry(52, 34, mobile ? 78 : 150, mobile ? 52 : 102)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { time: { value: 0 }, mouse: { value: new T.Vector2() } },
    vertexShader: `
      varying vec2 v;
      uniform float time;
      uniform vec2 mouse;
      varying float height;
      void main(){
        vec3 p=vec3(position.x,-2.5,position.y-10.);
        float c=length(p.xz);
        float y=(sin(p.x*1.15+time*.32+p.z*.52)+.65*cos(p.x*.64-p.z*.83-time*.4));
        p.y+=.64*y+.24*sin(c*2.+time)+mouse.y*.65;
        p.y-=1.65*exp(-.09*c*c);
        p.y+=1.2*smoothstep(3.,9.,abs(p.x));
        height=p.y;
        v=p.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying vec2 v;
      varying float height;
      void main(){
        vec2 uv=v*2.5;
        vec2 grid=abs(fract(uv-.5)-.5)/max(fwidth(uv),vec2(.0001));
        float line=1.-min(min(grid.x,grid.y),1.);
        float fade=(1.-smoothstep(4.,19.,length(v)))*smoothstep(-3.,5.,v.x+7.);
        vec3 c=mix(vec3(.13,.63,.62),vec3(1.,.48,.2),exp(-abs(v.x)*.51));
        gl_FragColor=vec4(c,line*fade*smoothstep(1.25,2.2,abs(v.x))*(.36+.18*smoothstep(-2.,-.3,height)));
      }`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  return mesh
}

function stairs() {
  const steps = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.ShaderMaterial({
      vertexShader: `
      varying vec3 n;
      varying vec3 p;
      varying vec2 v;
      void main(){
        n=normal;
        v=uv;
        vec4 pos=instanceMatrix*vec4(position,1.);
        p=pos.xyz;
        gl_Position=projectionMatrix*modelViewMatrix*pos;
      }`,
      fragmentShader: `
      varying vec3 p;
      varying vec3 n;
      varying vec2 v;
      void main(){
        float lamp=exp(-abs(p.x)*2.9)*exp(-.34*max(0.,p.z-1.));
        float rim=smoothstep(.88,.98,v.y);
        float side=smoothstep(.487,.5,abs(v.x-.5));
        vec3 c=vec3(.009,.05,.057)+vec3(.035,.12,.13)*n.y;
        c+=vec3(1.,.39,.09)*(n.y*(1.38*lamp+.09)+rim*(.26+lamp)+side*.32);
        gl_FragColor=vec4(c*(1.-smoothstep(2.7,5.4,p.z)),1.);
      }`,
    }),
    28,
  )
  const tmp = new T.Object3D()
  for (let i = 0; i < 28; i++) {
    tmp.position.set(0, -1.23 - i * 0.107, 0.8 + i * 0.314)
    tmp.scale.set(2.55, 0.098, 0.285)
    tmp.updateMatrix()
    steps.setMatrixAt(i, tmp.matrix)
  }
  return steps
}

export function threshold(scene: T.Scene, mobile: boolean) {
  const uniforms = { time: { value: 0 }, opacity: { value: 1 } }
  const surface = new T.Mesh(
    new T.PlaneGeometry(14.4, 14.4),
    new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: portal,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  surface.position.z = -1.3
  surface.renderOrder = -3
  const floor = ground(mobile)
  scene.add(surface, floor, stairs())
  return (t: number, pointer: T.Vector2, opacity: number) => {
    uniforms.time.value = floor.material.uniforms.time.value = t
    floor.material.uniforms.mouse.value = pointer
    uniforms.opacity.value = opacity
  }
}
