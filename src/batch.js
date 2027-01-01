import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Keep moving parts in their own local space. Only plain surfaces with the
// same lighting model can share a vertex-colour material.
export function bakeMeshes(
  group,
  destination = group,
  keep = null,
  spatial = false,
) {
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
      (!m.map ||
        (m.isMeshPhongMaterial &&
          m.map.wrapS === T.RepeatWrapping &&
          m.map.wrapT === T.RepeatWrapping)) &&
      !m.vertexColors &&
      !m.alphaMap &&
      !m.normalMap &&
      !m.transparent &&
      (m.isMeshLambertMaterial ||
        m.isMeshPhongMaterial ||
        m.isMeshBasicMaterial)
    // Textures cloned for wall widths share the same source. Move their
    // repeat/offset into the UVs, so one material can draw the entire set.
    if (tint && m.map) {
      m.map.updateMatrix()
      g.attributes.uv.applyMatrix3(m.map.matrix)
    }
    const key = tint
      ? [
          m.type,
          m.shininess,
          m.specular?.getHex(),
          m.side,
          m.map?.source.uuid,
          m.emissive?.getHex(),
          m.flatShading,
        ].join('/')
      : m
    if (!batches.has(key)) {
      const material = tint ? m.clone() : m
      if (tint) {
        if (m.map) {
          const map = m.map.clone()
          map.repeat.set(1, 1)
          map.offset.set(0, 0)
          map.rotation = 0
          map.needsUpdate = true
          material.map = map
        }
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
    const ranges = spatial && !material.transparent ? partition(list) : null
    const mesh = new T.Mesh(mergeGeometries(list), material)
    if (ranges) trimToView(mesh, ranges)
    // The parent may animate. The vertices already contain the local transform.
    mesh.matrixAutoUpdate = false
    destination.add(mesh)
  }
}

// Keep a single indexed draw per material. Order large static sets by depth
// along the house / path, keeping small groups of neighbours together. Trim
// only wholly invisible runs at the two ends, never geometry in between.
function partition(list) {
  if (
    list.length < 12 ||
    list.reduce((sum, g) => sum + (g.index?.count || 0), 0) < 9000
  )
    return
  for (const g of list) g.computeBoundingBox()
  const middle = (g) => g.boundingBox.min.z + g.boundingBox.max.z
  list.sort((a, b) => middle(a) - middle(b))
  const ranges = []
  let end = 0
  for (const g of list) {
    let last = ranges.at(-1)
    if (!last || end - last.start >= 900 || middle(g) - last.z > 1.5) {
      last = { z: middle(g), bounds: new T.Box3(), start: end }
      ranges.push(last)
    }
    last.bounds.union(g.boundingBox)
    end += g.index.count
    last.end = end
  }
  return ranges
}

function trimToView(mesh, ranges) {
  const clip = new T.Matrix4()
  const view = new T.Frustum()
  const geometry = mesh.geometry
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    clip
      .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .multiply(mesh.matrixWorld)
    view.setFromProjectionMatrix(clip)
    let lo = 0,
      hi = ranges.length - 1
    while (lo <= hi && !view.intersectsBox(ranges[lo].bounds)) lo++
    while (hi > lo && !view.intersectsBox(ranges[hi].bounds)) hi--
    if (lo > hi) geometry.setDrawRange(0, 0)
    else
      geometry.setDrawRange(ranges[lo].start, ranges[hi].end - ranges[lo].start)
  }
  // A caster behind the player can still throw a shadow into view.
  mesh.onBeforeShadow = () => geometry.setDrawRange(0, Infinity)
}
