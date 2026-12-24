import * as THREE from 'three'
import type { FestivalEvent } from '../content'

// Sample a virtual studio on a sphere. The bright strips give the bevels a
// readable reflection without an environment-map bake on the visitor's GPU.
function studioReflection(size: number) {
  const pixels = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (2 * x + 1) / size - 1
      const ny = (2 * y + 1) / size - 1
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))
      const rx = 2 * nx * nz,
        ry = 2 * ny * nz,
        rz = 2 * nz * nz - 1
      const horizon = 0.48 * Math.exp(-25 * (ry + 0.32) ** 2)
      const strip = 0.88 * Math.exp(-30 * (ry - 0.57 + rx * 0.23) ** 4)
      const rim = 0.66 * Math.exp(-14 * (rx + 0.78) ** 2 - 1.8 * (ry + 0.12) ** 2)
      const value = Math.min(1, 0.12 + horizon + strip + rim + 0.16 * (1 - rz))
      const i = (y * size + x) * 4
      pixels.fill(Math.round(255 * value), i, i + 3)
      pixels[i + 3] = 255
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}

export function exhibition(compact: boolean) {
  const reflection = studioReflection(compact ? 96 : 160)
  const metal = (color: string) => new THREE.MeshMatcapMaterial({ color, matcap: reflection })
  const bronze = metal('#ff862e')
  const silver = metal('#ccede3')
  const graphite = metal('#496d68')
  const frame = new THREE.Shape()
  frame.moveTo(-1, -1)
  frame.lineTo(1, -1)
  frame.lineTo(1, 1)
  frame.lineTo(-1, 1)
  frame.closePath()
  const hole = new THREE.Path()
  hole.moveTo(-0.81, -0.81)
  hole.lineTo(-0.81, 0.81)
  hole.lineTo(0.81, 0.81)
  hole.lineTo(0.81, -0.81)
  hole.closePath()
  frame.holes.push(hole)
  const geometry = new THREE.ExtrudeGeometry(frame, {
    depth: 0.105,
    bevelEnabled: true,
    bevelSize: 0.032,
    bevelThickness: 0.034,
    bevelSegments: 3,
  })
  geometry.center()
  function build(shape: FestivalEvent['art']) {
    const object = new THREE.Group()
    const knot =
      shape === 'wave' || shape === 'knot'
        ? new THREE.TorusKnotGeometry(1.06, 0.25, compact ? 88 : 144, 6, 2, 3)
        : undefined
    if (knot) {
      object.add(new THREE.Mesh(knot, bronze))
      const wire = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.06, 0.268, compact ? 72 : 112, 6, 2, 3),
        new THREE.MeshBasicMaterial({ color: '#f8d7a2', wireframe: true }),
      )
      object.add(wire)
    } else {
      const cage = shape === 'grid' || shape === 'orbit'
      const count = cage ? 6 : 12
      for (let i = 0; i < count; i++) {
        const ring = new THREE.Mesh(
          geometry,
          cage ? (i % 2 ? graphite : silver) : i < 4 ? graphite : i < 8 ? bronze : silver,
        )
        if (cage) {
          const axis = i % 3
          ring.rotation.set(axis === 1 ? Math.PI / 2 : 0, axis === 0 ? Math.PI / 2 : 0, 0)
          ring.position.setComponent(axis, i < 3 ? 1 : -1)
        } else {
          ring.rotation.set(-Math.PI / 2, 0, i * 0.116)
          ring.position.y = (i - 5.5) * 0.197
        }
        object.add(ring)
      }
      if (cage) {
        const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.94), bronze)
        object.add(core)
      }
    }
    return object
  }
  return {
    build,
    dispose() {
      reflection.dispose()
      geometry.dispose()
      silver.dispose()
      bronze.dispose()
      graphite.dispose()
    },
  }
}
