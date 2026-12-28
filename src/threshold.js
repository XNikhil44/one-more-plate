import * as T from 'three'

// The two sets meet at a doorway. Render from the eye through its four
// corners, so the far room moves naturally when you sidestep on the porch.
function opening(scene, x, y, z, yaw) {
  const texture = new T.WebGLRenderTarget(480, 768, { depthBuffer: true })
  const pane = new T.Mesh(
    new T.PlaneGeometry(1.302, 2.398),
    new T.MeshBasicMaterial({
      map: texture.texture,
      toneMapped: false,
      fog: false,
    }),
  )
  pane.position.set(x, y, z)
  pane.rotation.y = yaw
  pane.visible = false
  scene.add(pane)
  return { pane, texture }
}
export function threshold(inside, outside) {
  const yard = opening(outside, 0, 1.51, 0.236, 0)
  const home = opening(inside, 1.66, 1.181, 4.123, Math.PI)
  const lens = new T.PerspectiveCamera()
  let previous = '',
    updated = -Infinity
  return function drawPass(renderer, cam, area, amount) {
    const entering = area === 'yard'
    const { pane, texture } = entering ? yard : home
    yard.pane.visible = home.pane.visible = false
    if (amount < 0.008) {
      previous = ''
      return
    }
    pane.visible = true
    const sign = entering ? 1 : -1
    const eye = cam.position
    const d = Math.max(0.08, (eye.z - pane.position.z) * sign)
    const lateral = (eye.x - pane.position.x) * sign,
      vertical = eye.y - pane.position.y
    const stamp = [area, ...eye.toArray().map((v) => v.toFixed(2))].join()
    const now = performance.now()
    if (stamp === previous && now - updated < 100) return
    updated = now
    previous = stamp
    const other = (entering ? home : yard).pane.position
    lens.position.set(
      other.x + sign * lateral,
      other.y + vertical,
      other.z + sign * d,
    )
    lens.rotation.y = entering ? 0 : Math.PI
    // Exclude the far set's door, trim and latch from its own view.
    const near = d + 0.25,
      k = near / d
    lens.near = near
    lens.far = 38
    lens.projectionMatrix.makePerspective(
      (-0.651 - lateral) * k,
      (0.651 - lateral) * k,
      (1.199 - vertical) * k,
      (-1.199 - vertical) * k,
      near,
      38,
    )
    lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert()
    const target = renderer.getRenderTarget()
    renderer.setRenderTarget(texture)
    renderer.render(entering ? inside : outside, lens)
    renderer.setRenderTarget(target)
  }
}
