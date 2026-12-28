// Both sets share one hinge and a continuous walkable strip. A change of
// origin only translates the eye. It never changes heading or momentum.
export const origin = { x: 1.66, y: -0.32, z: 4.61 }
export const frontZ = 4.34
export const frontLeaf = () => ({
  x: frontZ,
  z: -2.295,
  side: 1,
  length: 1.27,
  angle: 0,
  target: 0,
  speed: 0,
  quiet: false,
  forced: 0,
})
export function frontPath(x, z, angle) {
  return (
    z >= 3.98 && z <= 5.47 && Math.abs(x - origin.x) < 0.435 && angle > 0.035
  )
}
export function crossing(outside, x, z) {
  const s = outside ? 1 : -1
  return { x: x + s * origin.x, z: z + s * origin.z }
}

// Draw the other side directly into the same depth buffer. No portal
// texture, near-plane pop, or full-scene light leakage at the threshold.
export function drawThrough(renderer, cam, other, fromYard) {
  const bg = other.background,
    clear = renderer.autoClear
  const s = fromYard ? 1 : -1
  renderer.autoClear = false
  other.background = null
  const { x, y, z } = cam.position
  cam.position.set(x + origin.x * s, y + origin.y * s, z + origin.z * s)
  try {
    renderer.render(other, cam)
  } finally {
    cam.position.set(x, y, z)
    cam.updateMatrixWorld()
    other.background = bg
    renderer.autoClear = clear
  }
}
