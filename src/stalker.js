import * as T from 'three'
import { bakeMeshes } from './batch.js'
import { smooth } from './watch.js'

const clamp = T.MathUtils.clamp
const damp = T.MathUtils.damp
const pi = Math.PI

// Only move to a different hiding place during the silent part of a pass.
// Wind-up, getting spotted and backing away all use the simulation clock.
export function lookout() {
  return {
    side: 1,
    travel: 0,
    wait: 0.54,
    hold: 0,
    gaze: 0,
    fleeing: false,
    pass: 0,
  }
}

export function advancePeek(p, dt, allowed, looking, startled, windowSide = 0) {
  const glass = windowSide !== 0
  if (!p.travel) {
    p.wait = Math.max(0, p.wait - dt)
    if (!allowed || startled) return
    if (p.wait > 0) return
    p.side = windowSide || (p.pass % 2 ? -1 : 1)
    p.pass++
    p.hold = p.gaze = 0
    p.fleeing = false
  }
  if (!allowed || startled) p.fleeing = true
  if (p.travel > 0.72) {
    p.gaze = Math.max(0, p.gaze + dt * (looking ? 1 : -1.6))
    p.hold += dt
    if (p.gaze > (glass ? 1.04 : 0.94) || p.hold > (glass ? 3.95 : 3.15))
      p.fleeing = true
  }
  if (p.fleeing) {
    p.travel = Math.max(
      0,
      p.travel - dt / (startled ? 0.38 : p.gaze > 0.5 ? 0.63 : 0.98),
    )
    if (!p.travel) p.wait = glass ? 5.8 : 1.72 + 0.7 * Math.sin(p.pass * 2.4)
  } else {
    p.travel = Math.min(
      1,
      p.travel + dt / (glass ? 1.83 : 1.53 + 0.14 * Math.cos(p.pass)),
    )
  }
}

// Test both axes in world space so looking at the ground doesn't count.
export function eyeContact(state, x, y, z) {
  const dx = x - state.viewerX,
    dz = z - state.viewerZ,
    dy = y - state.viewerY
  const yaw = state.viewYaw,
    pitch = state.viewPitch
  return (
    dy * Math.sin(pitch) -
      (dx * Math.sin(yaw) + dz * Math.cos(yaw)) * Math.cos(pitch) >
    Math.hypot(dx, dy, dz) * 0.992
  )
}

