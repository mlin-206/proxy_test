import * as T from 'three'

// A single indexed net is projected into each visible gap in the page.
// Taking the positions from the actual sections keeps it aligned on resize.
export function interludes() {
  const regions = Array.from(document.querySelectorAll<HTMLElement>('.interlude'))
  const positions: number[] = []
  const indices: number[] = []
  const cols = 192,
    rows = 56
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const n = positions.length / 3
      positions.push(j / cols, i / rows, 0)
      if (j) indices.push(n - 1, n)
      if (i && j % 4 === 0) indices.push(n - cols - 1, n)
    }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  const group = new T.Group()
  const layers = regions.map((_, index) => {
    const uniforms = {
      mode: { value: index },
      time: { value: 0 },
      mouse: { value: new T.Vector2() },
      region: { value: new T.Vector3() },
    }
    const mesh = new T.LineSegments(
      geometry,
      new T.ShaderMaterial({
        uniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `
        uniform float time,mode;
        uniform vec2 mouse;
        uniform vec3 region;
        varying vec4 color;
        varying float y;
        const float tau=6.2831853;
        mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
        void main(){
          float u=position.x,v=position.y;
          float x=u*2.-1., h=v*2.-1.;
          float t=time*.34+region.x*2.8+mouse.x;
          float a=u*tau;
          vec3 p=vec3(x,h,0.);
          if(mode<.5){
            // An undulating sheet with a depression that follows the pointer.
            float hole=exp(-8.*pow(abs(x-mouse.x),2.)-2.*h*h);
            p=vec3(x*1.16,h*.46+.38*sin(6.*x+h+t)-hole*.76,h*.62+hole);
          }else if(mode<1.5){
            // Frames spiral around the passage's vanishing point.
            vec2 q=vec2(cos(a),sin(a));
            q/=max(abs(q.x),abs(q.y));
            p=vec3(rotate(t*.46+v*1.72)*q*(.12+1.12*v),h*.72);
            p.y*=1.23;
          }else if(mode<2.5){
            // The seam of the strip reverses its orientation after one lap.
            float theta=a*.5+t;
            float r=.73+.28*h*cos(theta);
            p=vec3(r*cos(a),h*.59*sin(theta),r*sin(a));
            p.yz=rotate(.53+.19*sin(t))*p.yz;
          }else if(mode<3.5){
            float twist=x*4.+t;
            p=vec3(1.23*x,.87*h*cos(twist),h*sin(twist));
            p.y+=.18*sin(6.*x+t);
          }else if(mode<4.5){
            // Parallel sections of a projected Clifford torus.
            float b=v*tau;
            float w=sin(b)*cos(t)-cos(a)*sin(t);
            p=vec3(cos(a)*cos(t)+sin(b)*sin(t),sin(a),cos(b));
            p.yz=rotate(t*.43)*p.yz;
            p*=.88/(1.6-.48*w);
          }else{
            float r=.19+.72*v+.08*sin(4.*a+t+v*8.);
            p=vec3(r*cos(a),r*sin(a),.64*cos(a*3.+v*5.+t));
            p.xz=rotate(.32*sin(t))*p.xz;
          }
          p.yz=rotate(mouse.y*.54)*p.yz;
          float perspective=3.8/(3.8-p.z);
          p.xy*=perspective;
          if(mode>1.5&&mode<2.5)p.x*=.94;
          if(mode>3.5)p.x*=min(1.1,2.2/region.z);
          y=p.y;
          gl_Position=vec4(p.x,region.x+p.y*region.y,0.,1.);
          float shine=pow(.5+.5*cos(v*15.+t*2.+u*7.),8.);
          float mixValue=smoothstep(-.34,.35,sin(u*6.+v*4.+t));
          vec3 ink=mix(vec3(.16,.74,.72),vec3(1.,.36,.06),mixValue);
          color=vec4(ink+vec3(.26,.15,.05)*shine,(.23+.42*shine)*perspective);
        }`,
        fragmentShader: `
        varying vec4 color; varying float y;
        void main(){
          gl_FragColor=vec4(color.rgb,color.a*(1.-smoothstep(.65,1.06,abs(y))));
        }`,
      }),
    )
    mesh.frustumCulled = false
    group.add(mesh)
    return mesh
  })
  function update(time: number, pointer: T.Vector2, height: number) {
    regions.forEach((region, i) => {
      const rect = region.getBoundingClientRect(),
        mesh = layers[i]
      mesh.visible = rect.bottom > 0 && rect.top < height
      if (!mesh.visible) return
      const { uniforms } = mesh.material
      uniforms.time.value = time
      uniforms.mouse.value = pointer
      uniforms.region.value.set(
        1 - (rect.top * 2 + rect.height) / height,
        rect.height / height,
        rect.width / rect.height,
      )
    })
  }
  return {
    group,
    update,
    dispose() {
      geometry.dispose()
      layers.forEach((m) => m.material.dispose())
    },
  }
}
