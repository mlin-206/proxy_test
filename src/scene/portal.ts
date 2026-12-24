import * as T from 'three'

// The aperture sits behind the walkway. Depth and occlusion come from the
// steps, embedded hoops, figure and the separate grid surface in front.
const vertex = `
  varying vec2 v;
  void main(){
    v=(uv-.5)*4.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`

const portal = `
  varying vec2 v;
  uniform float time, mode;
  uniform vec2 mouse;
  float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float stripe(float x){
    float width=max(.02,fwidth(x));
    return (1.-smoothstep(.06,.06+width*.74,abs(fract(x)-.5)))*(1.-smoothstep(.4,1.,width));
  }
  mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  void main(){
    vec2 p=v;
    float r=length(p);
    float a=atan(p.y,p.x);
    float t=time*.21;
    float seed=hash(gl_FragCoord.xy)-.5;
    vec3 ember=vec3(1.,.32,.034);
    vec3 light=vec3(1.,.75,.37);
    float d=r;
    float wires=0.,heat=0.;
    if(mode<.5){
      // A family of logarithmic spirals modulates the ring spacing.
      float phase=a*5.-log(r+.16)*12.+t*3.;
      float k=r+.045*r*sin(phase)+.024*sin(3.*a+t*2.+r*8.);
      float wave=.5+.5*cos(phase);
      d=r+.024*sin(3.*a-t+r*6.);
      wires=stripe(k*43.-t*2.);
      heat=.08+.94*pow(wave,2.8)+wires*(.32+wave);
      heat+=.32*pow(.5+.5*cos(k*27.-t*2.),4.);
      heat*=1.-smoothstep(.91,1.05,d);
      heat+=.36*exp(-abs(d-.97)*37.);
    }else if(mode<1.5){
      vec2 q=spin(.22*sin(t)+r*.38+mouse.x*.6)*p;
      d=max(abs(q.x),abs(q.y))*1.25;
      wires=stripe(d*40.-t*3.);
      heat=(.12+1.3*wires+.55*pow(.5+.5*cos(21.*d-2.*t),4.))*(1.-smoothstep(.91,1.,d));
    }else{
      vec2 q=abs(p*vec2(1.94,1.05));
      d=max(q.x,q.y);
      wires=stripe(d*36.-t*3.);
      heat=(.19+.8*wires+.86*pow(.5+.5*cos(24.*d-t),3.))*(1.-smoothstep(1.,1.15,d));
      heat+=.9*(1.-smoothstep(.43,.48,d));
    }
    float edge=exp(-abs(d-1.)*4.);
    float glow=exp(-d*d*4.9);
    float core=1.-smoothstep(.06,.42,d);
    vec3 c=ember*(heat+glow*1.6+edge*.22)+light*(heat*heat*.16+glow*.29+core*1.2);
    c+=vec3(0.,.27,.25)*exp(-pow(abs(r-1.16)*3.,2.))*(.7+.3*sin(4.*a+t));
    c+=seed*(.09+.08*min(length(c),1.))*(1.-smoothstep(.9,1.5,r));
    gl_FragColor=vec4(c,1.-smoothstep(1.,1.82,r));
  }`

function ground() {
  const geometry = new T.PlaneGeometry(52, 34, 150, 102)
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

export function landscape(scene: T.Scene) {
  const uniforms = { time: { value: 0 }, mouse: { value: new T.Vector2() }, mode: { value: 0 } }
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
  const floor = ground()
  const rings = new T.Group()
  const thread = new T.TorusGeometry(1, 0.00115, 4, 240)
  for (let i = 0; i < 12; i++) {
    const hoop = new T.Mesh(
      thread,
      new T.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffac61 : 0x83dbcd,
        transparent: true,
        opacity: 0.55 - i * 0.032,
      }),
    )
    hoop.scale.setScalar(3.22 + i * 0.058)
    rings.add(hoop)
  }
  scene.add(surface, floor, rings, stairs())
  return (t: number, pointer: T.Vector2, mode: number) => {
    uniforms.time.value = floor.material.uniforms.time.value = t
    uniforms.mouse.value = floor.material.uniforms.mouse.value = pointer
    uniforms.mode.value = mode
    rings.visible = mode === 0
    rings.children.forEach((ring, i) => {
      ring.rotation.set(
        0.24 * Math.sin(t * 0.27 + i * 0.38) + pointer.y * 0.24,
        0.36 * Math.cos(t * 0.37 - i * 0.23) + pointer.x * 0.4,
        0,
      )
    })
  }
}