let pattern
function makeLookout() {
  const head = new T.Group(),
    coat = new T.Group(),
    hand = new T.Group()
  const sphere = new T.SphereGeometry(1, 12, 9),
    bead = new T.SphereGeometry(1, 7, 5)
  function part(parent, geo, tint, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ color: tint }))
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  function oval(parent, color, x, y, z, w, h, d) {
    const mesh = part(parent, w < 0.045 ? bead : sphere, color, x, y, z)
    mesh.scale.set(w, h, d)
    return mesh
  }
  function cord(parent, color, width, ...points) {
    const path = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)))
    return part(
      parent,
      new T.TubeGeometry(path, points.length * 2, width, 5, false),
      color,
    )
  }
  // The hood opening overlaps the cheeks. Fold the plaster in at the temples,
  // along the jaw and inside the sockets instead of drawing eyes on a plane.
  oval(head, 0x161f2c, 0, 0.013, -0.023, 0.167, 0.228, 0.176)
  oval(head, 0x060911, 0, -0.006, 0.053, 0.143, 0.194, 0.132)
  const shell = new T.SphereGeometry(1, 36, 26)
  const verts = shell.attributes.position
  for (let i = 0; i < verts.count; i++) {
    const u = verts.getX(i),
      v = verts.getY(i),
      w = verts.getZ(i)
    const eye = Math.exp(
      -((Math.abs(u) - 0.44) ** 2 * 19 + (v - 0.14) ** 2 * 54),
    )
    const nose = Math.exp(-(u * u * 69 + (v + 0.045) ** 2 * 16))
    verts.setXYZ(
      i,
      u * (0.119 + 0.023 * Math.min(0, v)),
      v * 0.161,
      w * (0.075 - 0.019 * eye + 0.026 * nose) + 0.136,
    )
  }
  shell.computeVertexNormals()
  part(head, shell, 0xb8ac96)
  for (const s of [-1, 1]) {
    oval(
      head,
      0x423634,
      s * 0.049,
      0.022,
      0.181,
      0.035,
      0.024,
      0.013,
    ).rotation.z = s * 0.15
    oval(
      head,
      0x09090c,
      s * 0.049,
      0.021,
      0.188,
      0.029,
      0.017,
      0.01,
    ).rotation.z = s * 0.15
    oval(head, 0xb5c0bd, s * 0.045, 0.021, 0.199, 0.0033, 0.0037, 0.002)
    oval(head, 0x422f29, s * 0.011, -0.026, 0.222, 0.006, 0.003, 0.005)
    cord(
      head,
      0x202937,
      0.013,
      [0, 0.183, 0.096],
      [s * 0.114, 0.122, 0.096],
      [s * 0.137, -0.01, 0.11],
      [s * 0.115, -0.167, 0.095],
      [s * 0.072, -0.236, 0.108],
    )
    oval(
      coat,
      0x131924,
      s * 0.204,
      0.28,
      -0.02,
      0.101,
      0.28,
      0.127,
    ).rotation.z = s * 0.16
    cord(
      coat,
      0x24303a,
      0.009,
      [s * 0.125, 0.57, 0.028],
      [s * 0.201, 0.448, 0.095],
      [s * 0.259, 0.345, 0.079],
    )
  }
  cord(
    head,
    0x462d25,
    0.004,
    [-0.048, -0.074, 0.19],
    [0, -0.081, 0.202],
    [0.051, -0.069, 0.189],
  )
  for (let j = -2; j <= 2; j++) {
    const a = j * 0.018
    cord(
      head,
      0x4a302a,
      0.002,
      [a - 0.003, -0.069, 0.206 - j * j * 0.002],
      [a, -0.079, 0.205 - j * j * 0.002],
      [a + 0.002, -0.09, 0.199 - j * j * 0.002],
    )
  }
  cord(
    head,
    0x6a5349,
    0.0018,
    [0.044, 0.147, 0.156],
    [0.031, 0.115, 0.188],
    [0.048, 0.096, 0.19],
    [0.04, 0.052, 0.197],
  )
  oval(coat, 0x111620, 0, -0.395, -0.01, 0.255, 0.88, 0.164)
  oval(coat, 0x1b222d, 0, 0.395, 0, 0.275, 0.164, 0.15)
  oval(coat, 0x101620, 0, 0.513, 0.026, 0.166, 0.173, 0.145)
  cord(
    coat,
    0x252d38,
    0.016,
    [-0.147, 0.532, 0.083],
    [-0.09, 0.445, 0.146],
    [0.121, 0.295, 0.125],
  )
  const arm = new T.Group()
  oval(arm, 0x161d29, 0, -0.5, 0, 0.082, 0.62, 0.081)
  oval(hand, 0x202631, 0, -0.123, -0.071, 0.067, 0.148, 0.069).rotation.x = 0.62
  oval(hand, 0x907868, 0, -0.007, 0, 0.05, 0.073, 0.031)
  for (let i = 0; i < 4; i++) {
    const x = i * 0.024 - 0.036,
      y = [0.124, 0.145, 0.139, 0.111][i]
    cord(
      hand,
      0xab9381,
      0.01,
      [x, 0.024, 0],
      [x * 1.18, 0.073, 0.009],
      [x * 1.52, y - 0.023, 0.025],
      [x * 1.56, y, 0.023],
    )
    oval(hand, 0x5f4940, x * 1.56, y - 0.004, 0.032, 0.006, 0.009, 0.002)
  }
  cord(
    hand,
    0x937664,
    0.014,
    [-0.03, -0.03, 0],
    [-0.061, -0.003, 0.008],
    [-0.084, 0.041, 0.026],
  )
  // Bake cool skylight and warm grazing light once, even on Low. Each
  // articulated part costs one draw and doesn't dirty either shadow map.
  for (const group of [head, coat, hand, arm]) {
    bakeMeshes(group)
    const { color, normal, position } = group.children[0].geometry.attributes
    for (let i = 0; i < color.count; i++) {
      let key = clamp(
        0.4 +
          normal.getY(i) * 0.39 +
          normal.getX(i) * 0.23 +
          normal.getZ(i) * 0.14,
        0.12,
        1,
      )
      if (group === head) {
        const x = position.getX(i),
          y = position.getY(i),
          z = position.getZ(i)
        // Darken the recessed rim and stain the plaster below the eyes.
        if (z > 0.124 && color.getX(i) > 0.24) {
          const run = Math.exp(
            -((Math.abs(x) - 0.052) ** 2) * 2600 - (y + 0.016) ** 2 * 180,
          )
          const rim = smooth((z - 0.127) / 0.078)
          key *=
            (0.5 + 0.5 * rim) *
            (1 - 0.58 * run) *
            (0.94 + 0.06 * Math.sin(127 * x + 45 * y) * Math.sin(197 * y))
        }
      }
      color.setXYZ(
        i,
        color.getX(i) * key,
        color.getY(i) * key,
        color.getZ(i) * (key + 0.095),
      )
    }
  }
  const rig = new T.Group()
  rig.add(coat, head, hand, arm)
  return rig
}

