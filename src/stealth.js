// Door geometry is shared by movement, sight, thrown coins and hearing.
const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
export function createDoors() {
  return [-1, 1].map((side) => ({
    x: 3.8 * side,
    z: (side < 0 ? 1.85 : -1.55) - 0.766,
    side,
    angle: side < 0 ? 0 : 1.53,
    target: side < 0 ? 0 : 1.53,
    speed: 0,
    quiet: false,
    forced: 0,
  }))
}
export function leaf(d, u = 1.53, angle = d.angle) {
  return [d.x - d.side * Math.sin(angle) * u, d.z + Math.cos(angle) * u]
}
export function gap(d, x, z, angle = d.angle) {
  const dx = x - d.x,
    dz = z - d.z
  const along = clamp(
    -dx * d.side * Math.sin(angle) + dz * Math.cos(angle),
    0,
    d.length ?? 1.53,
  )
  const [u, v] = leaf(d, along, angle)
  return Math.hypot(x - u, z - v)
}
export function cuts(d, x, z, u, v) {
  const [a, b] = leaf(d)
  const dx = u - x,
    dz = v - z,
    ex = a - d.x,
    ez = b - d.z
  const det = dx * ez - dz * ex
  if (Math.abs(det) < 1e-7) return false
  const f = ((d.x - x) * ez - (d.z - z) * ex) / det
  const g = ((d.x - x) * dz - (d.z - z) * dx) / det
  return f >= 0 && f <= 1 && g >= 0 && g <= 1
}
export function swing(d, dt, bodies) {
  // Damp angular speed and sweep in short arcs to avoid hitting a standing player.
  if (d.target === d.angle) return false
  const delta = d.target - d.angle
  const top = d.quiet ? 0.92 : 3.45
  d.speed += (clamp(delta * 11, -top, top) - d.speed) * (1 - Math.exp(-18 * dt))
  let step = d.speed * dt
  if (Math.abs(delta) < 0.006 || Math.abs(step) > Math.abs(delta)) step = delta
  const parts = Math.max(1, Math.ceil(Math.abs(step) / 0.04))
  for (let i = 0; i < parts; i++) {
    const a = d.angle + step / parts
    if (
      bodies.some(
        ([x, z]) => gap(d, x, z, a) < 0.245 && gap(d, x, z, a) < gap(d, x, z),
      )
    ) {
      d.speed = 0
      return false
    }
    d.angle = a
  }
  if (Math.abs(d.target - d.angle) < 0.0001) {
    d.angle = d.target
    d.speed = 0
    return true
  }
  return false
}
export function footRange(material, fast, low) {
  return (
    (fast ? 8.7 : low ? 1.25 : 4.2) *
    ({ rug: 0.46, tile: 1.2, wood: 1 }[material] || 1)
  )
}
export function inView(distance, facing, obstructed, low, torch) {
  return (
    !obstructed &&
    (distance < 1.05 ||
      ((facing > (low ? 0.5 : 0.24) || torch) &&
        distance < (torch ? 9 : low ? 3.6 : 6.5)))
  )
}
// Estimate acoustic transmission between rooms. Reuse the same attenuation
// for the visitor's perception and for what the player can hear.
export function transmission(doors, x, z, a, b) {
  let value = 1
  for (const d of doors) {
    if (x > d.x !== a > d.x) {
      const crossing = z + ((b - z) * (d.x - x)) / (a - x)
      if (crossing < d.z || crossing > d.z + 1.53) value *= 0.74
      value *= 0.47 + 0.53 * Math.sin(d.angle)
    } else if (cuts(d, x, z, a, b)) value *= 0.64
  }
  return value
}
export function stridePose(phase, stride, blend, run, height) {
  // Stance foot travels backwards at ground speed. The swing foot clears
  // the floor, then comes forward to meet the next heel strike.
  const u = (phase / (Math.PI * 2)) % 1
  const s = u < 0.5 ? u * 2 : (u - 0.5) * 2
  const forward =
    blend * stride * (u < 0.5 ? 0.5 - s : -0.5 + s * s * (3 - 2 * s))
  const lift =
    u < 0.5 ? 0 : Math.sin(s * Math.PI) ** 2 * (0.105 + 0.119 * run) * blend
  const down = height - 0.089 - lift
  const knee = 2 * Math.acos(clamp(Math.hypot(forward, down) / 0.843, 0, 1))
  const thigh = -Math.atan2(forward, down) - knee / 2
  return [thigh, knee, -thigh - knee + lift * 1.25]
}

// Vertical mouse travel controls a room door. The existing swept hinge
// still arbitrates contact with a player, a wall or a pursuer.
export function dragAngle(angle, dy) {
  return clamp(angle + dy * 0.009, 0, 1.53)
}
// Slide the viewpoint only through contiguous walkable space, even when
// the player turns into a corner while leaning.
export function leanOffset(x, z, yaw, amount, free) {
  let offset = 0
  const ux = Math.cos(yaw),
    uz = -Math.sin(yaw)
  for (let i = 1; i <= 5; i++) {
    const d = amount * i * 0.064
    if (!free(x + ux * d, z + uz * d)) break
    offset = d
  }
  return offset
}
