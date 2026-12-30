import { windowPulse } from './lane.js'
import { smooth } from './watch.js'
import * as T from 'three'
import { draw } from './surfaces'
import { bakeMeshes } from './batch'
import { rainField } from './rain'

// A separate exposure for the walk down from the taxi rank.
export function bazaar() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(68, 1, 0.018, 73)
  scene.background = new T.Color(0x303851)
  scene.fog = new T.FogExp2(0x293953, 0.058)
  scene.add(cam, new T.HemisphereLight(0x9bc4ff, 0x514268, 0.55))
  let seed = 77
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const group = (parent = scene, x = 0, y = 0, z = 0) => {
    let g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  const street = group(),
    store = group(),
    stairs = group()
  let fixed = street
  const cube = new T.BoxGeometry(),
    plane = new T.PlaneGeometry(),
    ball = new T.SphereGeometry(1, 14, 10),
    smallBall = new T.SphereGeometry(1, 8, 6),
    pipe = new T.CylinderGeometry(1, 1, 1, 24)
  const lit = (color, map = null) => new T.MeshBasicMaterial({ color, map })
  const paint = (color, map = null) => new T.MeshLambertMaterial({ color, map })
  const palette = new Map()
  function mesh(g, shape, x, y, z, w, h, d, m) {
    if (typeof m === 'number') {
      if (!palette.has(m)) palette.set(m, paint(m))
      m = palette.get(m)
    }
    let o = new T.Mesh(shape, m)
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    g.add(o)
    return o
  }
  const box = (g, ...args) => mesh(g, cube, ...args)
  const oval = (g, x, y, z, w, h, d, m) =>
    mesh(g, Math.max(w, h, d) < 0.065 ? smallBall : ball, x, y, z, w, h, d, m)
  const panel = (g, x, y, z, w, h, m, rot = 0) => {
    let o = mesh(g, plane, x, y, z, w, h, 1, m)
    o.rotation.y = rot
    return o
  }
  const cylinder = (g, x, y, z, r, h, m) => mesh(g, pipe, x, y, z, r, h, r, m)
  const glow = draw((c) => {
    let grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let [p, a] of [
      [0, 1],
      [0.08, 0.59],
      [0.35, 0.17],
      [1, 0],
    ])
      grad.addColorStop(p, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
  }, 128)
  function halo(x, y, z, w, h, color, opacity) {
    let s = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        color,
        opacity,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    )
    fixed.add(s)
    s.position.set(x, y, z)
    s.scale.set(w, h, 1)
  }
  function light(x, y, z, color, p, r) {
    let l = new T.PointLight(color, p, r, 1.6)
    scene.add(l)
    l.position.set(x, y, z)
    return l
  }
  const sign = (label, small, bg, fg) =>
    lit(
      0xffffff,
      draw(
        (c) => {
          c.fillStyle = '#' + bg.toString(16).padStart(6, '0')
          c.fillRect(0, 0, 512, 128)
          c.strokeStyle = fg
          c.lineWidth = 3
          c.strokeRect(5, 5, 502, 118)
          c.fillStyle = fg
          c.textAlign = 'center'
          c.font = 'bold 65px sans-serif'
          c.fillText(label, 256, 74, 482)
          c.font = 'bold 24px monospace'
          c.fillText(small, 256, 110, 475)
          for (let i = 0; i < 800; i++) {
            c.fillStyle = '#210a052f'
            c.fillRect(rnd() * 512, rnd() * 128, rnd() * 4, 3)
          }
        },
        512,
        128,
      ),
    )
  const cement = draw((c) => {
    c.fillStyle = '#bbb9af'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = i % 2 ? '#171c3017' : '#ffffec13'
      c.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 4, rnd() * 6)
    }
    for (let i = 0; i < 150; i++) {
      c.fillStyle = '#29232a12'
      c.fillRect(rnd() * 256, 0, 1 + rnd() * 4, 130 * rnd())
    }
  }, 256)
  const wall = paint(0x585566, cement),
    stone = paint(0x353344, cement),
    metal = 0x1b1d28
  // Wet streaks under the lamps are baked into the road, with broken edges.
  const road = draw(
    (c, w, h) => {
      c.fillStyle = '#17192a'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 34000; i++) {
        c.fillStyle = i % 2 ? '#06041255' : '#787d9940'
        c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 7, 1 + rnd() * 3)
      }
      for (let [x, y, tint, width] of [
        [0.26, 0.15, '185,231,244', 0.35],
        [0.73, 0.24, '255,145,57', 0.09],
        [0.25, 0.63, '255,157,69', 0.1],
        [0.87, 0.74, '242,61,46', 0.075],
      ]) {
        for (let i = 0; i < 4200; i++) {
          let f = rnd(),
            a = (rnd() + rnd() + rnd() - 1.5) * width,
            b = (y + f * 0.39) * h
          c.fillStyle = 'rgba(' + tint + ',' + 0.29 * (1 - f) ** 2 + ')'
          c.fillRect((x + a) * w, b, 1 + rnd() * 17, 1 + rnd() * 2)
        }
      }
      for (let a of [26, 479]) {
        c.fillStyle = '#9997a042'
        c.fillRect(a, 0, 4, h)
      }
    },
    512,
    1536,
  )
  panel(fixed, 0, 0, 6, 8, 18, lit(0xffffff, road)).rotation.x = -Math.PI / 2
  const pane = lit(0x090e19),
    warm = lit(0xc4895d),
    blue = lit(0x6c8aab)
  function facade(x, y, z, rot, floors = 5) {
    const g = group(fixed, x, y, z)
    g.rotation.y = rot
    box(
      g,
      0,
      floors * 1.45,
      -2,
      5.96,
      floors * 2.9,
      4,
      rnd() < 0.4 ? stone : wall,
    )
    box(g, 0, floors * 2.9, -1, 6.22, 0.2, 2.6, metal)
    cylinder(g, 1, floors * 2.9 + 0.81, -1, 0.7, 1.61, metal)
    for (let j = 0; j < floors; j++) {
      let a = j * 2.9
      box(g, 0, a + 0.03, 0.06, 6.1, 0.13, 0.27, metal)
      for (let dx of [-1.48, 1.48]) {
        let m = rnd() < 0.23 ? (rnd() < 0.7 ? warm : blue) : pane
        box(g, dx, a + 1.44, 0.04, 1.57, 1.44, 0.1, metal)
        panel(g, dx, a + 1.44, 0.099, 1.43, 1.31, m)
        box(g, dx, a + 1.44, 0.11, 0.065, 1.36, 0.055, metal)
        box(g, dx, a + 1.71, 0.11, 1.47, 0.05, 0.04, metal)
        if (m !== pane)
          box(g, dx + 0.47, a + 1.43, 0.12, 0.36, 1.33, 0.03, 0x524256)
      }
      if (j % 2 === 1) {
        box(g, 0, a + 0.19, 0.39, 5.3, 0.14, 0.83, stone)
        for (let k = -8; k <= 8; k++)
          box(g, k * 0.32, a + 0.69, 0.78, 0.035, 0.96, 0.036, metal)
        box(g, 0, a + 1.16, 0.78, 5.22, 0.05, 0.05, metal)
      }
    }
    cylinder(g, -2.71, floors * 1.45, 0.16, 0.073, 2.9 * floors, metal)
    return g
  }
  const ad = sign('ROOMS', 'VACANCY   •   21907', 0x442934, '#ca8d78')
  for (let s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      let z = 6 * j,
        g = facade(s * 4, 0, z, (-s * Math.PI) / 2, 4 + Math.floor(rnd() * 4))
      if ((j + s) % 2 === 0 || (s === -1 && j === 0)) {
        box(g, 0, 1.23, 0.2, 4.95, 2.5, 0.24, 0x292734)
        for (let k = 0; k < 21; k++)
          box(g, 0, k * 0.11 + 0.13, 0.35, 4.85, 0.029, 0.075, 0x53535e)
        panel(g, 0.76, 1.46, 0.41, 1.24, 0.41, ad)
      }
      box(g, 0, 0.055, 0.38, 6, 0.11, 0.77, stone)
      for (let k = 0; k < 6; k++)
        box(g, k - 2.5, 0.117, 0.4, 0.989, 0.022, 0.72, wall)
      if (j === 1 || j === 2) {
        box(g, 2.1, 0.38, 0.55, 0.87, 0.58, 0.7, metal)
        box(g, 2.1, 0.69, 0.55, 0.93, 0.078, 0.75, 0x42434c)
      }
    }
  }
  facade(-2, 2.98, -3, 0, 5)
  facade(4, 3.1, -3, 0, 6)
  facade(0, 0, 15, Math.PI)
  const wirePoints = []
  for (let z of [-2, 4, 9, 13])
    for (let j = 0; j < 4; j++) {
      let y = 5.75 + j * 0.43 + rnd(),
        sag = 0.45 + rnd() * 1.1
      for (let i = 0; i < 14; i++)
        for (let k of [i, i + 1]) {
          let u = k / 14
          wirePoints.push(
            -4 + 8 * u,
            y - sag * 4 * u * (1 - u),
            z + u * 1.3 + j * 0.29,
          )
        }
    }
  let wires = new T.BufferGeometry()
  wires.setAttribute('position', new T.Float32BufferAttribute(wirePoints, 3))
  const cables = new T.LineSegments(
    wires,
    new T.LineBasicMaterial({ color: 0x070811 }),
  )
  for (let [s, z] of [
    [1, 1],
    [-1, 9],
  ]) {
    cylinder(fixed, 3.17 * s, 2.1, z, 0.056, 4.2, metal)
    box(fixed, 2.64 * s, 4.13, z, 1.2, 0.09, 0.1, metal)
    box(fixed, 2.05 * s, 4.05, z, 0.63, 0.16, 0.34, metal)
    box(fixed, 2.05 * s, 3.95, z, 0.56, 0.05, 0.29, lit(0xffeaac))
    halo(2.05 * s, 3.9, z, 5, 4, 0xff982c, 0.68)
    halo(2.05 * s, 2.43, z, 3, 7, 0xff9847, 0.19)
    light(2.05 * s, 3.74, z, 0xffa353, 12, 7.1)
  }
  fixed = store
  // The kirana counter opens directly onto the pavement.
  box(fixed, -1.5, 1.5, -7.41, 5, 3, 0.19, 0x98b59f)
  for (let x of [-3.94, 0.91])
    box(fixed, x, 1.5, -5.12, 0.18, 3, 4.55, 0xa7bdb9)
  box(fixed, -1.5, 2.76, -2.55, 4.97, 0.71, 0.97, 0x2a2b31)
  box(fixed, -1.5, 2.94, -5, 5, 0.13, 4.9, 0x5f7271)
  // Faded paper rate card, biscuit tins, glass bottles and the brass bell.
  panel(
    fixed,
    -1.48,
    2.36,
    -6.84,
    2.26,
    0.47,
    sign('SANTRA', '2 FOR Rs 18   /   ASK FOR ICE', 0x9d2a18, '#e8c786'),
  )
  for (let x of [-3.61, 0.53]) {
    for (let i = 0; i < 9; i++) {
      let g = group(fixed, x, 1.84 - i * 0.144, -3.2)
      g.rotation.y = 0.26
      g.rotation.z = Math.sin(i) * 0.11
      box(
        g,
        0,
        0,
        0,
        0.168,
        0.163,
        0.021,
        i % 3 === 0 ? 0xb09c21 : i % 3 === 1 ? 0x9a1731 : 0x256e3b,
      )
      box(g, 0, 0, 0.012, 0.115, 0.041, 0.009, 0xf1ddaa)
    }
  }
  for (let i = 0; i < 4; i++) {
    let x = -2.35 + i * 0.155
    cylinder(fixed, x, 1.122, -5.76, 0.054, 0.226, 0x265846)
    cylinder(fixed, x, 1.27, -5.76, 0.023, 0.086, 0x3d6652)
    cylinder(fixed, x, 1.11, -5.76, 0.055, 0.067, 0x932625)
    cylinder(fixed, x, 1.318, -5.76, 0.025, 0.018, 0xe6c193)
  }
  oval(fixed, -0.72, 1.033, -5.52, 0.096, 0.071, 0.096, 0xcc9248)
  cylinder(fixed, -0.72, 1.117, -5.52, 0.015, 0.05, metal)
  box(fixed, -1.5, -0.07, -5.22, 5, 0.14, 4.44, 0xbcc0b4)
  for (let i = 0; i < 9; i++) {
    box(fixed, -3.9 + i * 0.58, 0.002, -5.22, 0.008, 0.004, 4.42, 0x5e6667)
    box(fixed, -1.5, 0.002, -3 - i * 0.54, 4.88, 0.004, 0.009, 0x5e6667)
  }
  panel(
    fixed,
    -1.5,
    2.76,
    -2.05,
    4.94,
    0.69,
    sign('BEND STORES', 'COLD DRINKS   /   STD   /   PCO', 0xa12429, '#ffe7b7'),
  )
  for (let x of [-3.85, 0.8])
    box(fixed, x, 1.23, -3, 0.14, 2.46, 0.19, 0x973531)
  for (let z of [-3.45, -5.22, -6.87]) {
    box(fixed, -1.5, 2.75, z, 3.87, 0.075, 0.11, lit(0xf2ffff))
    halo(-1.5, 2.58, z, 5, 1.6, 0xbcffff, 0.22)
  }
  light(-1.48, 2.34, -4.91, 0xeafffa, 8.7, 5)
  light(-1.41, 2.26, -3.07, 0x9aeaff, 3.2, 4.7)
  const grocery = draw(
    (c) => {
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 10; i++) {
          let x = i * 64,
            y = j * 96
          let colors = [
            '#ebbc1c',
            '#bc3125',
            '#802296',
            '#1b9e49',
            '#1369bc',
            '#c94e1a',
          ]
          c.fillStyle = colors[(Math.floor(i / 3) + j) % 6]
          c.fillRect(x + 2, y + 3, 60, 93)
          c.fillStyle = '#ffffff52'
          c.fillRect(x + 6, y + 5, 5, 82)
          c.fillRect(x + 4, y + 8, 55, 2)
          c.fillStyle = '#09071b65'
          c.fillRect(x + 52, y + 4, 10, 88)
          c.fillStyle = '#fff6ca'
          c.font = 'italic bold 17px sans-serif'
          c.fillText(
            ['Pop!', 'Jeera', 'Sip', 'CHAI', 'MIX'][j % 5],
            x + 8,
            y + 39,
            45,
          )
          c.fillStyle = '#ffd353'
          c.beginPath()
          c.arc(x + 30, y + 63, 13, 0, Math.PI * 2)
          c.fill()
          c.fillStyle = '#88372a'
          c.fillRect(x + 17, y + 77, 27, 4)
        }
    },
    640,
    768,
  )
  function shelf(x, z, width, rot = 0, rows = 6) {
    let g = group(fixed, x, 0, z)
    g.rotation.y = rot
    box(g, 0, 1, 0, width, 2, 0.18, 0x1c2a28)
    for (let i = 0; i < rows; i++) {
      let y = i * 0.335 + 0.07
      box(g, 0, y, 0.18, width, 0.04, 0.35, 0x28262c)
      box(g, 0, y, 0.364, width, 0.017, 0.014, 0xc7b797)
      let map = grocery.clone()
      map.repeat.set(width / 2.1, 1 / 8)
      map.offset.set(rnd(), Math.floor(rnd() * 8) / 8)
      box(
        g,
        0,
        y + 0.155,
        0.21,
        width - 0.03,
        0.27,
        0.19,
        new T.MeshPhongMaterial({ map, emissive: 0x0a0604 }),
      )
    }
  }
  for (let x of [-2.7, -0.31]) shelf(x, -7.17, 2.35)
  for (let s of [-1, 1]) shelf(-1.5 + 2.26 * s, -4.95, 3.63, (-s * Math.PI) / 2)
  box(fixed, -1.5, 0.48, -5.62, 3.87, 0.96, 0.62, 0x244843)
  box(fixed, -1.5, 0.98, -5.62, 4, 0.065, 0.7, 0x9b9270)
  panel(
    fixed,
    -1.5,
    0.52,
    -5.29,
    2.34,
    0.57,
    sign('SANTRA', 'CHILLED   •   Rs 10', 0xbf3620, '#fff4cb'),
  )
  for (let i = 0; i < 3; i++) {
    cylinder(
      fixed,
      -3 + i * 0.3,
      1.22,
      -5.61,
      0.119,
      0.41,
      [0xc39a42, 0xb32b1b, 0x547d3e][i],
    )
    cylinder(fixed, -3 + i * 0.3, 1.44, -5.61, 0.124, 0.046, 0x960f20)
  }
  box(fixed, -0.19, 1.14, -5.6, 0.56, 0.28, 0.4, 0x273239)
  panel(fixed, -0.19, 1.18, -5.39, 0.34, 0.105, lit(0x85feb9))
  fixed = street
  // Ritu's window over the steps. The shutter opens into the child's drawing.
  const signal = lit(0xffcd72)
  // Keep the flashing pane out of the static vertex-colour batch.
  const paneLight = panel(scene, 2.52, 4.54, -2.82, 1.54, 1.29, signal)
  box(fixed, 2.52, 4.54, -2.78, 0.055, 1.35, 0.06, metal)
  box(fixed, 2.52, 4.7, -2.78, 1.55, 0.055, 0.06, metal)
  panel(
    fixed,
    2.42,
    2.69,
    -2.09,
    2.65,
    0.49,
    sign('BLOCK B', '14   •   LOWER ROAD', 0x193727, '#cecf9e'),
  )
  const shutter = group(scene, 2.47, 0, -3.85)
  box(shutter, 0, 1.49, 0, 3, 3, 0.12, 0x26493d)
  for (let i = 0; i < 24; i++)
    box(shutter, 0, i * 0.12, 0, 3, 0.03, 0.2, 0x414a42)
  panel(
    shutter,
    0,
    1.42,
    0.11,
    0.84,
    0.39,
    sign('CLOSED', 'SINCE 1993', 0x281919, '#ccc3ae'),
  )
  bakeMeshes(shutter)
  fixed = stairs
  for (let s of [-1, 1]) {
    box(
      fixed,
      2.48 + s * 1.63,
      1.66,
      -11,
      0.29,
      7.5,
      16,
      paint(0x456055, cement),
    )
    cylinder(fixed, 2.48 + s * 1.28, 1.24, -8, 0.061, 4.8, metal)
    box(fixed, 2.48 + s * 1.2, 0.06, -8, 0.06, 0.07, 5.55, metal).rotation.x =
      -0.32
  }
  box(fixed, 2.48, 2.91, -6, 3, 0.21, 6, metal)
  box(fixed, 2.48, -0.09, -4.55, 3, 0.18, 3.1, stone)
  for (let j = 0; j < 12; j++)
    box(fixed, 2.48, -0.1 - j * 0.135, -6.2 - j * 0.4, 3, 0.16, 0.403, wall)
  box(fixed, 2.48, -1.72, -15, 3, 0.2, 8.5, stone)
  // Build a real opening, with a right-hand hinge and the plate on the leaf.
  const gate = group(scene, 3.44, -1.62, -18.31)
  for (const side of [-1, 1]) {
    box(fixed, 2.48 + side * 1.24, -0.33, -18.31, 0.56, 2.6, 0.25, metal)
    box(fixed, 2.48 + side * 0.983, -0.33, -18.164, 0.078, 2.6, 0.068, 0x5e6957)
  }
  box(fixed, 2.48, 2.27, -18.31, 3, 2.69, 0.25, metal)
  box(fixed, 2.48, 0.98, -18.164, 2, 0.085, 0.068, 0x5e6957)
  box(gate, -0.96, 1.28, 0, 1.92, 2.56, 0.13, 0x315044)
  for (let y of [0.6, 1.8])
    box(gate, -0.96, y, 0.069, 1.66, 0.98, 0.02, 0x253e34)
  cylinder(gate, -1.72, 1.12, 0.154, 0.029, 0.34, 0xc28b58)
  for (let y of [1, 1.24])
    box(gate, -1.72, y, 0.122, 0.065, 0.05, 0.094, 0x8c5933)
  panel(
    gate,
    -0.96,
    1.69,
    0.088,
    0.76,
    0.38,
    sign('14', 'KAIRI BEND', 0x112231, '#e6d8af'),
  )
  bakeMeshes(gate)
  box(fixed, 2.48, 1.25, -18, 0.93, 0.08, 0.1, lit(0xcaffe8))
  light(2.48, 1, -17.5, 0x69d6bf, 4.1, 5.4)
  light(2.48, 1.91, -8, 0xff8a35, 5.2, 6.5)
  box(fixed, 2.48, 2.73, -7.94, 0.68, 0.07, 0.1, lit(0xffc084))
  halo(2.48, 2.33, -7.94, 2, 4, 0xff911c, 0.32)
  // Separate static regions at opaque partitions. A sphere around the entire
  // block intersects the camera even when all its surfaces are behind us.
  const batches = []
  for (const region of [street, store, stairs]) {
    bakeMeshes(region)
    for (const o of region.children)
      if (o.isMesh) {
        o.geometry.computeBoundingBox()
        batches.push(o)
      }
  }
  street.add(cables)
  const view = new T.Frustum(),
    clip = new T.Matrix4()
  const mouth = new T.Box3(
    new T.Vector3(-4, -0.12, -3.1),
    new T.Vector3(4, 3.14, -2.65),
  )
  function person(x, y, z, old = false) {
    const root = group(scene, x, y, z),
      body = group(root),
      head = group(root, 0, 1.651, 0)
    let skin = old ? 0xb2876c : 0xac6f50,
      hair = old ? 0x888276 : 0x24191a,
      cloth = old ? 0x846654 : 0xb7c5b9
    oval(body, 0, 1.15, 0, 0.263, 0.413, 0.172, cloth)
    cylinder(body, 0, 1.47, 0, 0.085, 0.19, skin)
    for (let s of [-1, 1]) {
      oval(body, s * 0.109, 0.54, 0, 0.103, 0.56, 0.118, 0x232336)
      oval(body, s * 0.107, 0.059, 0.04, 0.103, 0.069, 0.183, metal)
      oval(body, s * 0.221, 1.288, 0, 0.115, 0.192, 0.142, cloth).rotation.z =
        s * 0.26
      oval(body, s * 0.272, 1.045, 0.015, 0.076, 0.255, 0.086, skin)
      oval(body, s * 0.274, 0.783, 0.039, 0.057, 0.094, 0.069, skin)
      box(
        body,
        s * 0.072,
        1.423,
        0.138,
        0.125,
        0.058,
        0.078,
        cloth,
      ).rotation.z = 0.55 * s
    }
    for (let s of [-1, 1]) {
      box(
        body,
        s * 0.069,
        1.428,
        0.146,
        0.104,
        0.083,
        0.025,
        cloth,
      ).rotation.z = -s * 0.46
      oval(body, s * 0.111, 0.52, 0.031, 0.12, 0.24, 0.108, 0x232336)
    }
    if (!old) {
      box(body, 0.121, 1.268, 0.148, 0.104, 0.097, 0.018, 0x98ada6)
      box(body, 0.121, 1.303, 0.161, 0.106, 0.014, 0.011, 0xe1ded2)
      box(body, 0.128, 1.34, 0.15, 0.011, 0.066, 0.011, 0x33284c)
    }
    for (let i = 0; i < 3; i++)
      oval(
        body,
        0,
        1.365 - 0.076 * i,
        0.151 + i * 0.013,
        0.01,
        0.01,
        0.01,
        metal,
      )
    oval(head, 0, 0.008, 0, 0.145, 0.201, 0.145, skin)
    oval(head, 0, -0.092, 0.037, 0.117, 0.12, 0.107, skin)
    oval(head, 0, 0.093, -0.029, 0.151, 0.137, 0.148, hair)
    oval(head, 0, -0.016, 0.144, 0.026, 0.057, 0.033, skin)
    oval(head, 0, -0.103, 0.141, 0.054, 0.009, 0.009, 0x491f20)
    for (let s of [-1, 1]) {
      oval(head, s * 0.142, -0.023, 0, 0.026, 0.05, 0.03, skin)
      oval(head, s * 0.059, 0.017, 0.135, 0.039, 0.023, 0.008, 0x744439)
      oval(head, s * 0.059, 0.015, 0.141, 0.027, 0.011, 0.006, 0xe2ccad)
      oval(head, s * 0.056, 0.015, 0.146, 0.011, 0.012, 0.005, 0x19141c)
      oval(head, s * 0.055, 0.019, 0.151, 0.003, 0.003, 0.002, lit(0xf1e7cb))
      oval(
        head,
        s * 0.059,
        0.051,
        0.133,
        0.048,
        0.011,
        0.012,
        hair,
      ).rotation.z = s * 0.11
      oval(
        head,
        s * 0.032,
        -0.074,
        0.145,
        0.044,
        0.015,
        0.012,
        hair,
      ).rotation.z = -s * 0.17
      if (old) oval(head, s * 0.049, -0.148, 0.087, 0.072, 0.085, 0.062, hair)
    }
    bakeMeshes(body)
    bakeMeshes(head)
    return { root, head }
  }
  const owner = person(-1.5, 0, -6.22),
    stranger = person(2.97, -1.62, -13.82, true)
  // If the player turns back after hearing another can, someone ducks behind the bin.
  const peeker = group()
  oval(peeker, 0, 1.14, 0, 0.246, 0.41, 0.19, 0x161522)
  oval(peeker, 0, 1.63, 0, 0.148, 0.219, 0.151, 0x1a141a)
  oval(peeker, 0, 1.617, -0.09, 0.112, 0.162, 0.082, 0x94847b)
  for (let s of [-1, 1])
    oval(peeker, s * 0.055, 1.648, -0.166, 0.029, 0.013, 0.011, 0x19171c)
  bakeMeshes(peeker)
  let spotted = 0
  const lamp = light(2.36, 0.53, -12.42, 0xffe7bf, 2.8, 3.32)
  const can = group(cam)
  const logo = draw(
    (c) => {
      c.fillStyle = '#fff6de'
      c.fillRect(0, 0, 512, 256)
      c.fillStyle = '#df4321'
      c.beginPath()
      c.arc(256, 128, 95, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#143676'
      c.fillRect(0, 94, 512, 65)
      c.fillStyle = '#fffeef'
      c.font = 'bold italic 42px sans-serif'
      c.textAlign = 'center'
      c.fillText('SANTRA', 256, 141, 178)
      c.font = 'bold 16px monospace'
      c.fillText('ORANGE', 256, 185)
      for (let i = 0; i < 290; i++) {
        c.fillStyle = '#fff7'
        c.fillRect(rnd() * 512, rnd() * 256, 1.4, 2.6)
      }
    },
    512,
    256,
  )
  cylinder(can, 0, 0, 0, 0.049, 0.159, lit(0xfbe8cf, logo)).rotation.y =
    Math.PI - 0.41
  cylinder(can, 0, 0.081, 0, 0.047, 0.009, lit(0xacb0af))
  cylinder(can, 0, -0.079, 0, 0.046, 0.006, lit(0xaeb6c9))
  cylinder(can, 0, 0.086, 0, 0.042, 0.002, lit(0x666978))
  oval(can, 0, 0.089, -0.02, 0.014, 0.003, 0.011, lit(0x141427))
  oval(can, 0, 0.09, 0.002, 0.011, 0.003, 0.017, lit(0xd7d8ce))
  oval(can, 0.049, -0.045, 0, 0.041, 0.081, 0.061, lit(0x734437))
  oval(
    can,
    0.086,
    -0.125,
    0.03,
    0.053,
    0.114,
    0.066,
    lit(0x392a31),
  ).rotation.z = 0.47
  for (let i = 0; i < 4; i++)
    oval(
      can,
      0.018,
      -0.014 - i * 0.018,
      0.045,
      0.036,
      0.011,
      0.014,
      lit(0x995e48),
    )
  oval(can, 0.042, 0.001, -0.037, 0.024, 0.057, 0.021, lit(0xbb805d))
  bakeMeshes(can)
  let drops = []
  for (let i = 0; i < 1200; i++) {
    let x = rnd() * 7.8 - 3.9,
      y = rnd() * 11,
      z = rnd() * 17.5 - 2.98
    drops.push(x, y, z, x + 0.008, y + 0.11, z)
  }
  const rain = rainField(
    new Float32Array(drops),
    0,
    11,
    6,
    () => rnd() * 3,
    0xbad6ff,
    0.19,
  )
  street.add(rain.lines)
  const page = draw(
    (c) => {
      c.fillStyle = '#dfcfac'
      c.fillRect(0, 0, 660, 442)
      for (let y = 22; y < 442; y += 24) {
        c.fillStyle = '#54587b45'
        c.fillRect(0, y, 660, 1)
      }
      c.lineWidth = 3
      function line(color, ...points) {
        c.strokeStyle = color
        for (let n = 0; n < 3; n++) {
          c.beginPath()
          for (let i = 0; i < points.length; i += 2)
            c.lineTo(points[i] + rnd() * 6, points[i + 1] + rnd() * 5)
          c.stroke()
        }
      }
      line(
        '#7e4434',
        65,
        243,
        70,
        118,
        192,
        116,
        194,
        248,
        65,
        243,
        51,
        203,
        203,
        206,
      )
      line(
        '#364b6d',
        302,
        247,
        303,
        92,
        410,
        79,
        412,
        254,
        301,
        246,
        308,
        171,
        405,
        169,
      )
      line(
        '#ae362a',
        460,
        114,
        553,
        44,
        614,
        112,
        467,
        111,
        463,
        241,
        607,
        237,
        610,
        114,
      )
      line('#364b6d', 515, 237, 514, 172, 555, 166, 557, 235)
      for (let x of [323, 363])
        line('#d58711', x, 132, x, 104, x + 20, 106, x + 19, 132, x, 132)
      line(
        '#ae362a',
        137,
        256,
        149,
        302,
        276,
        299,
        288,
        319,
        313,
        319,
        314,
        340,
        350,
        341,
        351,
        356,
        538,
        359,
        533,
        250,
      )
      for (let x of [66, 109]) {
        line(
          '#373955',
          x,
          349,
          x + 9,
          331,
          x + 23,
          339,
          x + 20,
          353,
          x,
          349,
          x + 11,
          355,
          x + 10,
          384,
          x,
          401,
          x + 11,
          383,
          x + 27,
          398,
        )
        line('#373955', x - 8, 365, x + 31, 369)
      }
      function label(s, x, y, size = 24, color = '#344473') {
        c.fillStyle = color
        c.font = 'italic bold ' + size + 'px cursive'
        c.fillText(s, x, y)
      }
      label('KABIR    5', 41, 53, 28)
      label('dukaan', 80, 166)
      label('2  +  1', 323, 207)
      label('14', 519, 147)
      label('nani', 509, 270)
      label('Seedhi maine banayi thi.   — N', 218, 418, 22, '#326057')
      for (let j = 0; j < 11000; j++) {
        c.fillStyle = '#371b1526'
        c.fillRect(rnd() * 660, rnd() * 442, 1.7, 1)
      }
    },
    660,
    442,
  )
  const map = page.image.toDataURL()
  page.dispose()
  function render(renderer, p, dt, time, still, through) {
    let { x, z, yaw, pitch, bob, drink, stage } = p
    let aspect = innerWidth / innerHeight
    if (aspect !== cam.aspect) {
      cam.aspect = aspect
      cam.updateProjectionMatrix()
    }
    cam.position.set(x, 1.59 + p.height + (still ? 0 : bob * 0.024), z)
    cam.rotation.set(pitch, yaw, 0, 'YXZ')
    cam.updateMatrixWorld()
    view.setFromProjectionMatrix(
      clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    )
    const laneVisible = z > -3.1 || view.intersectsBox(mouth)
    const inShop = z < -3.1 && x < 0.85
    const inPassage = z < -3.1 && x > 1
    street.visible = laneVisible
    store.visible = !inPassage
    paneLight.visible = laneVisible
    stairs.visible = !inShop
    shutter.visible = !inShop
    gate.visible = !inShop && p.lift > 0
    gate.rotation.y = -1.49 * smooth(p.passage / 0.72)
    for (const o of batches)
      if (o.parent.visible)
        o.visible = view.intersectsBox(o.geometry.boundingBox)
    owner.root.visible = store.visible
    peeker.visible = !!p.echo && stage === 1 && spotted < 1
    if (peeker.visible) {
      const facing =
        ((x + 2.68) * Math.sin(yaw) + (z - 10.57) * Math.cos(yaw)) /
        Math.max(0.1, Math.hypot(x + 2.68, z - 10.57))
      if (spotted || facing > 0.77) spotted += dt * 0.67
      peeker.position.set(
        -2.78 - 0.68 * spotted,
        -1.74 * T.MathUtils.smoothstep(spotted, 0.43, 1),
        10.57,
      )
      if (z > 5.3) {
        spotted = 1
        peeker.visible = false
      }
    }
    owner.head.rotation.y = T.MathUtils.clamp(
      Math.atan2(x + 1.5, z + 6.22),
      -0.78,
      0.78,
    )
    owner.head.rotation.x = 0.037 * Math.sin(time * 1.65)
    // A small shift at the hinge acknowledges each impact before it lifts.
    const impact = time - (p.taps.at(-1) ?? -2)
    shutter.position.z =
      -3.85 +
      (still ? 0 : 0.028 * Math.sin(impact * 52) * Math.exp(-impact * 14))
    stranger.head.rotation.y = Math.atan2(x - 2.97, z + 13.82)
    stranger.root.visible = !inShop && p.lift > 0 && stage < 5
    lamp.intensity = stage < 5 ? 2.8 : 0.25
    shutter.position.y = p.lift * 3.15
    const pulse = stage === 1 && windowPulse(time)
    signal.color.set(pulse ? 0xffed95 : 0x4b3828)
    can.visible = stage > 0 && p.passage < 0.5
    let sip = Math.sin(Math.PI * drink)
    can.position.set(
      Math.min(0.164, 0.14 * aspect) * (1 - 0.91 * sip),
      -0.136 -
        0.41 * smooth(p.passage * 2) +
        0.12 * sip +
        (still ? 0 : 0.003 * bob),
      -0.29 + 0.119 * sip,
    )
    can.rotation.set(0.19 + 1.47 * sip, 0, -0.1 - 0.19 * sip)
    rain.step(dt)
    renderer.shadowMap.enabled = false
    renderer.render(scene, cam)
    if (p.passage > 0) through(cam, dt)
  }
  function dispose() {
    const all = new Set()
    scene.traverse((o) => {
      if (o.geometry) all.add(o.geometry)
      if (o.material) {
        all.add(o.material)
        if (o.material.map) all.add(o.material.map)
      }
    })
    for (let a of all) a.dispose()
  }
  return { render, map, dispose }
}