function actor(scene) {
  pattern ??= makeLookout()
  const root = pattern.clone()
  const [coat, head, hand, arm] = root.children
  const down = new T.Vector3(0, -1, 0)
  const elbow = new T.Vector3()
  const sleeve = new T.Vector3()
  scene.add(root)
  root.visible = false
  let turn = 0,
    nod = 0,
    shoulder = 0,
    duck = 0
  function pose(dt, t, state, travel, side, glass, first = false) {
    root.visible = travel > 0
    if (!root.visible) {
      turn = nod = shoulder = duck = 0
      return
    }
    const lean = smooth((travel - 0.16) / 0.84)
    const reach = smooth(travel / 0.79)
    const breath = Math.sin(t * 2.31) + 0.37 * Math.sin(t * 4.3)
    const dir = glass ? 1 : -1
    const edge = glass ? 1.54 : 1.2
    const z = glass ? -4.12 : 9.77
    duck = damp(
      duck,
      glass && !first ? smooth((1.49 - state.viewerY) / 0.39) : 0,
      3.2,
      dt,
    )
    const eyeY = glass ? 2.095 - 0.475 * duck : 1.69
    const y = eyeY - 0.73 + 0.008 * breath - 0.975 * (1 - reach)
    // Weight shifts first, then the neck reaches a little farther. Keep
    // the hips behind the masonry even when the face is in full view.
    const base = edge + 0.43 - (glass ? (first ? 0.9 : 0.612) : 0.075) * reach
    const cant = side * dir
    root.position.set(side * base, y, z)
    root.rotation.y = glass ? 0 : pi
    shoulder = damp(shoulder, lean, 10, dt)
    coat.rotation.z = cant * (0.485 * shoulder + 0.039 * reach)
    coat.position.y = 0.068 * shoulder
    head.position.set(
      -cant * ((glass ? 0.47 : 0.403) * lean + 0.015 * breath),
      0.718 + 0.019 * Math.sin(t * 1.7) * lean,
      0.072 + 0.14 * lean + 0.01 * breath,
    )
    const dx = state.viewerX - side * (base - (glass ? 0.47 : 0.403) * lean)
    const depth = Math.max(0.45, dir * (state.viewerZ - z))
    const scan = glass && state.sweep != null ? state.sweep * 0.038 : 0
    turn = damp(
      turn,
      clamp(Math.atan2(dir * dx, depth) + scan, -0.94, 0.94),
      7.6,
      dt,
    )
    nod = damp(
      nod,
      clamp(
        Math.atan2(eyeY - state.viewerY, Math.hypot(depth, dx)),
        -0.34,
        0.59,
      ),
      5,
      dt,
    )
    head.rotation.set(
      nod + 0.08 * (1 - lean),
      turn,
      cant * (0.36 - 0.15 * lean + 0.061 * Math.sin(t * 1.42)),
      'YXZ',
    )
    // Fingers brace against a fixed point while the shoulders advance.
    const hit = first && state.bang ? smooth((state.stare - 1.55) / 0.11) : 0
    hand.position.set(
      cant * ((glass ? (first ? 0.366 : 0.891) : 1.19) - base) * reach,
      0.183 + (glass ? 0.118 : 0.225) * reach + 0.061 * hit,
      (glass ? 0.621 + 0.049 * hit : 0.529) * reach,
    )
    hand.rotation.z = cant * (glass ? 0.26 : 1.31) * reach
    hand.scale.x = cant
    // Pin the upper sleeve to the moving shoulder and bent elbow, even
    // while the palm stays on the glass or wraps around the post.
    elbow
      .set(0, -0.2, -0.129)
      .applyQuaternion(hand.quaternion)
      .add(hand.position)
    arm.position
      .set(-cant * 0.203, 0.377, 0.012)
      .applyQuaternion(coat.quaternion)
      .add(coat.position)
    sleeve.subVectors(elbow, arm.position)
    arm.scale.y = sleeve.length()
    arm.quaternion.setFromUnitVectors(down, sleeve.normalize())
  }
  // Use the previous pose as the gaze target. The face moves down a pane
  // when following a crouched player, and can be on either side.
  const eye = new T.Vector3()
  pose.inSight = (state) => {
    if (!root.visible) return false
    head.getWorldPosition(eye)
    return eyeContact(state, eye.x, eye.y, eye.z)
  }
  return pose
}

