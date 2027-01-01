import { windowLookout } from './stalker'
import { rainField } from './rain'
import { finish } from './lighting'
import { buildUpper } from './upper'
import { visitor as makeVisitor } from './visitor'
import * as T from 'three'
import { bakeMeshes } from './batch'
import {
  random,
  draw,
  timber,
  paper,
  rug,
  tile,
  view,
  blur,
  clockFace,
} from './surfaces'
export function house(scene) {
  const fixed = new T.Group(),
    blocks = [],
    wood = timber(),
    plank = timber(true)
  const oak = mat(0xdcb996, wood),
    dark = mat(0x916e60, wood),
    brass = finish(0xd0a467, 0.38, null, 0.54),
    iron = mat(0x343031, null, 18),
    ivory = mat(0xf6e7c8, null, 35),
    walnut = mat(0x56372c, wood)
  const mats = new Map()
  function mat(color, map = null, shininess = 2) {
    return new T.MeshPhongMaterial({
      color,
      map,
      shininess,
      specular: 0x181512,
    })
  }
  function flat(color, map = null) {
    return new T.MeshBasicMaterial({ color, map })
  }
  function tiled(tex, x, z, color = 0xffffff) {
    let t = tex.clone()
    t.repeat.set(x, z)
    t.needsUpdate = true
    return tex === tile || tex === plank
      ? finish(color, tex === tile ? 0.37 : 0.65, t)
      : mat(color, t)
  }
  function put(obj, x, y, z, parent = scene) {
    parent.add(obj)
    obj.position.set(x, y, z)
    return obj
  }
  function mesh(g, m, x, y, z, p = fixed) {
    if (!m.isMaterial) {
      if (!mats.has(m)) mats.set(m, mat(m))
      m = mats.get(m)
    }
    return put(new T.Mesh(g, m), x, y, z, p)
  }
  const cube = new T.BoxGeometry(),
    sphere = new T.SphereGeometry(1, 9, 6),
    bead = new T.SphereGeometry(1, 6, 4),
    leafShape = new T.SphereGeometry(1, 6, 5)
  function box(x, y, z, w, h, d, m, p) {
    let b = mesh(cube, m, x, y, z, p)
    b.scale.set(w, h, d)
    return b
  }
  function oval(x, y, z, w, h, d, m, p) {
    let b = mesh(Math.max(w, h, d) < 0.054 ? bead : sphere, m, x, y, z, p)
    b.scale.set(w, h, d)
    return b
  }
  function cyl(x, y, z, r, h, m, r2 = r, p) {
    return mesh(
      new T.CylinderGeometry(
        r,
        r2,
        h,
        Math.max(r, r2) < 0.024 ? 5 : r < 0.09 ? 8 : 16,
      ),
      m,
      x,
      y,
      z,
      p,
    )
  }
  function face(x, y, z, w, h, m, ry = 0, p) {
    let o = mesh(new T.PlaneGeometry(w, h), m, x, y, z, p)
    o.rotation.y = ry
    return o
  }
  function floor(x, y, z, w, d, m, p) {
    let b = face(x, y, z, w, d, m, 0, p)
    b.rotation.x = -Math.PI / 2
    return b
  }
  const contactShade = new T.MeshBasicMaterial({
    map: blur,
    transparent: true,
    depthWrite: false,
    color: 0x0,
    opacity: 0.91,
  })
  function ao(x, z, w, d, y = 0.008) {
    floor(x, y, z, w, d, contactShade)
  }
  function block(x, z, w, d) {
    blocks.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2])
    ao(x, z, w + 1.1, d + 1.1, 0.024)
  }
  function light(x, y, z, col, i, r) {
    return put(new T.PointLight(col, i, r, 1.65), x, y, z)
  }
  function glow(x, y, z, size, color, opacity = 0.34) {
    let g = put(
      new T.Sprite(
        new T.SpriteMaterial({
          color,
          map: blur,
          transparent: true,
          opacity,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      ),
      x,
      y,
      z,
    )
    g.scale.setScalar(size)
    return g
  }
  function frame(x, y, z, w, h, texture, ry = 0) {
    let g = put(new T.Group(), x, y, z, fixed)
    g.rotation.y = ry
    box(0, 0, 0, w + 0.14, h + 0.14, 0.06, walnut, g)
    box(0, 0, 0.033, w + 0.07, h + 0.07, 0.02, brass, g)
    box(0, 0, 0.044, w + 0.045, h + 0.045, 0.02, dark, g)
    face(0, 0, 0.056, w, h, mat(0xffffff, texture), 0, g)
  }
  let pi = Math.PI
  function wall(x, z, size, angle = 0) {
    let g = put(new T.Group(), x, 0, z, fixed)
    g.rotation.y = angle
    box(0, 1.62, 0, size, 3.24, 0.14, tiled(paper, size / 1.9, 1.45), g)
    // The outer shell has no accessible reverse face in this scene.
    const sides =
      angle === 0
        ? z < 0.4
          ? [1]
          : [-1]
        : Math.abs(x) > 8
          ? [-Math.sign(x)]
          : [-1, 1]
    for (let s of sides) {
      box(0, 0.48, s * 0.082, size, 0.96, 0.038, dark, g)
      for (let i = 0; i < size; i += 0.56)
        box(i - size / 2, 0.48, s * 0.11, 0.045, 0.88, 0.042, oak, g)
      for (let y of [0.09, 0.94, 3.13])
        box(0, y, s * 0.115, size, y === 0.94 ? 0.07 : 0.15, 0.09, oak, g)
      box(0, 1, s * 0.106, size, 0.02, 0.07, brass, g)
    }
  }
  function side(x, a, b) {
    wall(x, (a + b) / 2, b - a, pi / 2)
  }
  for (let [x, z, w, d] of [
    [0, 0.4, 7.6, 8],
    [6, -1.575, 4.4, 4.05],
    [-6, 2, 4.4, 4.8],
  ]) {
    floor(x, 0, z, w, d, tiled(x > 0 ? tile : plank, w / 2.3, d / 2.3))
    box(x, 3.26, z, w, 0.08, d, 0xa49a84)
    if (x !== 0) wall(x, z - d / 2, w)
    else {
      // A real opening lets the sill, muntins, rain and visitor occlude
      // one another correctly, including when the player leans.
      for (const side of [-1, 1]) {
        wall(side * 2.67, -3.6, 2.26)
        box(side * 1.54, 1.9, -3.51, 0.086, 1.94, 0.326, walnut)
      }
      box(0, 0.48, -3.6, 3.08, 0.96, 0.14, dark)
      for (let i = -2; i <= 2; i++)
        box(i * 0.56, 0.48, -3.49, 0.045, 0.88, 0.042, oak)
      box(0, 0.09, -3.485, 3.08, 0.15, 0.09, oak)
      box(0, 3.055, -3.6, 3.08, 0.37, 0.14, walnut)
      box(0, 3.13, -3.485, 3.08, 0.15, 0.09, oak)
      for (const y of [0.945, 2.884]) box(0, y, -3.51, 3.08, 0.078, 0.32, oak)
    }
    if (x === 0) {
      wall(-1.39, 4.4, 4.82)
      wall(3.055, 4.4, 1.49)
      box(1.66, 2.81, 4.4, 1.31, 0.86, 0.16, oak)
    } else wall(x, z + d / 2, w)
    for (let i = -w / 2 + 0.35; i < w / 2; i += 1.95)
      box(x + i, 3.13, z, 0.17, 0.15, d, dark)
  }
  side(-8.2, -0.4, 4.4)
  side(8.2, -3.6, 0.45)
  for (let [x, z] of [
    [3.8, -1.55],
    [-3.8, 1.85],
  ]) {
    if (x < 0) {
      side(x, -3.6, -2.4)
      side(x, -0.7, 1)
      box(x, 2.85, -1.55, 0.22, 0.79, 1.8, walnut)
      for (let q of [-2.42, -0.68]) box(x, 1.23, q, 0.32, 2.46, 0.1, oak)
    } else side(x, -3.6, z - 0.85)
    side(x, z + 0.85, 4.4)
    for (let s of [-1, 1]) box(x, 1.26, z + 0.86 * s, 0.28, 2.52, 0.13, oak)
    box(x, 2.85, z, 0.2, 0.79, 1.8, walnut)
    box(x, 2.45, z, 0.3, 0.1, 1.94, oak)
    box(x, 0.011, z, 0.32, 0.02, 1.7, oak)
  }
  const leaves = [-1, 1].map((side) => {
    const pivot = put(
      new T.Group(),
      side * 3.8,
      0,
      (side < 0 ? 1.85 : -1.55) - 0.766,
    )
    box(0, 1.19, 0.766, 0.076, 2.38, 1.53, walnut, pivot)
    for (let f of [-1, 1]) {
      for (let h of [0.58, 1.73])
        for (let q of [0.41, 1.12]) {
          box(f * 0.043, h, q, 0.03, 1.026, 0.62, dark, pivot)
          box(f * 0.062, h, q, 0.023, 0.925, 0.526, oak, pivot)
        }
      box(f * 0.092, 1.12, 1.366, 0.063, 0.26, 0.087, brass, pivot)
      oval(f * 0.167, 1.16, 1.368, 0.073, 0.059, 0.066, brass, pivot)
      for (let h of [0.28, 1.22, 2.07])
        cyl(f * 0.058, h, 0.014, 0.024, 0.147, brass, 0.024, pivot)
    }
    bakeMeshes(pivot)
    return pivot
  })
  // window, rain washed valley, pleated curtains
  const valley = view(true, 7.72 / 4.35),
    hill = view()
  function windowFrame(x, z, w) {
    if (x) face(x, 1.9, z, w, 1.9, flat(0xb8d9ff, valley))
    else {
      // Continue the sky and ground beyond the crop for oblique views
      // from right against the sill. Avoid repeating the moon.
      const sky = valley.clone()
      sky.wrapS = sky.wrapT = T.ClampToEdgeWrapping
      sky.repeat.set(3, 3)
      sky.offset.set(-1, -1)
      sky.needsUpdate = true
      face(0, 1.83, -4.73, 7.72 * 3, 4.35 * 3, flat(0xb8d9ff, sky))
    }
    for (let i of [-0.5, -0.25, 0, 0.25, 0.5])
      box(
        x + i * w,
        1.9,
        z + 0.04,
        i % 0.5 === 0 ? 0.078 : 0.038,
        2,
        0.09,
        walnut,
      )
    for (let y of [0.94, 1.8, 2.35, 2.87])
      box(x, y, z + 0.04, w + 0.13, 0.065, 0.08, dark)
    box(x, 0.96, z + 0.12, w + 0.4, 0.075, 0.31, oak)
    box(x, 2.99, z + 0.18, w + 0.9, 0.04, 0.04, brass)
    for (let s of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        let a = x + s * (w / 2 - 0.31 + 0.069 * i)
        cyl(
          a,
          1.67,
          z + 0.22 + 0.047 * Math.cos(i * 2),
          0.066,
          2.63,
          i % 3 ? 0x603132 : 0x874240,
          0.084,
        )
        cyl(a, 2.99, z + 0.19, 0.016, 0.11, brass)
      }
      box(x + (s * w) / 2, 1.31, z + 0.327, 0.73, 0.058, 0.05, brass)
    }
  }
  windowFrame(0, -3.4, 3.08)
  windowFrame(4.97, -3.41, 1.48)
  frame(-2.65, 1.96, -3.47, 0.97, 0.77, hill)
  frame(2.66, 1.9, -3.47, 0.78, 1.12, view())

  frame(3.66, 2.05, 1.58, 1.23, 0.85, hill, -pi / 2)
  frame(-1.4, 2, 4.26, 1.6, 1.08, view(), pi)
  // front door
  for (let x of [0.96, 2.36]) box(x, 1.19, 4.32, 0.135, 2.38, 0.21, walnut)
  box(1.66, 2.415, 4.32, 1.54, 0.127, 0.21, walnut)
  const front = put(new T.Group(), 2.295, 0, 4.34)
  box(-0.635, 1.17, 0, 1.27, 2.34, 0.08, oak, front)
  for (let x of [-0.915, -0.355])
    for (let y of [0.57, 1.73]) {
      box(x, y, -0.055, 0.48, 0.91, 0.04, dark, front)
      box(x, y, -0.08, 0.39, 0.81, 0.03, oak, front)
    }
  for (let q of [-0.915, -0.355])
    for (let y of [0.57, 1.73]) {
      box(q, y, 0.055, 0.48, 0.91, 0.04, dark, front)
      box(q, y, 0.08, 0.39, 0.81, 0.03, oak, front)
    }
  oval(-1.075, 1.1, 0.135, 0.072, 0.072, 0.072, brass, front)
  oval(-1.075, 1.1, -0.135, 0.072, 0.072, 0.072, brass, front)
  box(-1.175, 1.43, -0.125, 0.32, 0.09, 0.07, iron, front)
  const bolt = box(-1.075, 1.43, -0.175, 0.36, 0.04, 0.05, brass, front)

  floor(1.66, 0.01, 3.5, 1.68, 0.75, mat(0x997558, rug))
  function table(x, z, w, d, h = 0.8) {
    box(x, h - 0.04, z, w, 0.09, d, oak)
    box(x, h - 0.133, z, w - 0.1, 0.11, d - 0.1, dark)
    for (let sx of [-1, 1])
      for (let sz of [-1, 1]) {
        let a = x + sx * (w / 2 - 0.1),
          b = z + sz * (d / 2 - 0.1)
        cyl(a, h / 2, b, 0.046, h, dark, 0.032)
        for (let y of [0.13, h - 0.22]) cyl(a, y, b, 0.06, 0.07, oak)
      }
    block(x, z, w, d)
  }
  floor(0, 0.013, -0.52, 3.68, 4.42, mat(0xffffff, rug))
  table(0, -0.55, 1.58, 2.46)
  floor(0, 0.809, -0.55, 0.45, 2.45, mat(0xbb877a, rug))
  for (let s of [-1, 1])
    for (let z of [-1.26, 0.14]) {
      let x = s * 1.04
      table(x, z, 0.51, 0.53, 0.46)
      for (let i = -2; i <= 2; i++)
        box(s * 1.275, 0.77, z + 0.118 * i, 0.037, 0.69, 0.039, oak)
      box(s * 1.275, 1.07, z, 0.059, 0.13, 0.56, oak)
      box(s * 1.275, 0.85, z, 0.042, 0.05, 0.53, brass)
    }
  function plate(x, y, z, p = fixed) {
    cyl(x, y, z, 0.219, 0.032, ivory, 0.16, p)
    for (let r of [0.197, 0.202, 0.152]) {
      let ring = mesh(
        new T.TorusGeometry(r, 0.0025, 5, 44),
        0x3a5551,
        x,
        y + 0.017,
        z,
        p,
      )
      ring.rotation.x = pi / 2
    }
  }
  const dinnerDish = put(new T.Group(), -0.49, 0.827, 0.125)
  plate(0, 0, 0, dinnerDish)
  for (let z of [-1.2, 0.125]) {
    cyl(-0.55, 0.923, z - 0.32, 0.068, 0.211, brass, 0.056)
    box(-0.31, 0.819, z, 0.022, 0.019, 0.255, brass)
    oval(-0.31, 0.826, z - 0.113, 0.037, 0.013, 0.057, brass)
  }
  const food = put(new T.Group(), -0.49, 0.853, 0.125)
  oval(0, 0, 0, 0.14, 0.038, 0.13, 0xe2caa0, food)
  for (let i = 0; i < 24; i++)
    oval(
      random() * 0.15 - 0.06,
      0.035 + random() * 0.017,
      random() * 0.15 - 0.08,
      0.018,
      0.009,
      0.011,
      i % 2 ? 0x852c14 : 0xac491e,
      food,
    )
  const extra = put(new T.Group(), 0.49, 0.827, 0.125)
  plate(0, 0, 0, extra)
  const pair = put(new T.Group(), 0.49, 0.869, 0.125)
  for (const side of [-1, 1]) {
    const u = side * 0.061
    box(u, 0, 0.045, 0.018, 0.012, 0.158, ivory, pair)
    oval(u, 0, -0.073, 0.043, 0.014, 0.058, ivory, pair)
    box(
      u + (side === 1 ? 0.012 : 0),
      0,
      0.14,
      0.024,
      0.012,
      0.058,
      ivory,
      pair,
    ).rotation.y = side === 1 ? 0.45 : 0
  }
  bakeMeshes(pair)
  const ceremony = put(new T.Group(), -0.49, 0.827, 0.125)
  ceremony.visible = false
  plate(0, 0, 0, ceremony)
  const marks = [0.159, 0.098, 0.047].map((r, i) => {
    const ring = mesh(
      new T.TorusGeometry(r, 0.004, 6, 44),
      mat(0x822b1c),
      0,
      0.025,
      0,
      ceremony,
    )
    ring.rotation.x = pi / 2
    return ring
  })
  const offerings = marks.map(() => put(new T.Group(), 0, 0.03, 0, ceremony))
  for (let i = 0; i < 67; i++) {
    let u = i * 2.4,
      r = 0.155 + 0.009 * Math.sin(i * 25)
    oval(
      r * Math.sin(u),
      0.001,
      r * Math.cos(u),
      0.008,
      0.005,
      0.006,
      ivory,
      offerings[0],
    )
  }
  cyl(0, 0, 0, 0.093, 0.011, brass, 0.093, offerings[1])
  oval(0, 0.006, 0, 0.064, 0.004, 0.023, iron, offerings[1])
  for (let i = 0; i < 4; i++) {
    const knot = mesh(
      new T.TorusGeometry(0.034, 0.005, 6, 29),
      0xab2919,
      0,
      0.018,
      i * 0.003,
      offerings[2],
    )
    knot.scale.x = 0.58
    knot.rotation.set(pi / 2, i * 0.23, i * 0.9)
  }
  offerings.forEach((g) => bakeMeshes(g))
  const flames = []
  function candle(x, y, z, h) {
    cyl(x, y + 0.03, z, 0.082, 0.06, brass, 0.105)
    cyl(x, y + h / 2 + 0.06, z, 0.04, h, 0xefe2bc)
    const f = oval(
      x,
      y + h + 0.106,
      z,
      0.015,
      0.049,
      0.015,
      flat(0xffedc2),
      scene,
    )
    flames.push(f)
    glow(x, y + h + 0.126, z, 0.5, 0xff9933, 0.55)
  }
  candle(0, 0.816, -0.49, 0.43)
  candle(0.13, 0.816, -0.75, 0.265)
  candle(-0.07, 0.816, -0.97, 0.35)
  const fabric = flat(
    0xffffff,
    draw((c) => {
      const g = c.createLinearGradient(0, 0, 0, 512)
      g.addColorStop(0, '#ab6136')
      g.addColorStop(0.38, '#ffe1a1')
      g.addColorStop(0.69, '#ffd58b')
      g.addColorStop(1, '#aa5a28')
      c.fillStyle = g
      c.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 512; i += 4) {
        c.fillStyle = i % 16 ? '#7f3e1610' : '#71320d48'
        c.fillRect(i, 0, 2, 512)
      }
    }),
  )
  function lamp(x, y, z) {
    cyl(x, y + 0.03, z, 0.145, 0.06, brass, 0.2)
    cyl(x, y + 0.27, z, 0.031, 0.45, brass)
    oval(x, y + 0.22, z, 0.096, 0.16, 0.096, 0x8d4828)
    cyl(x, y + 0.56, z, 0.156, 0.335, fabric, 0.28)
    cyl(x, y + 0.39, z, 0.28, 0.026, brass)
    cyl(x, y + 0.73, z, 0.16, 0.025, brass)
    glow(x, y + 0.5, z, 1.95, 0xff9b49, 0.29)
    light(x, y + 0.58, z, 0xffa45c, 3.3, 3.9)
  }
  function plant(x, y, z, s) {
    cyl(x, y + s * 0.19, z, 0.23 * s, 0.38 * s, 0x904934, 0.169 * s)
    cyl(x, y + 0.34 * s, z, 0.254 * s, 0.07 * s, 0xba6845)
    for (let i = 0; i < 21; i++) {
      let a = i * 2.4,
        l = (0.18 + random() * 0.34) * s,
        r = random() * 0.36 * s
      let leaf = oval(
        x + r * Math.cos(a),
        y + 0.36 * s + l * 0.63,
        z + r * Math.sin(a),
        0.092 * s,
        l,
        0.037 * s,
        i % 2 ? 0x46613e : 0x283d28,
      )
      leaf.geometry = leafShape
      leaf.rotation.set(0, -a, (-r * 3) / s, 'YXZ')
    }
  }
  plant(-2.91, 0, -2.8, 1.53)
  block(-2.91, -2.8, 0.55, 0.55)
  plant(0.96, 1, -3.19, 0.47)
  table(3.25, 1.69, 0.73, 2.36)
  lamp(3.21, 0.82, 2.39)
  plant(3.26, 0.82, 0.9, 0.64)
  // red rotary phone
  box(3.19, 0.896, 1.55, 0.41, 0.15, 0.51, 0x921d11)
  cyl(3.125, 0.977, 1.55, 0.147, 0.029, iron)
  for (let i = 0; i < 10; i++)
    cyl(
      3.125 + Math.sin(i * 0.628) * 0.107,
      0.995,
      1.55 + Math.cos(i * 0.628) * 0.107,
      0.017,
      0.01,
      ivory,
    )
  cyl(3.125, 0.995, 1.55, 0.061, 0.01, ivory)
  box(3.316, 1.07, 1.55, 0.103, 0.089, 0.48, 0xc32c15)
  for (let z of [1.34, 1.76])
    oval(3.316, 1.037, z, 0.083, 0.086, 0.086, 0xa12716)
  for (let i = 0; i < 29; i++)
    oval(
      3.275 - 0.26 * Math.sin(i * 0.112),
      0.877 + 0.14 * Math.max(0, 1 - i / 6),
      1.815 + i * 0.012,
      0.032,
      0.026,
      0.015,
      iron,
    )
  // heirlooms and books
  function library(x, z, w, h) {
    box(x, h / 2, z, w, h, 0.42, walnut)
    block(x, z, w, 0.51)
    for (let y = 0.16; y < h - 0.27; y += 0.39) {
      box(x, y, z + 0.21, w, 0.044, 0.19, oak)
      for (let i = -w / 2 + 0.11; i < w / 2 - 0.09; i += 0.078) {
        let a = 0.19 + random() * 0.139
        let col = [0x392927, 0x764131, 0x48514b, 0x342a26, 0xa7875a][
          Math.floor(random() * 5)
        ]
        box(x + i, y + a / 2 + 0.02, z + 0.22, 0.069, a, 0.145, col)
        box(x + i, y + a * 0.75, z + 0.295, 0.067, 0.015, 0.007, brass)
      }
    }
  }
  library(-3.28, 0.22, 0.76, 2.21)
  library(2.86, -3.02, 1.15, 1.28)
  face(
    3.612,
    1.99,
    -0.046,
    0.61,
    0.61,
    new T.MeshBasicMaterial({ map: clockFace, transparent: true }),
    -pi / 2,
  )
  table(-1.35, 3.81, 2.39, 0.68)
  lamp(-2.12, 0.815, 3.73)
  plant(-0.59, 0.82, 3.77, 0.66)
  const parcel = put(new T.Group(), -0.9, 0.822, 3.72)
  box(0, 0.124, 0, 0.314, 0.25, 0.393, 0xae8155, parcel)
  box(0, 0.254, 0, 0.066, 0.009, 0.4, 0xe8c48a, parcel)
  // Pivot at the far edge so the brass pull stays on the moving lid.
  const hatch = put(new T.Group(), 4.78, 0, -1.047)
  box(4.78, 0.009, -0.457, 1.13, 0.015, 1.18, flat(0x0b0705))
  box(0, 0.021, 0.59, 1.13, 0.04, 1.18, walnut, hatch)
  for (let i = 0; i < 6; i++)
    box(-0.456 + i * 0.18, 0.047, 0.59, 0.168, 0.022, 1.102, oak, hatch)
  for (const z of [0.177, 0.987])
    box(0, 0.067, z, 1.077, 0.023, 0.079, iron, hatch)
  box(0, 0.085, 0.59, 0.24, 0.045, 0.153, brass, hatch)
  const pull = mesh(
    new T.TorusGeometry(0.09, 0.017, 6, 18),
    brass,
    0,
    0.114,
    0.59,
    hatch,
  )
  pull.rotation.x = -1.22
  bakeMeshes(hatch, hatch, pull)
  // kitchen
  box(5.52, 0.45, -3.016, 3.13, 0.9, 0.95, 0x54655c)
  block(5.52, -3.016, 3.13, 0.95)
  box(5.52, 0.925, -3.016, 3.2, 0.07, 1.02, 0xb8a890)
  for (let x = 4.3; x < 7; x += 0.606) {
    box(x, 0.467, -2.53, 0.56, 0.78, 0.05, 0x788378)
    box(x, 0.467, -2.49, 0.46, 0.65, 0.042, 0x55625c)
    if (Math.abs(x - 5.512) < 0.1) continue
    box(x, 0.78, -2.44, 0.16, 0.028, 0.05, brass)
  }
  const tray = put(new T.Group(), 5.512, 0.766, -2.444)
  box(0, 0, 0, 0.568, 0.196, 0.064, 0x809086, tray)
  box(0, 0, 0.058, 0.17, 0.027, 0.052, brass, tray)
  box(0, -0.069, -0.234, 0.533, 0.028, 0.41, walnut, tray)
  for (const side of [-1, 1]) {
    box(side * 0.25, -0.027, -0.224, 0.024, 0.095, 0.4, walnut, tray)
    const a = side * 0.119
    oval(a, -0.029, -0.31, 0.05, 0.016, 0.068, ivory, tray)
    box(a, -0.032, -0.211, 0.021, 0.013, 0.109, ivory, tray)
    box(
      a + (side === 1 ? 0.018 : 0),
      -0.032,
      -0.115,
      0.027,
      0.013,
      0.096,
      ivory,
      tray,
    ).rotation.y = side === 1 ? 0.41 : 0
  }
  bakeMeshes(tray)
  box(4.9, 0.963, -2.98, 0.81, 0.023, 0.62, iron)
  box(4.9, 0.979, -2.98, 0.72, 0.011, 0.54, 0x767c79)
  cyl(4.9, 1.175, -3.265, 0.024, 0.42, brass)
  box(4.9, 1.38, -3.136, 0.05, 0.044, 0.32, brass)
  for (let i = 0; i < 5; i++) plate(4.23, 1 + i * 0.031, -2.92)
  box(6.26, 1.017, -2.937, 1.25, 0.134, 0.69, iron)
  for (let x of [5.97, 6.55]) {
    cyl(x, 1.11, -2.95, 0.205, 0.069, 0x181517)
    oval(x, 1.012, -2.56, 0.051, 0.05, 0.05, 0x141313)
  }
  let gas = cyl(5.97, 1.155, -2.95, 0.185, 0.046, flat(0x599eff), 0.2, scene)
  cyl(5.97, 1.28, -2.95, 0.224, 0.25, 0x989693, 0.19)
  cyl(5.97, 1.412, -2.95, 0.231, 0.02, iron)
  cyl(5.97, 1.45, -2.95, 0.055, 0.074, walnut)
  box(5.97, 1.33, -2.95, 0.633, 0.048, 0.06, iron)
  box(6.41, 2.29, -3.29, 1.13, 0.82, 0.32, dark)
  for (let x of [6.14, 6.68]) {
    box(x, 2.29, -3.1, 0.52, 0.78, 0.045, oak)
    oval(x, 2.17, -3.04, 0.036, 0.036, 0.031, brass)
  }
  block(7.55, -2.92, 0.93, 1.045)
  box(7.55, 1.06, -3.36, 0.93, 2.116, 0.1, 0xbec3b2)
  for (let side of [-1, 1])
    box(7.55 + side * 0.431, 1.06, -2.92, 0.071, 2.116, 1.045, ivory)
  for (let y of [0.06, 0.51, 0.94, 1.51, 2.08])
    box(7.55, y, -2.96, 0.91, 0.05, 0.94, ivory)
  box(7.55, 1.83, -2.38, 0.93, 0.56, 0.074, ivory)
  box(7.22, 1.95, -2.31, 0.047, 0.3, 0.062, iron)
  const fridge = put(new T.Group(), 8, 0, -2.38)
  box(-0.45, 0.779, 0, 0.93, 1.43, 0.074, ivory, fridge)
  box(-0.78, 1.16, 0.072, 0.047, 0.35, 0.062, iron, fridge)
  box(-0.32, 1.17, 0.052, 0.259, 0.35, 0.022, 0xffd684, fridge).rotation.z =
    0.15
  oval(-0.32, 1.32, 0.07, 0.042, 0.041, 0.028, 0xbe3129, fridge)
  const cold = put(new T.Group(), 7.52, 1.09, -2.7)
  cyl(0, 0, 0, 0.165, 0.238, 0xa2b1ad, 0.16, cold)
  cyl(0, 0.13, 0, 0.174, 0.034, 0xb84b2a, 0.174, cold)
  const fridgeBulb = box(
    7.55,
    1.36,
    -3.296,
    0.67,
    0.17,
    0.01,
    flat(0xffefd3),
    scene,
  )
  for (let n = 0; n < 3; n++) {
    cyl(
      7.32 + n * 0.221,
      0.677,
      -2.8,
      0.072,
      0.258,
      n === 1 ? 0x86341b : 0x869153,
    )
    cyl(7.32 + n * 0.221, 0.822, -2.8, 0.078, 0.032, brass)
  }
  table(6.68, -0.143, 2.35, 0.72)
  plant(7.44, 0.81, -0.19, 0.79)
  frame(6.697, 1.87, 0.32, 1.62, 0.86, hill, pi)
  for (let i = 0; i < 4; i++)
    cyl(5.84 + i * 0.26, 0.94, -0.133, 0.088, 0.27, i % 2 ? brass : ivory)
  // A transistor set with a fabric grille and analogue dial.
  box(6.94, 1.029, -0.164, 0.617, 0.435, 0.3, oak)
  box(6.94, 1.029, -0.324, 0.56, 0.38, 0.036, 0x251d19)
  for (let i = 0; i < 14; i++)
    box(6.77 + i * 0.029, 1.02, -0.35, 0.012, 0.316, 0.015, 0xa68b62)
  const dial = box(
    6.683,
    1.153,
    -0.35,
    0.076,
    0.067,
    0.03,
    flat(0xffb04b),
    scene,
  )
  for (let y of [1.009, 0.913]) oval(6.69, y, -0.36, 0.04, 0.04, 0.022, brass)
  // bedroom
  table(-5.62, 0.091, 2.75, 0.85)
  lamp(-4.61, 0.811, 0.102)
  for (let s of [-1, 1]) {
    let pg = box(-5.367 + s * 0.172, 0.84, 0.143, 0.342, 0.047, 0.454, ivory)
    pg.rotation.z = s * 0.057
    for (let i = 0; i < 12; i++)
      box(
        pg.position.x,
        0.873,
        0.007 + i * 0.026,
        0.217 + random() * 0.06,
        0.004,
        0.005,
        0x564432,
      ).rotation.z = s * 0.057
  }
  box(-6.42, 0.942, 0.107, 0.624, 0.26, 0.4, 0x38494c)
  box(-6.42, 1.072, 0.107, 0.632, 0.039, 0.402, brass)
  for (let i = -1; i < 2; i++)
    box(-6.42 + i * 0.109, 0.949, 0.316, 0.077, 0.094, 0.027, ivory)
  frame(-5.65, 1.988, -0.272, 1.31, 0.832, hill)
  box(-5.9, 0.27, 3.67, 2.51, 0.54, 1.26, dark)
  block(-5.9, 3.67, 2.51, 1.26)
  box(-5.9, 0.569, 3.67, 2.51, 0.21, 1.26, ivory)
  box(-5.53, 0.682, 3.67, 1.8, 0.114, 1.31, tiled(rug, 1, 1, 0xb6adac))
  oval(-6.81, 0.726, 3.67, 0.31, 0.122, 0.545, 0xebe1c3)
  frame(-6.243, 1.95, 4.27, 0.8, 0.97, view(), pi)
  box(-7.676, 1.28, 1.85, 0.841, 2.56, 1.94, walnut)
  block(-7.676, 1.85, 0.841, 1.94)
  for (let z of [1.39, 2.31]) {
    box(-7.221, 1.31, z, 0.078, 2.3, 0.884, oak)
    box(-7.171, 1.31, z, 0.034, 2.121, 0.74, dark)
    for (let i = 0; i < 17; i++)
      box(-7.144, 1.38 + i * 0.045, z, 0.044, 0.025, 0.553, walnut)
    oval(-7.091, 1.1, z + (z > 2 ? -0.31 : 0.31), 0.067, 0.051, 0.051, brass)
  }
  plant(-7.692, 0, 0.156, 1.05)
  block(-7.692, 0.156, 0.535, 0.535)
  floor(-5.957, 0.012, 1.796, 2.664, 2.29, mat(0xb1b2cc, rug))
  const boy = makeVisitor()
  scene.add(boy)
  boy.visible = false
  const seal = draw((c) => {
    c.strokeStyle = '#93291b'
    c.lineWidth = 6
    for (let r of [214, 222, 132, 66]) {
      c.beginPath()
      c.arc(256, 256, r, 0, pi * 2)
      c.stroke()
    }
    c.translate(256, 256)
    for (let i = 0; i < 9; i++) {
      c.rotate((2 * pi) / 9)
      c.beginPath()
      c.moveTo(-45, 128)
      c.lineTo(0, 213)
      c.lineTo(45, 128)
      c.stroke()
    }
    c.font = 'bold 50px serif'
    c.textAlign = 'center'
    c.fillStyle = '#95251d'
    c.fillText('II', 0, 13)
  })
  const sigil = floor(
    0,
    0.82,
    -0.5,
    1.47,
    1.47,
    new T.MeshBasicMaterial({ map: seal, transparent: true }),
    scene,
  )
  scene.add(new T.HemisphereLight(0xa6c3ed, 0x997975, 0.36))
  const moon = light(0, 2.12, -2.965, 0x7dc2ff, 5.6, 5.9)
  const flame = light(0, 1.422, -0.58, 0xff9b41, 2.5, 4.73)
  const kitchen = light(6.1, 2.53, -1.74, 0xffd299, 5.95, 5.6)
  cyl(6.1, 2.93, -1.74, 0.019, 0.57, iron)
  cyl(6.1, 2.708, -1.74, 0.11, 0.284, 0x485c59, 0.364)
  cyl(6.1, 2.56, -1.74, 0.331, 0.032, flat(0xffdfb5))
  light(-6.5, 1.975, 2.61, 0x85a8c9, 2.36, 4.7)
  light(1.53, 2.55, 3.21, 0xffcc8e, 1.67, 3.4)

  const packed = put(new T.Group(), -5.42, 0.77, 3.55)
  box(0, 0.155, 0, 0.55, 0.31, 0.47, 0xb58156, packed)
  box(0, 0.317, 0, 0.068, 0.012, 0.48, 0xe2b987, packed)
  const water = cyl(
    4.9,
    1.178,
    -2.984,
    0.009,
    0.39,
    new T.MeshBasicMaterial({
      color: 0xaacfe3,
      transparent: true,
      opacity: 0.67,
    }),
    0.017,
    scene,
  )
  const tracks = put(new T.Group(), 0, 0, 0)
  const wet = mat(0x271c19, null, 57)
  for (let i = 0; i < 10; i++) {
    const mark = put(
      new T.Group(),
      1.72 + ((i % 2) - 0.5) * 0.19,
      0.028,
      3.74 - i * 0.477,
      tracks,
    )
    mark.rotation.y = 0.09 * (i % 2 ? 1 : -1)
    oval(0, 0, -0.048, 0.055, 0.004, 0.086, wet, mark)
    oval(0, 0, 0.092, 0.047, 0.004, 0.047, wet, mark)
  }

  // A family kitchen in July 2008. The crossed-out date matches the return slip.
  const calendar = draw(
    (c) => {
      c.fillStyle = '#d3c09a'
      c.fillRect(0, 0, 512, 640)
      c.fillStyle = '#672922'
      c.fillRect(0, 0, 512, 113)
      c.fillStyle = '#eee2b8'
      c.font = 'bold 51px Georgia'
      c.fillText('JULY   2008', 53, 73)
      c.font = 'bold 29px Georgia'
      c.textAlign = 'center'
      for (let j = 0; j < 7; j++) {
        c.fillStyle = j ? '#312a24' : '#9d3025'
        c.fillText('SMTWTFS'[j], 52 + 68 * j, 164)
      }
      for (let i = 1; i < 32; i++) {
        const j = (i + 1) % 7,
          a = 52 + j * 68,
          b = 225 + 68 * Math.floor((i + 1) / 7)
        c.fillStyle = j ? '#312a24' : '#9d3025'
        c.fillText(i, a, b)
        if (i === 19) {
          c.strokeStyle = '#991d19'
          c.lineWidth = 5
          c.beginPath()
          c.ellipse(a, b - 10, 29, 27, 0.4, 0, Math.PI * 2)
          c.stroke()
        }
      }
      c.fillStyle = '#472e22'
      c.font = 'italic 32px Georgia'
      c.fillText('Last day to return', 240, 599)
    },
    512,
    640,
  )
  face(8.036, 1.68, -1.238, 0.649, 0.812, mat(0xffffff, calendar), -pi / 2)
  box(8.019, 2.084, -1.238, 0.035, 0.043, 0.67, walnut)
  const slip = draw((c) => {
    c.fillStyle = '#dec98d'
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#3a3330'
    c.font = 'italic 62px Georgia'
    ;['Salt', 'Ginger', 'Milk  x 2', 'Call Ma!'].forEach((line, i) =>
      c.fillText(line, 42, 102 + 107 * i),
    )
  })
  face(
    -0.376,
    1.083,
    0.064,
    0.231,
    0.234,
    mat(0xffffff, slip),
    0,
    fridge,
  ).rotation.z = 0.126
  for (let j = 0; j < 5; j++) {
    const a = 7.247 + 0.137 * j
    box(
      a,
      1.728 + Math.sin(j * 3) * 0.045,
      -2.319,
      0.084,
      0.089,
      0.027,
      [0x8e3330, 0x416362, 0x9b6d37][j % 3],
    ).rotation.z = Math.cos(j * 5) * 0.22
  }
  // Cooking utensils, spice bottles, rag and draining board.
  for (let i = 0; i < 3; i++) {
    const a = 6.2 + 0.245 * i
    cyl(a, 1.49, -3.102, 0.018, 0.41, iron)
    oval(a, 1.302, -3.102, 0.064, 0.091, 0.026, i === 1 ? brass : iron)
    cyl(a, 1.711, -3.102, 0.024, 0.18, walnut)
    cyl(a, 1.053, -2.616, 0.057, 0.177, [0xaa4b20, 0xb49743, 0x563f28][i])
    cyl(a, 1.152, -2.616, 0.06, 0.022, ivory)
    cyl(a, 1.074, -2.616, 0.058, 0.067, 0xc1b28b)
    ao(a, -2.616, 0.236, 0.224, 0.962)
  }
  box(6.486, 1.808, -3.167, 0.75, 0.042, 0.073, brass)
  for (let j = 0; j < 12; j++)
    box(5.31 + j * 0.031, 0.969, -2.986, 0.012, 0.015, 0.503, iron)
  cyl(4.64, 1.091, -3.211, 0.057, 0.229, 0x685c3d)
  cyl(4.64, 1.221, -3.211, 0.028, 0.05, ivory)
  box(4.642, 1.251, -3.182, 0.037, 0.023, 0.115, ivory)
  const towel = draw((c) => {
    c.fillStyle = '#bda878'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 512; i += 65) {
      c.fillStyle = '#571e1d88'
      c.fillRect(0, i, 512, 22)
      c.fillRect(i, 0, 22, 512)
      c.fillStyle = '#50262599'
      c.fillRect(i + 27, 0, 4, 512)
      c.fillRect(0, i + 27, 512, 4)
    }
  })
  const cloth = mat(0xffffff, towel)
  box(4.939, 0.602, -2.404, 0.299, 0.452, 0.031, cloth)
  box(4.939, 0.814, -2.43, 0.299, 0.039, 0.078, cloth)
  const tea = mat(0x503122, null, 36)
  for (const [a, b, h] of [
    [-0.57, -1.52, 0.81],
    [-5.97, 0.121, 0.815],
    [6.044, -0.286, 0.814],
  ]) {
    cyl(a, h + 0.066, b, 0.073, 0.128, ivory, 0.062)
    cyl(a, h + 0.132, b, 0.063, 0.003, tea)
    mesh(
      new T.TorusGeometry(0.043, 0.011, 6, 15),
      ivory,
      a + 0.073,
      h + 0.068,
      b,
    )
    ao(a, b, 0.319, 0.284, h + 0.003)
  }
  for (let j = 0; j < 3; j++) {
    const a = -5.39 + j * 0.222
    box(a, 0.832, -0.129, 0.189, 0.042, 0.112, walnut).rotation.y = 0.12 * j
  }
  // Nani's glasses lie folded across the notebook.
  for (let j of [-1, 1]) {
    mesh(
      new T.TorusGeometry(0.047, 0.003, 5, 21),
      brass,
      -5.36 + 0.059 * j,
      0.885,
      0.077,
    ).rotation.x = pi / 2
    box(
      -5.362 + 0.103 * j,
      0.887,
      0.14,
      0.004,
      0.006,
      0.152,
      brass,
    ).rotation.y = -0.32 * j
  }
  box(-5.36, 0.889, 0.077, 0.033, 0.006, 0.006, brass)
  for (const i of [-1, 1]) {
    const a = -5.34 + i * 0.113
    oval(a, 0.059, 2.99, 0.099, 0.061, 0.203, 0x342724)
    oval(a, 0.111, 2.937, 0.087, 0.032, 0.079, 0x171311)
    ao(a, 2.99, 0.45, 0.59, 0.023)
  }
  // A dog-eared packing list and pencil.
  const note = draw((c) => {
    c.fillStyle = '#d4c198'
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#473725'
    c.font = 'bold 52px Georgia'
    c.fillText('NO. 6', 42, 72)
    c.font = 'italic 38px Georgia'
    ;['Books', 'Tiffins', 'Winter clothes', 'Photo albums', 'Receipts'].forEach(
      (line, i) => {
        c.fillText(line, 52, 150 + i * 73)
        if (i < 3) c.fillRect(42, 136 + i * 73, 324, 3)
      },
    )
  })
  floor(0.399, 0.813, -1.322, 0.397, 0.493, mat(0xffffff, note)).rotation.z =
    -0.21
  box(0.619, 0.823, -1.267, 0.015, 0.015, 0.26, 0xc29048).rotation.y = 0.13
  for (let j = 0; j < 3; j++) {
    const a = 0.445 + j * 0.042,
      b = -0.773 - j * 0.066
    oval(a, 0.885, b, 0.075, 0.074, 0.072, j === 2 ? 0xa64322 : 0xc46b26)
    cyl(a, 0.961, b, 0.011, 0.024, 0x564022)
    ao(a, b, 0.34, 0.3, 0.81)
  }
  // Warm light through the fabric lamp shades.
  const vapor = Array.from({ length: 6 }, () => {
    const sp = put(
      new T.Sprite(
        new T.SpriteMaterial({
          map: blur,
          opacity: 0.16,
          transparent: true,
          depthWrite: false,
          color: 0xeedcd5,
        }),
      ),
      0,
      0,
      0,
    )
    return sp
  })
  const lightBeam = new T.SpotLight(0x82bffc, 32, 10, 0.96, 0.49, 1.55)
  lightBeam.position.set(0.38, 2.63, -3.24)
  lightBeam.target.position.set(-0.73, 0.14, 0.54)
  lightBeam.shadow.mapSize.set(768, 768)
  lightBeam.shadow.normalBias = 0.022
  lightBeam.shadow.bias = -0.00042
  lightBeam.shadow.camera.near = 0.15
  scene.add(lightBeam, lightBeam.target)
  // The window light never moves. Reuse its depth map during quiet scenes.
  lightBeam.shadow.autoUpdate = false
  // The searchlight only rotates. A single wide depth projection from
  // its fixed origin covers the full sweep, even when the beam is narrow.
  const projection = new T.SpotLight(0xffffff, 1, lightBeam.distance, 1.12)
  projection.position.set(0, 1.98, -3.24)
  projection.target.position.set(0, 0.82, 0.96)
  projection.updateMatrixWorld()
  projection.target.updateMatrixWorld()
  const project = lightBeam.shadow.updateMatrices.bind(lightBeam.shadow)
  lightBeam.shadow.updateMatrices = (light) =>
    project(sweeping ? projection : light)
  let sweeping = false,
    shadowState = ''

  function updateProps(state, t, dt, step, heat, storm) {
    lightBeam.castShadow = !!state.shadow
    if (lightBeam.castShadow) {
      const stamp = [
        step,
        state.sweep != null,
        state.cleared,
        state.served,
        state.packed,
        state.item,
        Math.round(tray.position.z * 24),
        Math.round(fridge.rotation.y * 12),
        Math.round((state.doors?.[0].angle || 0) * 18),
        Math.round((state.doors?.[1].angle || 0) * 18),
        boy.visible,
      ].join('/')
      if (
        stamp !== shadowState ||
        (boy.visible && state.detail) ||
        state.eating
      ) {
        lightBeam.shadow.needsUpdate = true
        shadowState = stamp
      }
    } else shadowState = ''
    sweeping = state.sweep != null
    lightBeam.intensity = sweeping ? 148 : 16 + storm * 37
    lightBeam.angle = sweeping ? 0.208 : 0.96
    lightBeam.position.set(sweeping ? 0 : 0.38, sweeping ? 1.98 : 2.63, -3.24)
    lightBeam.target.position.set(
      sweeping ? state.sweep : -0.73,
      sweeping ? 0.82 : 0.14,
      sweeping ? 0.96 : 0.54,
    )

    food.scale.setScalar(state.eating ? Math.sqrt(state.eating / 3.24) : 1)
    vapor.forEach((v, i) => {
      v.visible = heat > 0 || !!state.served
      if (!v.visible) return
      const q = (t * 0.68 + i * 0.167) % 1
      const a = heat > 0 ? 5.97 : -0.49,
        b = heat > 0 ? -2.95 : 0.125,
        h = heat > 0 ? 1.42 : 0.962
      v.position.set(
        a + 0.068 * Math.cos(5 * q + i) + 0.11 * q,
        h + 0.39 * q,
        b + 0.052 * Math.sin(4 * q + i),
      )
      v.scale.set(0.083 + q * 0.18, 0.167 + q * 0.19, 1)
      v.material.opacity = Math.sin(q * Math.PI) * 0.167
    })

    leaves.forEach(
      (mesh, i) =>
        (mesh.rotation.y =
          (i ? -1 : 1) *
          ((state.doors?.[i].angle ?? 1.53) +
            (state.pushDoor === i ? state.motion.shock * 0.026 : 0))),
    )

    hatch.rotation.x = -(state.lift || 0) * 1.29
    pull.rotation.x = -1.22 + (state.hatchBang || 0) * 0.7 * Math.sin(43 * t)
    ceremony.visible = state.rite >= 0
    if (ceremony.visible)
      marks.forEach((o, i) => {
        offerings[i].visible = state.rite > i
        o.material.emissive.setHex(i === state.rite ? 0xde6118 : 0x261008)
        o.material.emissiveIntensity = 0.66 + 0.31 * Math.sin(t * 4)
      })
    dinnerDish.visible = !state.cleared
    front.position.z =
      4.34 - (state.rattle ? 0.022 * (1 + Math.sin(t * 41)) : 0)
    tray.position.z = T.MathUtils.damp(
      tray.position.z,
      state.cutlery ? -2.009 : -2.444,
      9,
      dt,
    )
    front.rotation.y = state.frontAngle || 0
    fridge.rotation.y = T.MathUtils.damp(
      fridge.rotation.y,
      state.fridgeOpen ? 1.48 : 0,
      6.4,
      dt,
    )
    cold.visible = step < 2
    fridgeBulb.visible = !!state.fridgeOpen
    packed.visible = !!state.packed
    parcel.visible = !packed.visible && state.item !== 'box'
    water.visible = !!state.tap
    tracks.visible = !!state.tracks
    pair.visible = !!state.paired
    dial.visible = !!state.radio
    if (state.flicker > 0)
      kitchen.intensity *= Math.sin(44 * t) > 0.2 ? 1 : 0.02
  }
  // Classify by bounds before merging. A closed solid door occludes
  // furnishing batches, never the shared partition or the stairwell.
  const rooms = [new T.Group(), new T.Group()]
  const bounds = new T.Box3()
  for (const part of [...fixed.children]) {
    bounds.setFromObject(part)
    if (bounds.min.x > 3.98) rooms[1].add(part)
    else if (bounds.max.x < -3.98 && bounds.min.z > -0.59) rooms[0].add(part)
  }
  for (const room of rooms) {
    bakeMeshes(room)
    scene.add(room)
  }
  bakeMeshes(fixed, scene, null, true)
  for (const part of [
    food,
    tracks,
    front,
    fridge,
    dinnerDish,
    extra,
    parcel,
    packed,
  ])
    bakeMeshes(part, part, bolt)
  const stalk = windowLookout(scene)
  // The glass sits in front of the visitor. Draw the water film and
  // broken salt mark together, before uploading a single static texture.
  const condensation = draw(
    (c, w, h) => {
      for (let i = 0; i < 1150; i++) {
        const x = random() * w,
          y = random() * h,
          r = 0.3 + random() * 1.65
        c.fillStyle = 'rgba(25,43,65,0.23)'
        c.beginPath()
        c.ellipse(x, y, r, r * 1.44, 0, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = 'rgba(204,226,239,0.39)'
        c.fillRect(x - r * 0.55, y + r * 0.51, r, r * 0.52)
        if (i % 7 === 0) {
          c.fillStyle = 'rgba(190,213,230,0.09)'
          c.fillRect(x, y, 0.85, -random() * 26)
        }
      }
      c.translate(w * (0.5 - 0.39 / 3.08), h * (0.5 + 0.38 / 1.9))
      for (let i = 0; i < 1050; i++) {
        const a = random() * 2 * Math.PI,
          r = 68 + random() * 4.6 + Math.sin(a * 8) * 0.67
        if (Math.sin(a * 7) + random() * 1.7 < 0.26) continue
        c.fillStyle = 'rgba(197,219,233,0.31)'
        c.beginPath()
        c.ellipse(
          Math.cos(a) * r,
          Math.sin(a) * r,
          0.45 + random(),
          0.5 + random() * 2,
          0,
          0,
          Math.PI * 2,
        )
        c.fill()
      }
    },
    1024,
    632,
  )
  const print = face(
    0,
    1.9,
    -3.404,
    3.08,
    1.9,
    new T.MeshBasicMaterial({
      map: condensation,
      transparent: true,
      depthWrite: false,
      opacity: 0.73,
    }),
    0,
    scene,
  )
  const rain = new Float32Array(6 * 350)
  for (let i = 0; i < rain.length; i += 6) {
    rain[i] = random() * 2.55 - 1.28
    rain[i + 1] = random() * 1.77 + 1.04
    rain[i + 2] = rain[i + 5] = -3.39
    rain[i + 3] = rain[i] + 0.007
    rain[i + 4] = rain[i + 1] + random() * 0.09
  }
  const showers = rainField(
    rain,
    1.04,
    1.76,
    1.6,
    (i) => (i % 7) * 0.4,
    0xb7d5ee,
    0.32,
  )
  scene.add(showers.lines)
  // The lower set can't be seen from inside the upper rooms. Keep lights
  // registered to avoid recompiling all the materials at every transition.
  const lower = new T.Group()
  for (const o of [...scene.children]) {
    if (!o.isLight && o !== boy && o !== lightBeam.target) lower.add(o)
  }
  scene.add(lower)
  // Three upstairs lamps exchange slots with the three furthest lamps
  // below. Keeping the same light count avoids shader changes on the stairs.
  const lowerLights = scene.children.filter(
    (o) => o.isPointLight && o.position.x > 1.5,
  )
  const updateUpper = buildUpper(scene)
  const upperLights = scene.children.filter(
    (o) => o.isPointLight && o.position.y > 4,
  )
  const pairs = upperLights.map((lamp, i) => [lamp, lowerLights[i]])
  scene.traverse((o) => {
    if (o.isMesh && !o.material.transparent && !o.material.isMeshBasicMaterial)
      o.castShadow = o.receiveShadow = true
  })

  return {
    blocks,
    boy,
    front,
    fridge,
    update(t, dt, step, heat, storm, title, state = {}) {
      const upstairs = state.above || (state.onFlight && state.viewerX < -6.8)
      for (const [lamp, down] of pairs) {
        lamp.visible = !!upstairs
        down.visible = !upstairs
      }
      // Contact shadows stay with the moving visitor on Auto. High also
      // includes his articulated rig in the window's dynamic shadow map.
      if (boy.userData.dynamicShadow !== !!state.detail) {
        boy.userData.dynamicShadow = !!state.detail
        boy.traverse((o) => {
          if (o.isMesh && !o.material.transparent) o.castShadow = !!state.detail
        })
        shadowState = ''
      }
      lower.visible = !state.inUpperRoom
      for (let i = 0; i < 2; i++) {
        const side = i === 0 ? -1 : 1
        rooms[i].visible =
          !state.doors ||
          state.doors[i].angle > 0.001 ||
          side * (state.viewerX || 0) > 3.49
      }
      updateUpper(dt, state)
      if (!lower.visible) return
      stalk(dt, t, state)
      print.visible = step >= 4 || !!state.tracks
      showers.step(dt)
      food.visible = step === 3 && !!state.served
      extra.visible = step >= 9
      sigil.visible = step >= 6
      gas.visible = heat > 0
      bolt.position.x = T.MathUtils.damp(
        bolt.position.x,
        step > 0 && step < 7 && !state.doorOpen ? -1.26 : -1.075,
        11,
        dt,
      )
      for (let [i, f] of flames.entries())
        f.scale.y = 0.046 + 0.008 * Math.sin(18 * t + i)
      flame.intensity = 2.57 + 0.13 * Math.sin(t * 21) + 0.1 * Math.cos(t * 13)
      moon.intensity = 3.38 + storm * 8
      kitchen.intensity = step >= 5 ? 0.38 : 5.95
      updateProps(state, t, dt, step, heat, storm)
    },
  }
}
