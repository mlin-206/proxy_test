import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const smooth = T.MathUtils.smoothstep
export function explorer() {
  const walker = new T.Group()
  let disposed = false
  let failed = false
  let mixer: T.AnimationMixer | undefined
  let stride: T.AnimationAction | undefined
  new GLTFLoader().load(
    '/worlds/explorer.glb',
    ({ scene: model, animations }) => {
      model.traverse((mesh) => {
        if (mesh instanceof T.Mesh) {
          // The supplied mesh is Z-up in its bind pose. Narrow the round helmet,
          // bulk out the coat, and retain the rig's original joint weights.
          const vertices = mesh.geometry.getAttribute('position')
          for (let i = 0; i < vertices.count; i++) {
            const x = vertices.getX(i),
              y = vertices.getY(i),
              z = vertices.getZ(i)
            const head = smooth(z, 1.14, 1.22)
            const coat = smooth(z, 0.58, 0.7) * (1 - smooth(z, 1, 1.16))
            const scale = 1 - 0.44 * head + 0.29 * coat * (1 - smooth(Math.abs(y), 0.15, 0.25))
            vertices.setXYZ(i, x * scale, y * scale, z - 0.11 * head * smooth(z, 1.14, 1.51))
          }
          mesh.material.map?.dispose()
          mesh.material.dispose()
          mesh.material = new T.MeshBasicMaterial({ color: 0x030909, fog: false })
        }
      })
      if (disposed) {
        release(model)
        return
      }
      model.rotation.y = Math.PI
      walker.add(model)
      // Keep both feet planted at the threshold, then blend into the walk.
      walker.updateWorldMatrix(true, false)
      model.updateMatrixWorld()
      for (const [name, angle] of [
        ['Skeleton_arm_joint_L__4_', 0.82],
        ['Skeleton_arm_joint_R', -0.82],
        ['leg_joint_L_1', -0.105],
        ['leg_joint_R_1', 0.105],
      ] as const) {
        const joint = model.getObjectByName(name)!
        const parent = joint.parent!.getWorldQuaternion(new T.Quaternion())
        const turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), angle)
        joint.quaternion.premultiply(parent.clone().invert().multiply(turn).multiply(parent))
      }
      // Attach a raised collar and the jacket hem to the animated torso.
      const cloth = new T.MeshBasicMaterial({ color: 0x030909, fog: false })
      const collar = new T.Mesh(new T.IcosahedronGeometry(1, 1), cloth)
      collar.position.set(0, 1.09, 0.028)
      collar.scale.set(0.13, 0.075, 0.123)
      const jacket = new T.Mesh(new T.CylinderGeometry(0.14, 0.177, 0.36, 12), cloth)
      jacket.position.set(0, 0.79, 0.018)
      jacket.scale.z = 0.78
      walker.add(collar, jacket)
      walker.updateWorldMatrix(true, false)
      model.updateMatrixWorld()
      model.getObjectByName('torso_joint_3')!.attach(collar)
      model.getObjectByName('Skeleton_torso_joint_2')!.attach(jacket)
      mixer = new T.AnimationMixer(model)
      stride = mixer.clipAction(animations[0]).play()
    },
    undefined,
    () => {
      failed = true
    },
  )
  return {
    get settled() {
      return !!mixer || failed
    },
    walker,
    animate(time: number, weight: number) {
      stride?.setEffectiveWeight(weight)
      mixer?.setTime(time)
    },
    dispose() {
      disposed = true
    },
  }
}
export function release(group: T.Object3D) {
  group.traverse((object) => {
    if (object instanceof T.Mesh || object instanceof T.Line || object instanceof T.Points) {
      object.geometry.dispose()
      object.material.dispose()
      if (object instanceof T.InstancedMesh) object.dispose()
    }
  })
}
