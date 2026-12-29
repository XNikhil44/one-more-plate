import * as T from 'three'
import { draw, timber, paper, tile, rug, view, blur } from './surfaces'
import { bakeMeshes } from './batch'
import { rise as h } from './storey'

// The upper deck has a real opening around the flight. Everything static is
// batched by material separately from the ground storey.
export function buildUpper(scene) {
  const fixed = new T.Group(),
    pi = Math.PI
  const plank = timber(true),
    oak = timber()
  const mat = (map, color = 0xffffff, k = 1, j = 1) => {
    const t = map.clone()
    t.repeat.set(k, j)
    t.needsUpdate = true
    return new T.MeshPhongMaterial({ map: t, color, shininess: 19 })
  }
  const wood = mat(oak, 0xc89779),
    floor = mat(plank, 0xe5c7aa, 3.5, 2)
  const wall = mat(paper, 0xe4c3a1, 3, 1.18),
    ceramic = mat(tile, 0x88abaf, 3, 1.5)
  const ivory = 0xe6dbbf,
    red = 0x713834,
    iron = 0x26232a,
    trim = 0x442921,
    bronze = 0xc59751
  const bulb = new T.MeshBasicMaterial({ color: 0xffd595 })
  function put(g, x, y, z, m, p = fixed) {
    const mesh = new T.Mesh(
      g,
      m.isMaterial ? m : new T.MeshLambertMaterial({ color: m }),
    )
    mesh.position.set(x, y, z)
    p.add(mesh)
    return mesh
  }
  const box = (x, y, z, w, b, d, m, p) =>
    put(new T.BoxGeometry(w, b, d), x, y, z, m, p)
  const cyl = (x, y, z, r, b, m, p, r2 = r) =>
    put(new T.CylinderGeometry(r, r2, b, 18), x, y, z, m, p)
  const oval = (x, y, z, w, b, d, m, p) =>
    put(new T.SphereGeometry(1, 18, 12).scale(w, b, d), x, y, z, m, p)
  function lamp(x, y, z) {
    cyl(x, y, z, 0.18, 0.32, bulb, fixed, 0.29)
    for (let side of [-1, 1])
      cyl(x, y + side * 0.161, z, side < 0 ? 0.292 : 0.182, 0.013, bronze)
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: blur,
        opacity: 0.37,
        transparent: true,
        depthWrite: false,
        color: 0xff9941,
        blending: T.AdditiveBlending,
      }),
    )
    glow.scale.setScalar(1.88)
    glow.position.set(x, y, z)
    scene.add(glow)
  }
  function slab(a, b, c, d, material) {
    box((a + b) / 2, h - 0.018, (c + d) / 2, b - a, 0.036, d - c, material)
  }
  slab(-11.52, -9.28, -3.6, 4.4, floor)
  slab(-9.28, -5.76, -0.72, 4.4, floor)
  slab(-9.28, -5.76, -3.6, -2.4, floor)
  slab(-5.76, -3.8, -3.6, 4.4, floor)
  slab(-3.8, 3.8, 0, 4.4, floor)
  slab(-3.8, 3.8, -3.6, 0, ceramic)
  box(-3.85, h + 3.16, 0.4, 15.45, 0.16, 8.2, 0xa99b81)
  for (let x = -11.25; x < 3.8; x += 1.55)
    box(x, h + 3.04, 0.4, 0.135, 0.164, 7.98, wood)
  for (let z of [-3.6, 4.4]) {
    box(-7.66, h + 1.56, z, 7.72, 3.18, 0.14, wall)
    box(0, h + 1.56, z, 7.6, 3.18, 0.14, z < 0 ? ceramic : wall)
    for (let b of [0.11, 2.96]) box(-3.86, h + b, z, 15.35, 0.14, 0.28, trim)
  }
  for (const x of [-11.52, 3.8]) box(x, h + 1.55, 0.4, 0.14, 3.15, 8, wall)
  box(0, h + 1.55, 0, 7.6, 3.16, 0.16, wall)
  box(0, h + 1.48, -0.108, 7.6, 2.96, 0.08, ceramic)
  for (let [a, b] of [
    [-3.6, -2.38],
    [-0.72, 1.02],
    [2.68, 4.4],
  ])
    box(-3.8, h + 1.56, (a + b) / 2, 0.18, 3.12, b - a, wall)
  // Closed stringers, rounded rails and wall lights.
  for (const z of [-2.45, -0.65]) {
    box(-6.55, 1.58, z, 5.5, 3.16, 0.1, wall)
    box(-6.73, 1.68, z, 6.1, 0.18, 0.145, trim).rotation.z = -0.58
    box(-6.73, 2.57, z, 6.1, 0.097, 0.12, wood).rotation.z = -0.58
    for (let i = 0; i < 18; i++)
      box(-4.32 - i * 0.2833, 0.52 + (i * h) / 18, z, 0.049, 0.94, 0.05, trim)
    if (z < -2) box(-7.53, h + 0.51, z, 3.64, 1.04, 0.15, wood)
    else {
      for (let i = 0; i < 15; i++)
        box(-5.8 - i * 0.245, h + 0.5, z, 0.058, 1.02, 0.058, wood)
      box(-7.52, h + 1, z, 3.64, 0.093, 0.129, wood)
    }
  }
  for (let i = 0; i < 18; i++) {
    let x = -4.18 - ((i + 0.5) * 5.1) / 18,
      y = ((i + 1) * h) / 18
    box(x, y - 0.109, -1.55, 0.286, 0.214, 1.79, wood)
    box(x + 0.139, y - 0.016, -1.55, 0.061, 0.041, 1.78, bronze)
    box(x, y + 0.005, -1.55, 0.29, 0.011, 0.95, red)
  }
  box(-4, -0.03, -1.55, 0.49, 0.06, 1.8, wood)
  box(-5.76, h + 0.5, -1.55, 0.095, 1.03, 1.84, wood)
  lamp(-6.7, 4.65, -1.55)
  cyl(-6.7, 5.62, -1.55, 0.02, 1.88, iron)
  // Keep the open stairwell, landing shell and its lamp visible from below.
  bakeMeshes(fixed, scene)
  const furnished = new T.Group()
  scene.add(furnished)
  const start = scene.children.length
  function sash(x, z, w) {
    box(x, h + 1.88, z, w, 1.72, 0.07, trim)
    box(
      x,
      h + 1.88,
      z + 0.06,
      w - 0.125,
      1.56,
      0.07,
      new T.MeshBasicMaterial({ map: view(true), color: 0x90accf }),
    )
    for (let i = -1; i <= 1; i++)
      box(x + i * w * 0.26, h + 1.88, z + 0.12, 0.047, 1.64, 0.06, wood)
    box(x, h + 1.81, z + 0.12, w, 0.061, 0.05, wood)
    box(x, h + 1, z + 0.11, w + 0.23, 0.066, 0.32, wood)
    for (let s of [-1, 1])
      for (let j = 0; j < 5; j++)
        cyl(
          x + s * (w / 2 - 0.17 + j * 0.091),
          h + 1.59,
          z + 0.227,
          0.082,
          2.49,
          j % 2 ? 0x722b2a : 0x843c32,
        )
  }
  sash(-10.45, -3.46, 1.55)
  sash(1.95, -3.46, 2.21)
  function picture(x, y, z, w, d) {
    box(x, y, z, w + 0.13, d + 0.14, 0.08, trim)
    box(x, y, z - 0.06, w, d, 0.05, mat(view()))
  }
  picture(-7.9, h + 1.97, 4.24, 1.62, 0.91)
  picture(-0.78, h + 2.16, 4.24, 1.44, 0.91)
  // The landing. Ledger desk, fountain pen, shelves of account books.
  box(-7.94, h + 0.81, 3.96, 2.49, 0.12, 0.86, wood)
  for (let x of [-9.01, -6.87])
    for (let z of [3.65, 4.19]) box(x, h + 0.398, z, 0.089, 0.82, 0.09, trim)
  box(-7.95, h + 0.894, 3.76, 0.67, 0.08, 0.43, 0x61241d)
  for (let s of [-1, 1])
    box(
      -7.95 + 0.16 * s,
      h + 0.948,
      3.76,
      0.313,
      0.035,
      0.389,
      ivory,
    ).rotation.z = -s * 0.08
  for (let i = 0; i < 10; i++)
    box(-7.79, h + 0.971, 3.635 + i * 0.026, 0.248, 0.004, 0.003, iron)
  // The monitor shares the desk with the two halves of the register.
  box(-7.5, h + 0.9, 3.75, 0.022, 0.03, 0.28, bronze).rotation.y = 0.51
  const crt = -8.66
  box(crt, h + 0.925, 3.91, 0.76, 0.11, 0.54, trim)
  box(crt, h + 1.29, 3.88, 0.89, 0.68, 0.637, iron)
  box(crt, h + 1.314, 3.55, 0.81, 0.54, 0.078, 0x0b1116)
  const phosphor = draw((c) => {
    c.fillStyle = '#133837'
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#bdeeca'
    c.font = 'bold 45px monospace'
    c.fillText('KAIRI  /  06', 32, 93)
    c.font = 'bold 108px monospace'
    c.fillText('CCTV', 115, 292)
    c.font = 'bold 40px monospace'
    c.fillText('01    02    03', 60, 430)
    c.fillStyle = 'rgba(0,0,0,.26)'
    for (let j = 0; j < 512; j += 5) c.fillRect(0, j, 512, 2)
  })
  const screen = new T.MeshBasicMaterial({ map: phosphor })
  box(crt, h + 1.314, 3.507, 0.752, 0.482, 0.018, screen)
  for (let i = 0; i < 6; i++)
    box(crt - 0.3 + i * 0.068, h + 1.004, 3.546, 0.046, 0.026, 0.047, bronze)
  box(
    crt + 0.32,
    h + 1.004,
    3.545,
    0.055,
    0.025,
    0.042,
    new T.MeshBasicMaterial({ color: 0xff3814 }),
  )
  for (let i = 0; i < 7; i++)
    box(crt - 0.24 + 0.075 * i, h + 1.631, 3.9, 0.04, 0.006, 0.27, 0x101010)

  cyl(-7.1, h + 1.11, 3.89, 0.034, 0.52, bronze)
  lamp(-7.1, h + 1.41, 3.89)
  box(-11.22, h + 1.17, 1.85, 0.46, 2.39, 3, trim)
  for (let j = 0; j < 6; j++) {
    box(-11.12, h + 0.18 + j * 0.38, 1.85, 0.58, 0.053, 3.11, wood)
    for (let i = 0; i < 26; i++)
      box(
        -10.91,
        h + 0.336 + j * 0.38,
        0.484 + i * 0.106,
        0.18,
        0.249 + 0.068 * Math.sin(i * j * 3),
        0.096,
        [red, iron, 0x42483d, 0x763b26, 0x8c7649][(i + j) % 5],
      )
  }
  box(-5.84, h + 0.34, 3.27, 1.1, 0.71, 0.72, 0x674531)
  for (let i of [-0.37, 0.37])
    box(-5.84 + i, h + 0.7, 3.27, 0.068, 0.038, 0.726, bronze)
  box(-7.43, h + 0.012, 1.43, 4.93, 0.021, 1.98, mat(rug))
  // Ma's room.
  box(-0.78, h + 0.344, 3.23, 2.5, 0.55, 2.03, wood)
  box(-0.78, h + 0.68, 3.23, 2.46, 0.23, 2.01, ivory)
  box(-0.78, h + 0.82, 2.92, 2.5, 0.17, 1.52, mat(rug, 0xd4886a))
  box(-0.78, h + 0.84, 4.2, 2.61, 1.51, 0.135, wood)
  for (let x of [-1.35, -0.21])
    oval(x, h + 0.92, 3.87, 0.49, 0.15, 0.316, ivory)
  box(1.57, h + 0.38, 3.92, 1.08, 0.74, 0.68, wood)
  const drawer = new T.Group()
  drawer.position.set(1.57, h + 0.56, 3.59)
  scene.add(drawer)
  box(0, 0, 0, 0.984, 0.253, 0.063, wood, drawer)
  oval(0, 0, -0.074, 0.043, 0.046, 0.044, bronze, drawer)
  box(0, -0.089, 0.22, 0.96, 0.061, 0.41, wood, drawer)
  box(0, -0.048, 0.18, 0.38, 0.02, 0.19, ivory, drawer)
  cyl(1.64, h + 0.91, 3.94, 0.052, 0.46, bronze)
  lamp(1.64, h + 1.23, 3.94)
  box(3.32, h + 1.28, 1.4, 0.82, 2.56, 2.27, wood)
  for (let s of [-1, 1]) {
    box(2.89, h + 1.29, 1.4 + s * 0.56, 0.08, 2.33, 0.98, trim)
    box(2.84, h + 1.29, 1.4 + s * 0.56, 0.06, 2.18, 0.87, wood)
    oval(2.78, h + 1.23, 1.4 + s * 0.16, 0.045, 0.08, 0.041, bronze)
  }
  box(-0.47, h + 0.013, 1.15, 3.21, 0.023, 1.62, mat(rug))
  // Tiled washroom. A claw-foot tub, cistern, towel rail and running basin.
  const china = new T.MeshPhongMaterial({ color: 0xe1e3d8, shininess: 78 })
  box(2.06, h + 0.42, -2.78, 2.37, 0.75, 1.27, china)
  oval(2.06, h + 0.79, -2.78, 1.074, 0.047, 0.536, 0x375059)
  for (let s of [-1, 1]) {
    cyl(2.06 + s * 0.99, h + 0.175, -2.27, 0.102, 0.35, bronze)
    box(2.06, h + 0.8, -2.78 + s * 0.594, 2.36, 0.094, 0.09, china)
  }
  box(3.36, h + 0.93, -1.01, 0.434, 0.643, 0.62, china)
  oval(2.97, h + 0.46, -1, 0.47, 0.21, 0.32, china)
  oval(2.95, h + 0.653, -1, 0.39, 0.052, 0.294, 0xd4c9ae)
  box(-1.86, h + 0.51, -3.18, 1.27, 1, 0.607, wood)
  oval(-1.86, h + 1, -3.118, 0.683, 0.136, 0.389, china)
  oval(-1.86, h + 1.117, -3.086, 0.51, 0.033, 0.25, 0x566d74)
  cyl(-1.85, h + 1.234, -3.34, 0.047, 0.39, bronze)
  box(-1.85, h + 1.412, -3.216, 0.073, 0.068, 0.322, bronze)
  const water = cyl(
    -1.85,
    h + 1.263,
    -3.071,
    0.014,
    0.27,
    new T.MeshBasicMaterial({
      color: 0xb8e0fc,
      transparent: true,
      opacity: 0.62,
    }),
    scene,
  )
  box(-1.84, h + 2, -3.444, 1.412, 1.119, 0.08, trim)
  const fogged = mat(
    draw((c) => {
      const g = c.createLinearGradient(0, 0, 480, 512)
      g.addColorStop(0, '#4f7278')
      g.addColorStop(0.55, '#c2ccc2')
      g.addColorStop(1, '#576e7b')
      c.fillStyle = g
      c.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 620; i++) {
        c.fillStyle = '#d8eff538'
        c.fillRect(
          256 + 247 * Math.cos(i * 19),
          512 * ((i * 0.741) % 1),
          2,
          i % 13,
        )
      }
    }),
  )
  box(-1.84, h + 2, -3.384, 1.285, 0.998, 0.04, fogged)
  const words = put(
    new T.PlaneGeometry(1.21, 0.78),
    -1.84,
    h + 2,
    -3.349,
    new T.MeshBasicMaterial({
      transparent: true,
      map: draw((c, w) => {
        c.fillStyle = '#17232c'
        c.font = 'italic bold 86px Georgia'
        c.textAlign = 'center'
        c.fillText('MY SIDE', w / 2, 211)
        c.fillText('OF THE BED', w / 2, 325, 463)
      }),
    }),
    scene,
  )
  box(-0.37, h + 1.66, -3.29, 0.92, 0.038, 0.037, bronze)
  box(-0.38, h + 1.226, -3.259, 0.55, 0.9, 0.068, 0x753131)
  for (let i = 0; i < 3; i++)
    cyl(
      -2.39 + i * 0.119,
      h + 1.212,
      -3.261,
      0.038,
      0.203,
      i === 1 ? ivory : 0x456456,
    )
  const barrier = new T.Group()
  scene.add(barrier)
  for (let j = 0; j < 9; j++)
    box(-3.85, 0.65, -2.32 + j * 0.19, 0.05, 1.3, 0.049, wood, barrier)
  for (let y of [0.14, 1.31])
    box(-3.85, y, -1.55, 0.09, 0.109, 1.69, trim, barrier)
  bakeMeshes(barrier)
  const leaves = [1.85, -1.55].map((z) => {
    for (let s of [-1, 1])
      box(-3.8, h + 1.21, z + 0.82 * s, 0.246, 2.42, 0.11, wood)
    box(-3.8, h + 2.75, z, 0.211, 0.708, 1.68, wood)
    const pivot = new T.Group()
    pivot.position.set(-3.8, h, z - 0.766)
    scene.add(pivot)
    box(0, 1.19, 0.766, 0.074, 2.38, 1.53, wood, pivot)
    for (let s of [-1, 1]) {
      for (let y of [0.61, 1.75])
        box(0.05 * s, y, 0.766, 0.018, 0.95, 1.31, trim, pivot)
      oval(s * 0.126, 1.14, 1.39, 0.08, 0.068, 0.068, bronze, pivot)
    }
    bakeMeshes(pivot)
    return pivot
  })
  bakeMeshes(fixed, scene)
  for (const o of scene.children.slice(start))
    if (o !== barrier) furnished.add(o)
  // One warm pool, one cold pool. Static geometry can share both lights.
  for (const [x, y, z, c, p, r] of [
    [-7.74, 5.95, 0.1, 0xffb570, 11, 6.3],
    [1.04, 5.12, 3.58, 0xffa353, 6.8, 5.5],
    [-1.31, 6.03, -2.35, 0x9edaf0, 7.4, 5.76],
  ]) {
    const light = new T.PointLight(c, p, r, 1.7)
    light.position.set(x, y, z)
    scene.add(light)
  }
  return (dt, state) => {
    furnished.visible = !!state.onFlight || !!state.above
    barrier.visible = !!state.blockStairs
    if (!furnished.visible) return
    screen.color.setScalar(state.signal ? 1.28 : 0.16)
    water.visible = !!state.drip
    words.visible = !!state.wiped
    drawer.position.z = T.MathUtils.damp(
      drawer.position.z,
      state.drawer ? 3.274 : 3.59,
      7,
      dt,
    )
    leaves.forEach((m, i) => (m.rotation.y = state.upDoors?.[i].angle || 0))
  }
}
