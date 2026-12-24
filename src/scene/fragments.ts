import * as T from 'three'

// Facets reflect a narrow band of the accretion disk and the cold sky above it.
export function fragments() {
  const material = new T.ShaderMaterial({
    vertexShader: `
   varying vec3 normalEye,view;
   void main(){
     vec4 pos=modelViewMatrix*instanceMatrix*vec4(position,1.);
     normalEye=normalMatrix*mat3(instanceMatrix)*normal;
     view=-pos.xyz;
     gl_Position=projectionMatrix*pos;
   }`,
    fragmentShader: `
   varying vec3 normalEye,view;
   void main(){
     vec3 n=normalize(normalEye), v=normalize(view);
     vec3 r=reflect(-v,n);
     float rim=pow(1.-max(dot(n,v),0.),3.);
     float line=exp(-abs(r.y+.34*r.x+.21)*27.);
     float sky=smoothstep(.64,1.,r.y);
     vec3 col=vec3(.012,.035,.042)+vec3(.52,.73,.78)*sky*sky;
     col+=vec3(1.,.39,.095)*(line*1.3+rim*.82+.14*max(0.,-r.y));
     gl_FragColor=vec4(col,1.);
   }`,
  })
  const shape = new T.OctahedronGeometry(1)
  shape.scale(0.62, 1.5, 0.48)
  shape.applyMatrix4(new T.Matrix4().makeShear(0.18, 0.2, 0.27, 0, 0, 0))
  shape.computeVertexNormals()
  const mesh = new T.InstancedMesh(shape, material, 86)
  mesh.frustumCulled = false
  const proxy = new T.Object3D()
  const random = (i: number) => T.MathUtils.euclideanModulo(Math.sin(i * 112.34) * 48271, 1)
  const pieces = Array.from({ length: mesh.count }, (_, i) => ({
    x: (i % 2 ? 1 : -1) * (0.31 + 0.19 * random(i + 1)),
    y: (random(i + 95) - 0.5) * 0.81,
    size: i < 6 ? 0.026 + 0.017 * random(i + 5) : 0.002 + 0.012 * random(i + 35) ** 3,
    depth: random(i + 13),
    spin: random(i + 38) * 2 - 1,
  }))
  function animate(time: number, aspect: number, mouse: T.Vector2, travel: number, pulse: number) {
    pieces.forEach(({ x, y, depth, size, spin }, i) => {
      const f = 1 + travel * travel * 10 + pulse * 0.23
      const u = x * f + Math.sin(time * 0.24 + i) * 0.028 - mouse.x * 0.08 * depth
      const v = y * f + Math.sin(time * 0.43 + i * 7) * 0.034 - mouse.y * 0.08 * depth
      const dx = u - mouse.x,
        dy = v - mouse.y
      const push = 0.09 * Math.exp(-40 * (dx * dx + dy * dy))
      const distance = 2 + depth * 3
      const h = distance * 0.9326
      proxy.position.set((u + dx * push) * h * aspect, (v + dy * push) * h, 5 - distance)
      proxy.rotation.set(
        time * 0.29 + i + mouse.y,
        spin * time * 0.61 + i * 3 + pulse * 2,
        spin * 2 + Math.sin(time * 0.46 + i) * 0.5 + travel * 5,
      )
      proxy.scale.setScalar(size * h * Math.min(1, aspect) * (1 + pulse * 0.55))
      proxy.updateMatrix()
      mesh.setMatrixAt(i, proxy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  return {
    mesh,
    animate,
    dispose() {
      mesh.dispose()
      shape.dispose()
      material.dispose()
    },
  }
}