export function gateLookout(scene) {
  const pose = actor(scene)
  let p = lookout(),
    t = 0
  const lens = { viewerX: -2.3, viewerY: 3.1, viewerZ: 4.65 }
  return (dt, state, cctv) => {
    if (cctv) {
      const age = state.signalTime || 0
      return pose(
        dt,
        age,
        lens,
        smooth((age - 0.16) / 1.38) * (1 - smooth((age - 2.33) / 0.79)),
        1,
        false,
      )
    }
    if (!state.watching) {
      if (t) {
        p = lookout()
        t = 0
      }
      return pose(dt, t, state, 0)
    }
    t += dt
    const looking = pose.inSight(state)
    const previous = p.travel
    advancePeek(
      p,
      dt,
      state.viewerZ < 7.4,
      looking,
      state.viewerZ > 7.5 || (looking && state.lit && p.travel > 0.8),
    )
    if ((!previous && p.travel) || (previous && !p.travel))
      state.onFoot?.(p.side * 1.8, 9.68, 'gravel', previous ? 0.78 : 1.14)
    pose(dt, t, state, p.travel, p.side, false)
  }
}

export function windowLookout(scene) {
  const pose = actor(scene)
  const p = lookout()
  let first = 0
  return (dt, t, state) => {
    // Completing the window interaction during the tap must not cut
    // the last part of the retreat short.
    first =
      state.tracks && !state.pastWindow
        ? state.peek || 0
        : Math.max(0, first - dt / 0.5)
    if (first > 0) return pose(dt, t, state, first, 1, true, true)
    const age = state.sweepAge || 0,
      phase = age % 12
    const side = Math.floor(age / 12) % 2 ? -1 : 1
    const looking = pose.inSight(state)
    advancePeek(
      p,
      dt,
      phase >= 5.65 && phase < 11.22 && !state.above,
      looking,
      looking && state.lit && p.travel > 0.84,
      side,
    )
    pose(dt, t, state, p.travel, p.side, true)
  }
}
