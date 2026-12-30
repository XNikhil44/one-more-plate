import { rainField } from './rain'
import { smooth } from './watch'
import { finish, carFinish } from './lighting'
import { wetGround, wheelSpray } from './monsoon'
import * as T from 'three'
import { animateVisitor, visitor as buildVisitor } from './visitor'
import { bakeMeshes } from './batch'
import { random, draw, timber, blur, paper } from './surfaces'
import { cellarTargets, sequence } from './night'
const pi = Math.PI
function location(sky, density) {
  const scene = new T.Scene(),
    fixed = new T.Group(),
    materials = new Map()
  scene.background = new T.Color(sky)
  scene.fog = new T.FogExp2(sky, density)
  const put = (o, x, y, z, p = scene) => {
    p.add(o)
    o.position.set(x, y, z)
    return o
  }
  const shape = (geo, x, y, z, m, p = fixed) => {
    if (!m.isMaterial) {
      if (!materials.has(m))
        materials.set(m, new T.MeshLambertMaterial({ color: m }))
      m = materials.get(m)
    }
    return put(new T.Mesh(geo, m), x, y, z, p)
  }
  const box = (x, y, z, w, h, d, m, p) =>
    shape(new T.BoxGeometry(w, h, d), x, y, z, m, p)
  const tube = (x, y, z, r, h, m, r2 = r, p) =>
    shape(
      new T.CylinderGeometry(
        r,
        r2,
        h,
        Math.max(r, r2) < 0.07 ? 5 : Math.min(r, r2) < 0.035 ? 6 : 12,
        1,
        Math.min(r, r2) < 0.035 && Math.max(r, r2) > 0.14,
      ),
      x,
      y,
      z,
      m,
      p,
    )
  const flat = (color, map = null) => new T.MeshBasicMaterial({ color, map })
  const light = (x, y, z, c, i, d) =>
    put(new T.PointLight(c, i, d, 1.72), x, y, z)
  function glow(x, y, z, size, color, p = scene) {
    const s = put(
      new T.Sprite(
        new T.SpriteMaterial({
          color,
          map: blur,
          opacity: 0.44,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      ),
      x,
      y,
      z,
      p,
    )
    s.scale.setScalar(size)
    return s
  }
  function sign(x, y, z, w, h, str, bg = '#231a14', ink = '#ffdeb1', p) {
    const map = draw(
      (c, W, H) => {
        c.fillStyle = bg
        c.fillRect(0, 0, W, H)
        c.strokeStyle = ink
        c.lineWidth = 5
        c.strokeRect(8, 8, W - 16, H - 16)
        c.fillStyle = ink
        c.textAlign = 'center'
        c.font = 'bold ' + Math.min(146, 800 / str.length) + 'px Georgia'
        c.fillText(str, W / 2, H * 0.69, 470)
      },
      512,
      192,
    )
    return shape(new T.PlaneGeometry(w, h), x, y, z, flat(0xffffff, map), p)
  }
  function bake() {
    bakeMeshes(fixed, scene)
  }
  return { scene, put, shape, box, tube, flat, light, glow, sign, bake }
}
function stone() {
  const map = draw((c) => {
    c.fillStyle = '#211f1e'
    c.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 10; j++)
      for (let i = -1; i < 5; i++) {
        let v = 70 + random() * 55
        c.fillStyle = 'rgb(' + v + ',' + v * 0.94 + ',' + v * 0.86 + ')'
        c.fillRect(i * 128 + (j % 2) * 64, j * 51.2 + 2, 125, 48)
      }
    for (let i = 0; i < 55000; i++) {
      c.fillStyle = i % 2 ? '#fff9dc1f' : '#00000033'
      c.fillRect(random() * 512, random() * 512, random() * 5, 2)
    }
  })
  map.repeat.set(2, 2)
  return finish(0xffffff, 0.72, map)
}
export function yard(visitor) {
  const { scene, put, shape, box, tube, flat, light, glow, sign, bake } =
    location(0x20374a, 0.049)
  const rock = stone(),
    beam = 0x382929,
    black = 0x14161c,
    gold = flat(0xffc57b),
    wood = finish(0xffffff, 0.62, timber()),
    cream = new T.MeshLambertMaterial({ map: paper })
  const sky = new T.HemisphereLight(0xb5d8ff, 0x49505d, 0.85)
  scene.add(sky)
  const sun = put(new T.DirectionalLight(0xfdb481, 1.18), 6.47, 4.41, -16.15)
  sun.target.position.set(0, 0, 8)
  scene.add(sun.target)
  Object.assign(sun.shadow.camera, {
    left: -16,
    right: 16,
    top: 10,
    bottom: -10,
    near: 0.5,
    far: 54,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 2
  sun.shadow.bias = -0.00019
  sun.shadow.normalBias = 0.026
  sun.shadow.autoUpdate = false
  sun.shadow.needsUpdate = true
  box(0, -0.19, 6, 60, 0.32, 48, 0x1d312a)
  box(0, -0.054, 13.34, 48, 0.1, 6.6, finish(0x27313b, 0.42))
  for (let x = -22; x <= 22; x += 3)
    box(x, 0.005, 15.3, 1.42, 0.012, 0.08, 0xb7b89f)
  for (let j = 0; j < 12; j++)
    box(0, -0.042, 2.87 + j * 0.61, 2.4, 0.11, 0.58, rock)
  // Distant silhouettes never come closer than the far side of the gate.
  const pine = (x, y, z, r, h, m, base) =>
    shape(
      // Close the far canopy at a point. The extra ring was just a few
      // centimetres across, but doubled the number of side triangles.
      new T.CylinderGeometry(
        base > 0.5 ? 0 : r,
        base,
        h,
        base < 0.25 ? 4 : 6,
        1,
        true,
      ),
      x,
      y,
      z,
      m,
    )
  for (let s of [-1, 1]) {
    for (let z = 3.4; z < 8.65; z += 0.54) {
      let x = s * (2.7 + random() * 1.1)
      for (let a = 0; a < 4; a++)
        pine(
          x,
          0.27,
          z,
          0.03,
          0.76 + random() * 0.56,
          0x344333,
          0.19,
        ).rotation.z = random() - 0.5
    }
    for (let n = 0; n < 37; n++) {
      let x = s * (18 + random() * 8),
        z = -7 + random() * 32,
        h = 4 + random() * 9
      pine(x, h * 0.3, z, 0.13, h * 0.6, beam, 0.35)
      for (let k = 0; k < 4; k++)
        pine(
          x,
          h * (0.43 + k * 0.14),
          z,
          0.01,
          h * 0.48,
          k % 2 ? 0x11282a : 0x142428,
          h * (0.21 - k * 0.029),
        )
    }
    for (let j = 0; j < 14; j++) {
      let x = 2 * j - 14,
        z = s > 0 ? 20 : -17,
        h = 8 + random() * 7
      pine(x, h * 0.44, z, 0.14, h * 0.9, black, 0.29)
      for (let k = 0; k < 4; k++)
        pine(
          x,
          h * (0.39 + 0.17 * k),
          z,
          0.04,
          h * 0.57,
          0x112326,
          h * (0.21 - k * 0.028),
        )
    }
  }
  // The bungalow and its wraparound timber verandah
  for (const side of [-1, 1]) {
    box(3.35 * side, 1.79, 0.045, 5.3, 3.58, 0.17, cream)
    box(3.35 * side, 0.44, 0.07, 5.3, 0.87, 0.22, rock)
  }
  box(0, 3.1, 0.045, 1.42, 0.88, 0.17, cream)
  // Upper storey, sash windows, eaves and lit landing.
  box(0, 5.11, -2.58, 12, 3.26, 5.2, cream)
  box(0, 3.7, 0.08, 12.18, 0.19, 0.28, wood)
  for (let x of [-4.4, -1.5, 1.5, 4.4]) {
    box(x, 5.12, 0.09, 1.74, 1.99, 0.18, beam)
    box(x, 5.12, 0.19, 1.53, 1.76, 0.05, flat(x === -1.5 ? 0xdb9758 : 0x344d64))
    for (let j of [-1, 0, 1])
      box(x + j * 0.4, 5.12, 0.24, 0.041, 1.78, 0.05, wood)
    for (let y of [4.23, 5.1, 6.01]) box(x, y, 0.24, 1.78, 0.074, 0.11, wood)
    box(x, 4.09, 0.22, 1.97, 0.131, 0.45, rock)
  }
  glow(-1.5, 5.12, 0.4, 2.74, 0xff9f56)

  for (let s of [-1, 1]) {
    box(3.13 * s, 7.63, -2.49, 7.1, 0.24, 6.84, beam).rotation.z = -s * 0.325
    for (let k = 0; k < 30; k++)
      box(
        3.13 * s,
        7.78,
        -5.82 + k * 0.227,
        7.12,
        0.07,
        0.07,
        0x382f2c,
      ).rotation.z = -s * 0.325
    for (let i = 0; i < 13; i++)
      box(
        s * (i * 0.46 + 0.23),
        6.81 + (12 - i) * 0.075,
        0.043,
        0.46,
        0.14 + (12 - i) * 0.15,
        0.09,
        wood,
      )
    for (let x of [1.94, 4.68]) {
      box(s * x, 1.84, 1.99, 0.17, 3.3, 0.17, wood)
      box(s * x, 0.59, 1.99, 0.33, 0.81, 0.33, rock)
      box(s * x, 3.07, 1.99, 0.115, 1.15, 0.1, beam).rotation.z = 0.83
    }
    let x = s * 3.22
    box(x, 1.96, 0.15, 2.05, 1.8, 0.16, beam)
    box(
      x,
      1.96,
      0.242,
      1.87,
      1.62,
      0.035,
      s === 1 ? flat(0xd18c56) : flat(0x446479),
    )
    for (let i = -2; i <= 2; i++)
      box(x + i * 0.463, 1.96, 0.28, 0.047, 1.72, 0.06, beam)
    for (let i of [1.11, 1.67, 2.27, 2.79])
      box(x, i, 0.28, 1.98, 0.058, 0.06, beam)
    for (let a of [-1, 1])
      for (let i = 0; i < 4; i++)
        tube(x + a * (0.6 + i * 0.08), 1.98, 0.32, 0.064, 1.63, 0x683735, 0.078)
    box(x, 1.12, 2.01, 2.63, 0.084, 0.11, beam)
    for (let i = -6; i <= 6; i++)
      box(x + i * 0.212, 0.71, 2.01, 0.056, 0.84, 0.06, wood)
    glow(x, 1.94, 0.42, 2.88, s === 1 ? 0xff9b49 : 0x689eba)
  }
  box(0, 0.126, 0.89, 10, 0.39, 2.45, wood)
  box(0, 0.06, 2.28, 3.8, 0.24, 0.37, rock)
  box(0, 0, 2.66, 3.8, 0.16, 0.39, rock)
  box(0, 3.57, 0.94, 10.45, 0.179, 3.14, beam).rotation.x = 0.19
  box(0, 3.24, 2.37, 10.44, 0.23, 0.14, wood)
  for (let x of [-0.713, 0.713]) box(x, 1.51, 0.134, 0.156, 2.46, 0.205, beam)
  box(0, 2.76, 0.134, 1.58, 0.19, 0.205, beam)
  const water = wetGround(scene)
  const spray = wheelSpray(scene)
  sign(1.18, 1.92, 0.22, 0.59, 0.29, 'No. 6')
  light(0, 2.87, 1.14, 0xffad5b, 7.4, 6.5)
  glow(0, 2.91, 1.24, 2.1, 0xff9940)
  tube(0, 3.08, 1.1, 0.13, 0.32, gold)
  tube(0, 3.28, 1.1, 0.095, 0.2, black, 0.28)
  for (let x = -4.75; x <= 4.8; x += 0.24)
    tube(
      x,
      3.05 + 0.064 * Math.cos(x * 3),
      2.41,
      0.019,
      0.27 + random() * 0.21,
      0xa25223,
      0.055,
    )
  // Drainpipes, trailing vines, a full water butt and two old veranda benches.
  for (const s of [-1, 1]) {
    tube(4.85 * s, 1.8, 2.26, 0.061, 3.15, black)
    for (const y of [0.52, 1.99, 3.06])
      tube(4.85 * s, y, 2.26, 0.072, 0.061, beam)
    box(3.42 * s, 0.7, 1.04, 1.78, 0.108, 0.48, wood)
    for (const j of [-1, 1])
      box(3.42 * s + j * 0.7, 0.505, 1.04, 0.097, 0.42, 0.4, beam)
    for (let j = 0; j < 3; j++)
      box(3.42 * s, 0.889 + j * 0.153, 0.813, 1.77, 0.094, 0.066, wood)
    for (let j = 0; j < 3; j++) {
      const x = (2.61 + j * 0.85) * s
      tube(x, 2.87, 2.223, 0.007, 0.73, black)
      tube(x, 2.396, 2.223, 0.176, 0.229, 0x763b2c, 0.088)
      for (let n = 0; n < 16; n++) {
        const u = n * 2.39
        const f = pine(
          x + 0.151 * Math.cos(u),
          2.455 + 0.077 * Math.sin(n),
          2.22 + 0.151 * Math.sin(u),
          0.007,
          0.27,
          n % 2 ? 0x40552d : 0x253e2c,
          0.047,
        )
        f.rotation.z = Math.cos(u) * 1.45
      }
    }
    for (let j = 0; j < 60; j++) {
      const z = 3.11 + random() * 5.33,
        a = s * (1.25 + random() * 1.56)
      const h = random() * 0.257
      for (let n = 0; n < 4; n++) {
        const g = shape(
          new T.ConeGeometry(0.034, 0.13 + h, 3, 1, true),
          a,
          0.047 + h * 0.35,
          z,
          j % 2 ? 0x23392b : 0x425432,
        )
        g.rotation.z = n * 0.46 - 0.72
        g.rotation.y = j * 0.31
      }
      if (j % 7 === 0)
        shape(
          new T.SphereGeometry(0.112 + random() * 0.1, 6, 4),
          a,
          0.01,
          z,
          0x404748,
        ).scale.y = 0.63
    }
    for (let j = 0; j < 2; j++) {
      const z = 4.32 + 3.65 * j
      tube(1.48 * s, 0.27, z, 0.042, 0.51, black)
      tube(1.48 * s, 0.568, z, 0.071, 0.16, gold)
      tube(1.48 * s, 0.684, z, 0.015, 0.1, black, 0.126)
      glow(s * 1.48, 0.55, z, 0.97, 0xffa34c).material.opacity = 0.25
    }
  }
  tube(-4.93, 0.55, 2.95, 0.408, 1.13, 0x465555, 0.366)
  for (const y of [0.24, 0.83, 1.081]) tube(-4.93, y, 2.95, 0.42, 0.053, black)
  tube(-4.93, 1.12, 2.95, 0.388, 0.012, 0x93b1be)
  // Stone niche for the loan token. A wind shield guards the flame.
  const ax = 3.41,
    az = 5.58
  box(ax, 0.41, az, 0.62, 0.83, 0.76, rock)
  box(ax, 0.89, az, 0.82, 0.14, 0.93, beam)
  for (const s of [-1, 1]) {
    box(ax + 0.019, 1.25, az + s * 0.388, 0.55, 0.65, 0.071, wood)
    box(ax, 1.64, az + s * 0.25, 0.93, 0.093, 0.59, 0x813b25).rotation.x =
      s * 0.38
  }
  tube(ax, 1.04, az, 0.123, 0.145, 0xc99152, 0.06)
  tube(ax, 1.16, az, 0.018, 0.093, gold, 0.046)
  glow(ax - 0.069, 1.2, az, 0.8, 0xff8332)
  light(ax - 0.36, 1.33, az, 0xfb8539, 1.28, 3)
  for (let i = 0; i < 12; i++) {
    let u = (2 * pi * i) / 12
    tube(
      ax + 0.195 * Math.sin(u),
      0.989,
      az + 0.238 * Math.cos(u),
      0.038,
      0.053,
      i % 2 ? 0xf18425 : 0xc64212,
    )
  }
  box(2.08, 1.29, 8.778, 0.56, 0.059, 0.042, black)
  box(2.08, 1.14, 8.75, 0.11, 0.228, 0.029, 0xb04127)
  glow(-4.91, 1.2, 2.93, 1.05, 0x7da9ec).material.opacity = 0.22
  // A neighbour's house across the road.
  for (const centre of [-5.6, 5.1]) {
    box(centre, 2.45, 18.81, 7.4, 4.98, 1.6, 0x322f37)
    box(centre, 5.06, 18.57, 7.72, 0.2, 2.3, beam)
    for (const y of [1.53, 3.78])
      for (let n = -1; n <= 1; n++) {
        let a = centre + n * 2.24
        box(a, y, 17.94, 1.27, 1.48, 0.12, black)
        box(
          a,
          y,
          17.86,
          1.12,
          1.33,
          0.06,
          y > 2 && n !== 1 ? flat(0xba7954) : flat(0x293b50),
        )
        box(a, y, 17.78, 0.05, 1.36, 0.05, black)
        box(a, y, 17.78, 1.2, 0.05, 0.05, black)
      }
  }
  const upper = box(-3.22, 1.96, 0.265, 1.86, 1.62, 0.02, flat(0xd78b47), scene)
  // The enclosure turns at both gate ends. Each bay shares its end
  // pier with the next run. Keep the centre clear for the swinging leaves.
  function pier(x, z) {
    box(x, 0.97, z, 0.43, 2.02, 0.43, rock)
    box(x, 2, z, 0.54, 0.105, 0.54, beam)
    box(x, 2.09, z, 0.44, 0.09, 0.44, rock)
  }
  for (const side of [-1, 1]) {
    const end = side * 8.34
    // Render the returns of the house even when seen from the street.
    box(side * 5.92, 1.72, -2.54, 0.17, 3.54, 5.23, cream)
    box(side * 5.92, 0.42, -2.54, 0.23, 0.92, 5.23, rock)
    for (let j = 0; j < 5; j++) {
      const front = 9 - 3.3 * j,
        mid = front - 1.65
      pier(end, front)
      box(end, 0.56, mid, 0.34, 1.2, 3.32, rock)
      box(end, 1.17, mid, 0.4, 0.087, 3.33, beam)
      box(end, 1.67, mid, 0.085, 0.072, 3.33, black)
      for (let i = 1; i < 15; i++)
        box(end, 1.51, front - 0.22 * i, 0.044, 0.72, 0.044, black)
    }
    pier(end, -7.5)
    pier(side * 4.81, 9)
    // Low garden retaining walls along the two planting beds.
    for (let j = 0; j < 5; j++) {
      const mid = 3.87 + j
      if (side > 0 && j === 2) continue
      box(side * 3.98, 0.18, mid, 0.26, 0.4, 1, rock)
      box(side * 3.98, 0.41, mid, 0.34, 0.068, 1, beam)
    }
    for (let i = 0; i < 20; i++) {
      const y = 0.49 + 0.29 * Math.sin(i * 0.9)
      shape(
        new T.SphereGeometry(0.57, 6, 4),
        side * (4.6 + 0.21 * Math.cos(i)),
        y,
        3.9 + i * 0.23,
        i % 2 ? 0x223b2c : 0x192f29,
      )
    }
    // Evergreen silhouettes break the flat line beyond the side returns.
    for (let j = 0; j < 6; j++) {
      let a = side * (9.4 + (j % 2) * 1.7),
        b = 8 - j * 2.67
      pine(a, 1.63, b, 0.14, 3.34, beam, 0.25)
      for (let k = 0; k < 3; k++)
        pine(
          a,
          3.44 + k * 1.25,
          b,
          0.07,
          3.5 + 0.24 * j,
          0x162928,
          1.87 - 0.29 * k,
        )
    }
  }
  for (let i = 0; i < 5; i++) {
    box(-6.672 + 3.336 * i, 0.93, -7.5, 3.35, 1.92, 0.34, rock)
    box(-6.672 + 3.336 * i, 1.92, -7.5, 3.36, 0.09, 0.4, beam)
    if (i) pier(-8.34 + 3.336 * i, -7.5)
  }
  box(0, 1.72, -5.13, 12, 3.53, 0.15, cream)
  // Iron gate, postal box and roadside lamp
  const leaves = []
  for (let s of [-1, 1]) {
    box(s * 4.81, 0.51, 9, 7.1, 1.05, 0.35, rock)
    for (let j = 0; j < 32; j++)
      box(s * (1.44 + j * 0.22), 1.31, 9, 0.046, 0.83, 0.046, black)
    box(s * 4.81, 1.05, 9, 7.1, 0.08, 0.39, beam)
    box(s * 4.81, 1.53, 9, 7.15, 0.066, 0.086, black)
    box(s * 1.39, 1.02, 9, 0.39, 2.1, 0.48, rock)
    box(s * 1.39, 2.07, 9, 0.51, 0.11, 0.59, beam)
    const hinge = put(new T.Group(), s * 1.2, 0, 9)
    leaves.push(hinge)
    for (let i = 0; i < 7; i++) {
      let x = -s * (0.095 + i * 0.166),
        h = 1.44 + 0.05 * i
      tube(x, h / 2 + 0.09, 0, 0.027, h, black, 0.027, hinge)
      tube(x, h + 0.09, 0, 0.002, 0.145, black, 0.061, hinge)
    }
    for (let y of [0.27, 1.25])
      box(-s * 0.585, y, 0, 1.17, 0.065, 0.08, beam, hinge)
  }
  box(2.08, 1.21, 9.19, 0.79, 0.58, 0.25, 0x8c3025)
  sign(2.08, 1.22, 9.325, 0.71, 0.31, 'NIGHT KITCHEN', '#d5be8c', '#421c13')
  tube(-2.87, 2.42, 9.62, 0.074, 4.91, black)
  box(-2.46, 4.86, 9.62, 1.01, 0.063, 0.08, black)
  tube(-2.04, 4.68, 9.62, 0.16, 0.34, gold)
  tube(-2.04, 4.88, 9.62, 0.081, 0.26, black, 0.34)
  glow(-2.04, 4.66, 9.62, 3.58, 0xffb55e)
  light(-2.04, 4.36, 9.72, 0xffb574, 17, 10)
  for (let i = 0; i < 3; i++) {
    const wire = new T.CatmullRomCurve3([
      new T.Vector3(-14, 6, 9 + i * 0.28),
      new T.Vector3(-8, 4.14, 9 + i * 0.28),
      new T.Vector3(-2.86, 4.78, 9 + i * 0.28),
      new T.Vector3(6, 3.96, 9 + i * 0.28),
      new T.Vector3(16, 6.44, 9 + i * 0.28),
    ])
    shape(new T.TubeGeometry(wire, 26, 0.016, 4, false), 0, 0, 0, black)
  }
  const car = put(new T.Group(), -3.53, 0, 12.52)
  const { chrome, tire, paint, glass, headlights } = carFinish(car)
  box(0, 0.58, 0, 4.27, 0.68, 1.7, paint, car)
  box(2.16, 0.39, 0, 0.154, 0.122, 1.76, chrome, car)
  box(-2.16, 0.39, 0, 0.154, 0.122, 1.76, chrome, car)
  for (let s of [-1, 1]) {
    box(-2.158, 0.644, s * 0.58, 0.07, 0.22, 0.368, flat(0xffe9bc), car)
    box(1.308, 1.203, s * 0.36, 0.029, 0.455, 0.638, glass, car)
  }
  box(0.11, 1.15, 0, 2.36, 0.69, 1.59, glass, car)
  box(0.11, 1.55, 0, 2.57, 0.115, 1.78, paint, car)
  box(0, 1.71, 0, 0.67, 0.23, 0.33, gold, car)
  for (let s of [-1, 1]) {
    for (let j of [-1, 1]) {
      tube(s * 1.37, 0.384, j * 0.83, 0.368, 0.2, tire, 0.368, car).rotation.x =
        pi / 2
      tube(
        s * 1.37,
        0.384,
        j * 0.943,
        0.2,
        0.042,
        chrome,
        0.2,
        car,
      ).rotation.x = pi / 2
      box(0.1 + s * 1.17, 1.19, j * 0.78, 0.095, 0.65, 0.069, 0xbcae89, car)
    }
    box(0.08, 1.19, s * 0.8, 0.085, 0.62, 0.054, 0xbcae89, car)
    box(2.14, 0.653, s * 0.62, 0.086, 0.244, 0.35, flat(0xff270e), car)
    glow(2.23, 0.653, s * 0.62, 1.37, 0xff2205, car)
  }
  const body = new T.Group()
  for (const child of [...car.children])
    if (child.isMesh && !child.material.transparent) body.add(child)
  bakeMeshes(body, car)
  const tails = light(-0.28, 0.66, 12.5, 0xff1b06, 3, 3)
  const guard = buildVisitor(false, true)
  const watchers = [-1, 1, 0].map((s) => {
    let a = guard.clone()
    scene.add(a)
    a.position.set(s * 1.91, 0, 10.46 + Math.abs(s) * 0.73)
    a.rotation.y = pi
    a.visible = false
    return a
  })
  const drops = new Float32Array(6 * 2400)
  for (let i = 0; i < drops.length; i += 6) {
    drops[i] = random() * 18 - 9
    drops[i + 1] = random() * 8
    drops[i + 2] = 2.55 + random() * 15
    drops[i + 3] = drops[i] + 0.024
    drops[i + 4] = drops[i + 1] + 0.158
    drops[i + 5] = drops[i + 2]
  }
  const showers = rainField(drops, 0, 8, 7, (i) => (i + 1) % 4, 0xc5e2ff, 0.26)
  scene.add(showers.lines)
  bake()
  for (const o of leaves) bakeMeshes(o)
  scene.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.transparent ||
      o.material.isMeshBasicMaterial ||
      o.material.isShaderMaterial
    )
      return
    o.receiveShadow = true
    o.castShadow = o.geometry.type !== 'PlaneGeometry'
  })
  let angle = 0,
    watchTime = 0,
    stalkX = -1.39,
    shadowStamp = ''
  return {
    scene,

    car,
    sun,
    headlights,
    update(dt, age, open, storm, cctv, state = {}) {
      upper.visible = state.watching === 3
      spray(state.escape ? 0 : age)
      // Auto retains wet pavement highlights and rain ripples. Only High
      // re-renders the entire world from a mirrored camera.
      water(dt, !cctv && !!state.detail && !state.portal)
      const size = state.detail ? 2048 : 1024
      if (sun.shadow.mapSize.x !== size && !cctv) {
        sun.shadow.mapSize.set(size, size)
        sun.shadow.map?.dispose()
        sun.shadow.map = null
        sun.shadow.needsUpdate = true
      }
      showers.step(dt)
      angle = Math.min(1.55, angle + dt * 2.5)
      if (!open) angle = 0
      leaves[0].rotation.y = angle
      leaves[1].rotation.y = -angle
      sky.intensity = 0.56 + storm * 2.6
      const key = [
        Math.round(angle * 12),
        state.detail ? Math.min(64, Math.floor(age * 8)) : 0,
        state.escape,
        state.watching,
        cctv,
        state.shadow,
      ].join('/')
      if (car.userData.dynamicShadow !== !!state.detail) {
        car.userData.dynamicShadow = !!state.detail
        for (const rig of [car, ...watchers])
          rig.traverse((o) => {
            if (
              o.isMesh &&
              !o.material.transparent &&
              !o.material.isMeshBasicMaterial
            )
              o.castShadow = !!state.detail
          })
        shadowStamp = ''
      }
      if (key !== shadowStamp) {
        sun.shadow.needsUpdate = true
        shadowStamp = key
      }
      car.position.x =
        -3.53 - Math.min(28, 0.84 * Math.pow(Math.max(0, age - 0.65), 2))
      car.visible = age < 7 || !!state.escape
      if (state.escape) car.position.x = -3.53
      tails.position.x = car.position.x + 2.25
      tails.intensity = car.visible ? 3 : 0
      if (state.watching && !cctv) watchTime += dt
      watchers.forEach((o, i) => {
        o.visible = cctv || i < state.watching
        if (!o.visible) return
        const behind = state.viewerX || 0
        let pace = 0
        if (i === 0) {
          // At first the pillar hides him. He shadows the player along
          // the far pavement only when their back is turned.
          const dx = stalkX - behind,
            dz = 9.86 - (state.viewerZ || 0)
          const watching =
            -(dx * Math.sin(state.viewYaw) + dz * Math.cos(state.viewYaw)) >
            0.72 * Math.hypot(dx, dz)
          const target =
            watchTime < 1.25
              ? -1.39
              : watchTime < 3.3
                ? -0.68
                : watching
                  ? stalkX
                  : Math.min(-0.56, Math.max(-4.8, behind - 0.68))
          const move = Math.max(
            -dt * 1.08,
            Math.min(dt * 1.08, target - stalkX),
          )
          if (!cctv) {
            stalkX += move
            pace = Math.abs(move) / Math.max(0.001, dt)
            if (animateVisitor(o, dt, watchTime, pace, 0, 0.12) && state.onFoot)
              state.onFoot(stalkX, 9.86, 'gravel', 1.08)
          }
          o.position.set(
            cctv
              ? -1.52 - 0.89 * smooth((state.signalTime - 0.38) / 1.65)
              : stalkX,
            0,
            9.86,
          )
        } else {
          o.position.set(i === 1 ? 3.52 : 0.46, 0, i === 1 ? 10.65 : 11.37)
        }
        const goal = Math.atan2(
          (cctv ? -2.3 : behind) - o.position.x,
          (cctv ? 4.65 : state.viewerZ || 0) - o.position.z,
        )
        const delta = goal - o.rotation.y
        o.rotation.y +=
          Math.atan2(Math.sin(delta), Math.cos(delta)) *
          (1 - Math.exp(-dt * 4.2))
        if (i || cctv)
          animateVisitor(
            o,
            dt,
            watchTime + i,
            0,
            cctv
              ? -0.55 * (1 - smooth(state.signalTime / 1.6))
              : 0.08 * Math.sin(watchTime),
            0.08 * i,
          )
      })
    },
  }
}
export function cellar(visitor) {
  const { scene, box, tube, flat, light, glow, sign, shape, bake } = location(
    0x100e12,
    0.085,
  )
  const utensils = {}
  const rock = stone(),
    iron = 0x352821,
    wood = new T.MeshLambertMaterial({ map: timber() })
  scene.add(new T.HemisphereLight(0x97bce3, 0x8d4b28, 0.49))
  box(0, -0.12, 0, 7.8, 0.24, 8.6, rock)
  for (let s of [-1, 1]) {
    box(3.79 * s, 1.73, 0, 0.32, 3.6, 8.62, rock)
    box(2.44 * s, 1.7, 3.28, 2.61, 3.5, 0.25, rock)
    box(1.23 * s, 2.31, 5, 0.18, 4.82, 4.15, rock)
    for (let z = -4; z < 3; z += 1.74)
      box(3.44 * s, 1.71, z, 0.22, 3.52, 0.28, wood)
    tube(3.24 * s, 2.76, -0.44, 0.086, 6.88, iron).rotation.x = Math.PI / 2
    for (let j = 0; j < 3; j++) {
      box(3.36 * s, 0.64 + j * 0.71, 0.56, 0.49, 0.068, 2.98, wood)
      for (let i = 0; i < 8; i++) {
        let x = 3.38 * s,
          z = -0.67 + i * 0.355,
          y = 0.83 + j * 0.71
        if (j === 1 && i >= 2 && i <= 6) {
          if (s === 1) {
            if (i % 2) continue
            // Facing east the plate is on the left, bowl on the right.
            const r = i === 4 ? 0.077 : 0.16,
              h = i === 2 ? 0.038 : i === 4 ? 0.21 : 0.134
            const dish = new T.Group()
            scene.add(dish)
            dish.position.set(x, 1.387, z)
            utensils[['Plate', 'Cup', 'Bowl'][i / 2 - 1]] = dish
            tube(0, h / 2, 0, r, h, 0xb4975b, i === 6 ? 0.084 : r, dish)
            tube(0, h + 0.001, 0, r * 0.88, 0.005, 0x503929, r * 0.88, dish)
            if (i === 4)
              shape(
                new T.TorusGeometry(0.049, 0.01, 6, 14),
                0,
                0.112,
                0.088,
                0xb4975b,
                dish,
              ).rotation.y = pi / 2
            bakeMeshes(dish)
            sign(
              3.095,
              1.283,
              z,
              0.414,
              0.122,
              ['PLATE', 'CUP', 'BOWL'][i / 2 - 1],
            ).rotation.y = -pi / 2
            continue
          }
          if (i !== 3 && i !== 5) continue
          sign(
            -3.205,
            y,
            z,
            0.3,
            0.146,
            i === 3 ? 'KA' : 'NI',
            '#ead8aa',
            '#3a110b',
          ).rotation.y = pi / 2
          tube(x, y + 0.2, z, 0.072, 0.048, 0xc59344)
        }
        tube(x, y, z, 0.135, 0.32, i % 3 ? 0x60524a : 0x887045)
        tube(x, y + 0.163, z, 0.141, 0.051, iron)
        tube(x, y, z, 0.138, 0.096, 0xb8a07d)
      }
    }
  }
  box(0, 1.7, -4.24, 7.66, 3.5, 0.23, rock)
  box(0, 3.55, -0.4, 7.6, 0.16, 7.57, rock)
  for (let i = 0; i < 13; i++)
    box(0, (i + 0.5) * 0.14 - 0.09, 3.15 + i * 0.303, 2.25, 0.18, 0.312, wood)
  box(0, 3, 7, 2.4, 4.2, 0.18, wood)
  sign(0, 3.22, 6.89, 0.72, 0.24, 'KITCHEN').rotation.y = Math.PI
  light(0, 3.28, 5.94, 0x799fcc, 4.7, 6.3)
  const ring = draw((c) => {
    c.strokeStyle = '#da6338'
    c.lineWidth = 5
    c.translate(256, 256)
    for (let r of [115, 177, 226, 239]) {
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      c.stroke()
    }
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6)
      c.beginPath()
      c.moveTo(-41, 108)
      c.lineTo(0, 224)
      c.lineTo(41, 108)
      c.stroke()
    }
  })
  const symbol = new T.MeshBasicMaterial({
    map: ring,
    transparent: true,
    opacity: 0.67,
    depthWrite: false,
  })
  shape(new T.PlaneGeometry(5.4, 5.4), 0, 0.024, -0.4, symbol).rotation.x =
    -Math.PI / 2
  shape(new T.PlaneGeometry(2.35, 2.35), 0, 1.96, -4.098, symbol)
  const lamps = sequence.map((k, i) => {
    let [x, , z] = cellarTargets[k]
    tube(x, 0.446, z, 0.38, 0.88, iron, 0.46)
    tube(x, 0.93, z, 0.46, 0.12, wood)
    tube(x, 1.035, z, 0.315, 0.086, 0xe5d1a3, 0.233)
    tube(x, 1.238, z, 0.059, 0.343, 0xd2bf89)
    const flame = tube(x, 1.477, z, 0.003, 0.143, flat(0xffef9e), 0.035, scene)
    const halo = glow(x, 1.5, z, 1.28, 0xff8d23),
      lamp = light(x, 1.57, z, 0xff8e38, 3, 4.67)
    const plaque = sign(x, 0.737, z + 0.423, 0.686, 0.233, k.toUpperCase())
    if (x !== 0) {
      plaque.rotation.y = -Math.sign(x) * 0.65
      plaque.position.x -= Math.sign(x) * 0.247
      plaque.position.z -= 0.066
    }
    return { flame, halo, lamp }
  })
  box(0, 0.41, 0.05, 1.43, 0.81, 0.86, wood)
  box(0, 0.833, 0.05, 1.53, 0.08, 0.94, iron)
  for (let s of [-1, 1]) {
    box(s * 0.214, 0.89, 0.03, 0.428, 0.083, 0.57, 0xe9d0a1).rotation.z =
      s * 0.078
    for (let i = 0; i < 12; i++)
      box(
        s * 0.215,
        0.935,
        -0.162 + i * 0.032,
        0.315,
        0.005,
        0.011,
        i === 6 ? 0x841d0c : 0x57443a,
      ).rotation.z = s * 0.078
  }
  sign(0, 0.616, 0.489, 1.17, 0.34, 'RETURNS   /   1989')
  const overhead = light(0, 2.37, 0.05, 0xd78850, 1.76, 4.42)
  tube(0, 3.04, 0.05, 0.021, 0.94, iron)
  tube(0, 2.64, 0.05, 0.09, 0.19, iron, 0.22)
  tube(0, 2.51, 0.05, 0.062, 0.12, flat(0xffbf87))
  const figures = [-1, 1].map((s) => {
    const f = visitor.clone()
    f.position.set(s * 1.59, 0, -3.45)
    scene.add(f)
    return f
  })
  bake()
  return {
    scene,
    strike(name) {
      utensils[name].userData.ring = 0.32
    },
    update(t, count, watching, dt = 0) {
      for (const k in utensils) {
        const o = utensils[k]
        const left = (o.userData.ring = Math.max(
          0,
          (o.userData.ring || 0) - dt,
        ))
        o.rotation.z = left * 0.26 * Math.sin(57 * left)
        o.position.y = 1.387 + 0.017 * left
      }
      lamps.forEach(({ flame, halo, lamp }, i) => {
        flame.visible = halo.visible = i >= count
        lamp.intensity = flame.visible ? 3 + Math.sin(15 * t + i) * 0.2 : 0
      })
      overhead.intensity = count === 3 ? 4.3 : 1.66 + 0.14 * Math.cos(t * 23)
      figures.forEach((f, i) => {
        f.visible = watching || count > i
        const target = watching ? -3.5 : -3.5 + count * 0.56
        const before = f.position.z
        f.position.z =
          watching || !f.visible
            ? target
            : T.MathUtils.damp(before, target, 2.65, dt)
        if (f.visible) {
          f.rotation.y = i ? -0.4 : 0.4
          animateVisitor(
            f,
            dt,
            t + i,
            watching
              ? 0
              : Math.abs(before - f.position.z) / Math.max(0.001, dt),
            0.15 * Math.sin(t * 1.3 + i),
            0.14 * count,
          )
        }
      })
    },
  }
}
