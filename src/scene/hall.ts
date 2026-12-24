import * as T from 'three'

export const spacing = 8.6
const plankSpacing = 0.43

export function hall() {
  const group = new T.Group()
  const backdrop = new T.Mesh(
    new T.PlaneGeometry(46, 25),
    new T.ShaderMaterial({
      uniforms: { door: { value: false }, phase: { value: 0 }, opacity: { value: 1 } },
      vertexShader: `varying vec2 v; void main(){
      v=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
      varying vec2 v;
      uniform bool door;
      uniform float phase, opacity;
      void main(){
        vec2 p=v;
        p.x=mod(p.x+phase+7.,14.)-7.;
        float beam=exp(-pow(abs(p.x)*.43,2.));
        float mist=exp(-.055*dot(p,p));
        vec3 ink=mix(vec3(.012,.055,.064),vec3(.03,.39,.39),mist);
        float light=exp(-length(p*vec2(.48,1.35)+vec2(0.,2.5)));
        ink+=vec3(1.,.44,.16)*light*1.75;
        ink+=vec3(.86,.3,.05)*beam*.32;
        if(door) {
          float d=max(abs(p.x)*.65,abs(p.y)*.29);
          ink+=vec3(1.,.44,.085)*(1.-smoothstep(.97,1.,d)+.6*exp(-abs(d-1.)*6.));
          ink+=vec3(1.,.55,.36)*beam*(1.-smoothstep(.65,1.,d));
        }
        gl_FragColor=vec4(ink,opacity);
      }`,
    }),
  )
  backdrop.position.z = -6
  group.add(backdrop)

  const unit = new T.BoxGeometry()
  const material = new T.ShaderMaterial({
    uniforms: { opacity: { value: 1 } },
    vertexShader: `varying vec3 n,p; varying vec2 v;
      void main(){
        v=uv;
        n=normalize(mat3(instanceMatrix)*normal);
        vec4 pos=instanceMatrix*vec4(position,1.);
        p=(modelMatrix*pos).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*pos;
      }`,
    fragmentShader: `
      uniform float opacity;
      varying vec3 n,p; varying vec2 v;
      void main(){
        float x=mod(p.x+4.3,8.6)-4.3;
        float light=exp(-abs(x)*.72);
        float rim=1.-smoothstep(0.,max(fwidth(v.y)*1.2,.01),1.-v.y);
        float side=max(0.,-n.x*sign(x));
        float glow=max(0.,n.y);
        vec3 col=vec3(.012,.05,.06)+vec3(.018,.14,.15)*(side+.55*glow);
        col+=vec3(1.,.37,.075)*(rim*(.18+.8*light)+(.62*glow+.37*side)*light);
        col+=vec3(.04,.28,.28)*smoothstep(.5,5.,-p.z)*.51;
        gl_FragColor=vec4(col,opacity);
      }`,
  })
  const part = new T.Object3D()
  function blocks(
    build: (
      box: (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        angle?: number,
      ) => void,
    ) => void,
  ) {
    const matrices: T.Matrix4[] = []
    build((x, y, z, w, h, d, angle = 0) => {
      part.position.set(x, y, z)
      part.scale.set(w, h, d)
      part.rotation.set(0, 0, angle)
      part.updateMatrix()
      matrices.push(part.matrix.clone())
    })
    const mesh = new T.InstancedMesh(unit, material, matrices.length)
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
    group.add(mesh)
    return mesh
  }
  // Vanishing stairways continue on the ceiling and on the side walls.
  const city = blocks((box) => {
    for (let i = 0; i < 25; i++) {
      for (const sign of [-1, 1]) {
        const x = sign * (2.94 + i * 0.39)
        const h = 2.8 + 1.85 * Math.sin(i * 3.12 + i * i * 0.49 + sign)
        box(x, -4.7 + h / 2, -3.3 + 0.5 * Math.sin(i), 0.37, h, 0.76)
        box(x, 5.75 - h / 2, -3.8 + 0.6 * Math.cos(i), 0.33, h, 0.8)
        box(sign * (3.3 + i * 0.26), 0.72 + i * 0.165, -1.6, 0.29, 0.158, 1.15)
        box(sign * (1.85 + i * 0.25), -2.7 + i * 0.115, -2.8, 0.27, 0.11, 1.05)
      }
    }
  })
  const steps = blocks((box) => {
    for (let i = 0; i < 24; i++) {
      box(0, -1.54 - i * 0.115, 1.6 + i * 0.27, 2.7, 0.105, 0.25)
    }
    box(0, -1.63, 0.55, 2.7, 0.27, 1.91)
  })
  const walkway = blocks((box) => {
    for (let i = -40; i <= 40; i++) {
      box(i * plankSpacing, -1.62, 0.55, 0.418, 0.25, 2.4)
    }
  })
  const deck = blocks((box) => {
    for (let i = -2; i <= 2; i++) {
      for (let j = 0; j < 5; j++)
        box(i * spacing, -1.9 - j * 0.16, 0, 3.8 - j * 0.24, 0.14, 3.2 - j * 0.24)
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 4; j++)
          box(i * spacing + sign * (3.78 + j * 0.28), 0, -2 + j * 0.36, 0.15, 13, 0.27)
      }
    }
  })
  const frames = blocks((box) => {
    for (let i = 0; i < 14; i++) {
      const d = 1.42 + i * 0.14
      for (const sign of [-1, 1]) {
        box(sign * d, 0, -4 + i * 0.29, 0.06, 7.8, 0.09)
        box(0, sign * (2.42 + i * 0.136), -4 + i * 0.29, d * 2, 0.065, 0.09)
      }
    }
  })
  return {
    group,
    setOpacity(opacity: number) {
      group.visible = opacity > 0
      material.uniforms.opacity.value = backdrop.material.uniforms.opacity.value = opacity
      material.transparent = backdrop.material.transparent = opacity < 1
    },
    update(mode: string, offset: number, floorTravel: number) {
      const moving = mode === 'events' || mode === 'pre-events'
      walkway.visible = moving
      deck.visible = moving
      frames.visible = mode === 'gate'
      steps.visible = !moving
      city.position.x = -Math.sin(offset * Math.PI * 2) * 0.45
      walkway.position.x = -(floorTravel % plankSpacing)
      deck.position.x = -(offset - Math.round(offset)) * spacing
      backdrop.material.uniforms.door.value = frames.visible
      backdrop.material.uniforms.phase.value = offset * 14
    },
  }
}

