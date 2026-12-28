import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Keep moving parts in their own local space. Only plain surfaces with the
// same lighting model can share a vertex-colour material.
export function bakeMeshes(group, destination = group, keep = null) {
  group.updateMatrixWorld(true)
  const inverse = group.matrixWorld.clone().invert()
  const batches = new Map()
  group.traverse((o) => {
    if (!o.isMesh || o === keep) return
    const g = o.geometry
      .clone()
      .applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld))
    const m = o.material
    const tint =
      !m.map &&
      !m.transparent &&
      (m.isMeshLambertMaterial ||
        m.isMeshPhongMaterial ||
        m.isMeshBasicMaterial)
    const key = tint
      ? [m.type, m.shininess, m.specular?.getHex(), m.side].join('/')
      : m
    if (!batches.has(key)) {
      const material = tint ? m.clone() : m
      if (tint) {
        material.vertexColors = true
        material.color.set(0xffffff)
      }
      batches.set(key, [material, []])
    }
    if (tint) {
      const colors = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < colors.length; i += 3) m.color.toArray(colors, i)
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
    }
    batches.get(key)[1].push(g)
  })
  for (const child of [...group.children])
    if (child !== keep && !child.isSprite) group.remove(child)
  for (const [material, list] of batches.values()) {
    const mesh = new T.Mesh(mergeGeometries(list), material)
    // The parent may animate. The vertices already contain the local transform.
    mesh.matrixAutoUpdate = false
    destination.add(mesh)
  }
}
