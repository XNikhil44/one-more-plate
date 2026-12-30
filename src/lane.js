import { glide, smooth } from './watch.js'
// 0 counter, 1 shutter, 2 steps, 3 witness, 4 check drawing, 5 exit.
export function newWalk() {
  return {
    x: 0.1,
    z: 12.75,
    yaw: 0.077,
    pitch: 0.087,
    height: 0,
    stage: 0,
    bob: 0,
    drink: 0,
    lift: 0,
    steps: 0,
    vx: 0,
    vz: 0,
    passage: 0,
    taps: [],
    sipped: false,
    echo: false,
    read: false,
    answer: '',
  }
}
export function openLane(x, z, walk) {
  if (z > 13.9 || z < -17.74 || Math.abs(x) > 3.26) return false
  if (Math.hypot(Math.abs(x) - 3.17, z - (x > 0 ? 1 : 9)) < 0.26) return false
  if (
    Math.abs(x) > 2.89 &&
    (Math.abs(z - (x > 0 ? 8.1 : 3.9)) < 0.68 ||
      Math.abs(z - (x > 0 ? 14.1 : 9.9)) < 0.68)
  )
    return false
  if (z > -2.72) return true
  if (x < 0.49) return x > -3.16 && z > -4.98
  return (
    x > 1.44 &&
    (z > -3.39 || (walk.lift > 0.78 && (walk.stage >= 5 || z > -12.85)))
  )
}
export function laneHeight(z) {
  return Math.min(0, Math.max(-1.62, (z + 6) * 0.3375))
}
export function nearLane(p) {
  const faces = (x, z, r) => {
    const dx = x - p.x,
      dz = z - p.z,
      d = Math.hypot(dx, dz)
    return d < r && -Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz > 0.35 * d
  }
  if (p.x < 0.5 && p.z < -2.24 && faces(-1.5, -6.22, 3.96)) return 'counter'
  if (p.x > 1.15 && faces(2.48, -3.85, 3.6) && p.stage < 2) return 'shutter'
  if (p.stage === 3 && faces(2.97, -13.82, 3.6)) return 'man'
  if (p.stage === 5 && faces(2.48, -18.31, 2.9)) return 'home'
  return ''
}
export function tapCan(taps, now) {
  // Two together, one after the pause. A mistimed tap starts the next pair.
  if (!taps.length) return [now]
  let gap = now - taps.at(-1)
  if (gap < 0.11) return taps
  if (gap < 0.74) return [taps.at(-1), now]
  return taps.length === 2 && gap <= 3.5 ? [...taps, now] : [now]
}

// Integrate the damped velocity over the whole frame, then sweep the path
// in short increments. A hitch must not let a player slip through a jamb.
export function moveLane(p, right, forward, fast, dt) {
  const scale = (fast ? 4.6 : 2.8) / Math.max(1, Math.hypot(right, forward))
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw),
    rate = right || forward ? 17 : 22
  const [vx, dx] = glide(p.vx, (c * right - s * forward) * scale, rate, dt)
  const [vz, dz] = glide(p.vz, (-s * right - c * forward) * scale, rate, dt)
  p.vx = vx
  p.vz = vz
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.055)
  const x = p.x,
    z = p.z
  for (let i = 0; i < n; i++) {
    if (openLane(p.x + dx / n, p.z, p)) p.x += dx / n
    else p.vx = 0
    if (openLane(p.x, p.z + dz / n, p)) p.z += dz / n
    else p.vz = 0
  }
  return Math.hypot(p.x - x, p.z - z)
}
export function windowPulse(t) {
  const phase = t % 3.6
  return (
    phase < 0.28 ||
    (phase >= 0.48 && phase < 0.76) ||
    (phase >= 1.58 && phase < 1.94)
  )
}
// A single interaction unlatches, swings and crosses the green door.
// The two cameras line up precisely as the doorway passes behind the viewer.
export function enterFourteen(p, dt) {
  const a = p.entry
  p.passage = Math.min(1, p.passage + dt / 1.28)
  const pan = smooth(p.passage / 0.84),
    travel = smooth(p.passage)
  p.x = a.x + (2.48 - a.x) * travel
  p.z = a.z + (-18.44 - a.z) * travel
  p.yaw = a.yaw + Math.atan2(Math.sin(-a.yaw), Math.cos(-a.yaw)) * pan
  p.pitch = a.pitch + (0.064 - a.pitch) * pan
  p.bob = 0
  return p.passage >= 1
}
