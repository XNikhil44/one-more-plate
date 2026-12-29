import { stridePose } from './stealth'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { blur } from './surfaces'

// Each bone is a single draw, including the cloth folds and all five fingers.
// +Z is the direction of travel. The mask can turn separately from the coat.
export function visitor(brother = false, distant = false) {
  const root = new T.Group(),
    bones = []
  const coat = brother ? 0xac472e : 0x252129,
    fold = brother ? 0x562a20 : 0x393039,
    ash = 0x51464b,
    black = 0x0e0c11,
    skin = 0x987961,
    bone = 0xa0957f,
    red = 0x74372a
  function joint(p, name, x, y, z) {
    const g = new T.Group()
    g.name = name
    g.position.set(x, y, z)
    p.add(g)
    bones.push([g, []])
    return g
  }
  function add(g, color, x, y, z, rx = 0, ry = 0, rz = 0) {
    g.rotateX(rx)
    g.rotateY(ry)
    g.rotateZ(rz)
    g.translate(x, y, z)
    const colors = new Float32Array(3 * g.attributes.position.count),
      c = new T.Color(color)
    for (let i = 0; i < colors.length; i += 3) {
      const point = g.attributes.position.array
      const worn =
        0.82 +
        0.18 *
          Math.sin(point[i] * 193.2 + point[i + 1] * 71 + point[i + 2] * 532)
      colors[i] = c.r * worn
      colors[i + 1] = c.g * worn
      colors[i + 2] = c.b * worn
    }
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    bones.at(-1)[1].push(g)
  }
  function oval(x, y, z, a, b, c, col, rx = 0, rz = 0) {
    if (distant && Math.max(a, b, c) < 0.018) return
    add(
      new T.SphereGeometry(1, distant ? 6 : 10, distant ? 4 : 7).scale(a, b, c),
      col,
      x,
      y,
      z,
      rx,
      0,
      rz,
    )
  }
  function cloth(rows, col, n = 16, pleat = 0.05) {
    if (distant) n = Math.min(n, 10)
    const pos = [],
      indices = [],
      uv = []
    rows.forEach(([y, w, d, offset = 0], i) => {
      for (let j = 0; j < n; j++) {
        const angle = (j * Math.PI * 2) / n,
          s = 1 + pleat * Math.cos(angle * 7 + i * 0.27)
        pos.push(w * Math.sin(angle) * s, y, offset + d * Math.cos(angle) * s)
        uv.push(j / n, i / rows.length)
        if (i) {
          let a = n * (i - 1) + j,
            b = n * (i - 1) + ((j + 1) % n)
          indices.push(a, b, a + n, b, b + n, a + n)
        }
      }
    })
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    add(g, col, 0, 0, 0)
  }
  function seam(points, r, col) {
    if (distant && r < 0.018) return
    const curve = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
    add(new T.TubeGeometry(curve, points.length * 2, r, 4, false), col, 0, 0, 0)
  }
  const hips = joint(root, 'hips', 0, 0.932, 0)
  cloth(
    [
      [-0.344, 0.259, 0.203],
      [-0.134, 0.237, 0.174],
      [0.06, 0.192, 0.136],
    ],
    coat,
  )
  const body = joint(hips, 'back', 0, 0, 0)
  cloth(
    [
      [-0.1, 0.216, 0.145],
      [0.13, 0.188, 0.139],
      [0.37, 0.228, 0.165],
      [0.505, 0.284, 0.165],
      [0.572, 0.197, 0.136],
      [0.611, 0.088, 0.087],
    ],
    coat,
    24,
    0.066,
  )
  for (let side of [-1, 1]) {
    seam(
      [
        [side * 0.027, 0.008, 0.15],
        [side * 0.021, 0.26, 0.151],
        [side * 0.037, 0.428, 0.174],
        [side * 0.142, 0.57, 0.144],
      ],
      0.012,
      fold,
    )
    seam(
      [
        [side * 0.048, 0.11, 0.151],
        [side * 0.157, 0.152, 0.107],
        [side * 0.179, 0.158, 0.06],
      ],
      0.012,
      ash,
    )
  }
  for (let i = 0; i < 5; i++)
    oval(0, i * 0.088 + 0.047, 0.153 + i * 0.004, 0.012, 0.012, 0.008, 0x8d7053)
  oval(0, 0.555, 0.013, 0.28, 0.103, 0.174, fold)
  oval(0, 0.628, 0.058, 0.09, 0.14, 0.086, black)
  if (brother) {
    // Copper school pin, light scarf and a short rust-coloured raincoat.
    oval(0.126, 0.39, 0.156, 0.061, 0.034, 0.012, 0xd7ba70)
    oval(0, 0.57, 0.02, 0.269, 0.081, 0.174, 0xd2aa6d)
    seam(
      [
        [0.12, 0.58, 0.115],
        [0.18, 0.525, 0.152],
        [0.16, 0.32, 0.158],
        [0.195, 0.2, 0.123],
      ],
      0.043,
      0xb8854c,
    )
  }
  const head = joint(body, 'head', 0, 0.725, 0.105)
  if (brother) {
    oval(0, 0, 0, 0.129, 0.166, 0.136, skin)
    oval(0, -0.068, 0.057, 0.104, 0.096, 0.087, skin)
    oval(0, 0.082, -0.028, 0.143, 0.126, 0.146, black)
    oval(0, 0.057, -0.089, 0.126, 0.167, 0.082, black)
    for (let i = -4; i <= 4; i++)
      oval(
        0.029 * i,
        0.12 - 0.008 * Math.abs(i),
        0.086 - 0.004 * i * i,
        0.039,
        0.056 + 0.006 * (i % 3),
        0.05,
        0x211715,
        0,
        -0.46,
      )
    for (const side of [-1, 1]) {
      oval(side * 0.122, -0.009, -0.005, 0.027, 0.046, 0.031, skin)
      oval(side * 0.049, 0.015, 0.126, 0.027, 0.011, 0.01, 0xdcc49e)
      oval(side * 0.047, 0.014, 0.135, 0.011, 0.012, 0.007, black)
      oval(side * 0.05, 0.04, 0.125, 0.036, 0.008, 0.009, black, 0, side * 0.13)
    }
    oval(0, -0.013, 0.136, 0.016, 0.034, 0.02, skin)
    oval(0, -0.069, 0.144, 0.032, 0.004, 0.003, 0x4c261a)
  } else {
    // A deep wet hood, rope edging and an asymmetric, repaired plaster mask.
    cloth(
      [
        [-0.161, 0.179, 0.166, -0.05],
        [-0.044, 0.196, 0.168, -0.032],
        [0.075, 0.193, 0.179, -0.031],
        [0.174, 0.149, 0.132, -0.044],
        [0.219, 0.072, 0.071, -0.071],
        [0.228, 0, 0, -0.079],
      ],
      black,
      24,
      0.052,
    )
    oval(0, 0.016, 0.104, 0.151, 0.192, 0.082, 0x08060a)
    seam(
      [
        [-0.113, -0.145, 0.108],
        [-0.161, 0.014, 0.106],
        [-0.115, 0.159, 0.114],
        [0.008, 0.202, 0.094],
        [0.136, 0.128, 0.112],
        [0.164, -0.009, 0.096],
        [0.129, -0.153, 0.088],
      ],
      0.022,
      coat,
    )
    cloth(
      [
        [-0.143, 0.034, 0.017, 0.189],
        [-0.115, 0.075, 0.048, 0.167],
        [-0.04, 0.108, 0.06, 0.154],
        [0.035, 0.12, 0.069, 0.147],
        [0.115, 0.093, 0.045, 0.151],
        [0.144, 0.015, 0.01, 0.155],
      ],
      bone,
      36,
      0.018,
    )
    for (let s of [-1, 1]) {
      oval(s * 0.052, 0.026, 0.209, 0.041, 0.019, 0.014, black, 0, s * 0.12)
      oval(s * 0.052, 0.023, 0.222, 0.009, 0.011, 0.003, 0x4e3729)
      oval(s * 0.052, 0.024, 0.225, 0.003, 0.004, 0.002, 0xffdfba)
      // Recessed lids and a wet lower rim around the eye holes.
      for (const j of [-1, 1]) {
        seam(
          [
            [s * 0.018, 0.025, 0.218],
            [s * 0.047, 0.024 + j * 0.019, 0.22],
            [s * 0.08, 0.026 + j * 0.011, 0.215],
            [s * 0.091, 0.033, 0.208],
          ],
          j > 0 ? 0.0038 : 0.0026,
          j > 0 ? 0x503e36 : 0x7e6250,
        )
      }
      oval(s * 0.012, -0.035, 0.232, 0.005, 0.003, 0.004, 0x351d1b)
      oval(s * 0.082, -0.027, 0.194, 0.018, 0.031, 0.006, 0x776450, 0, -s * 0.3)
      seam(
        [
          [s * 0.049, 0.015, 0.217],
          [s * 0.046, -0.027, 0.21],
          [s * 0.066, -0.077, 0.201],
        ],
        0.0034,
        0x4b3029,
      )
      seam(
        [
          [s * 0.013, 0.044, 0.22],
          [s * 0.052, 0.06, 0.212],
          [s * 0.096, 0.047, 0.19],
        ],
        0.008,
        skin,
      )
    }
    oval(0, -0.006, 0.222, 0.017, 0.042, 0.023, 0xbba182, 0.22)
    oval(0, -0.073, 0.211, 0.048, 0.008, 0.007, 0x24171b, 0, 0.093)
    for (let j = -3; j <= 3; j++)
      seam(
        [
          [j * 0.012 - 0.003, -0.089, 0.217],
          [j * 0.012 + 0.003, -0.058, 0.219],
        ],
        0.0016,
        red,
      )
    seam(
      [
        [0.02, 0.13, 0.18],
        [0.011, 0.1, 0.2],
        [0.028, 0.081, 0.211],
        [0.023, 0.06, 0.218],
      ],
      0.002,
      black,
    )
  }
  for (let s of [-1, 1]) {
    joint(body, 'arm' + s, 0.255 * s, 0.479, 0.003)
    cloth(
      [
        [-0.335, 0.067, 0.069],
        [-0.273, 0.078, 0.09],
        [0.003, 0.097, 0.102],
        [0.056, 0.069, 0.068],
        [0.079, 0, 0],
      ],
      coat,
      12,
      0.082,
    )
    const elbow = joint(bones.at(-1)[0], 'elbow' + s, 0, -0.311, 0)
    cloth(
      [
        [-0.291, 0.058, 0.059],
        [-0.234, 0.065, 0.063],
        [-0.13, 0.072, 0.082],
        [0.025, 0.078, 0.084],
      ],
      coat,
      12,
      0.075,
    )
    oval(0, -0.274, 0, 0.066, 0.029, 0.069, fold)
    oval(0, -0.33, 0.008, 0.042, 0.073, 0.048, skin)
    for (let i = 0; i < 4; i++) {
      let z = i * 0.021 - 0.03,
        h = 0.439 - Math.abs(i - 1) * 0.016
      seam(
        [
          [0, -0.365, z],
          [s * 0.007, -0.407, z + 0.012],
          [-s * 0.017, -h, z + 0.017],
        ],
        0.009,
        skin,
      )
    }
    oval(-s * 0.029, -0.355, 0.052, 0.013, 0.046, 0.016, skin, -0.37)
    const thigh = joint(hips, 'thigh' + s, s * 0.11, 0, 0)
    cloth(
      [
        [-0.436, 0.07, 0.078],
        [-0.29, 0.088, 0.096],
        [0, 0.102, 0.123],
      ],
      0x1c1920,
      12,
    )
    const shin = joint(thigh, 'shin' + s, 0, -0.422, 0)
    cloth(
      [
        [-0.415, 0.054, 0.064],
        [-0.27, 0.075, 0.072],
        [-0.144, 0.08, 0.086],
        [0.024, 0.068, 0.08],
      ],
      0x211d22,
      12,
    )
    oval(0, -0.323, 0, 0.071, 0.105, 0.081, black)
    const boot = joint(shin, 'boot' + s, 0, -0.421, 0)
    oval(0, -0.027, 0.055, 0.078, 0.059, 0.153, 0x191518)
    oval(0, -0.065, 0.055, 0.08, 0.024, 0.157, 0x100e11)
  }
  // Dirty rain-dark fabric, mended at the shoulders, with an uneven hem.
  head.scale.set(0.903, 0.96, 0.947)
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  })
  for (let [parent, parts] of bones)
    parent.add(new T.Mesh(mergeGeometries(parts), material))
  root.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true
  })
  const shade = new T.Mesh(
    new T.PlaneGeometry(1.56, 1.09),
    new T.MeshBasicMaterial({
      transparent: true,
      map: blur,
      color: 0x000000,
      opacity: 0.86,
      depthWrite: false,
    }),
  )
  shade.position.y = 0.031
  shade.rotation.x = -Math.PI / 2
  root.add(shade)
  return root
}

const poses = new WeakMap()
export function animateVisitor(
  root,
  dt,
  now,
  pace = 0,
  attention = 0,
  lunge = 0,
) {
  let r = poses.get(root)
  if (!r) {
    r = { phase: 0, blend: 0, turn: 0 }
    root.traverse((o) => {
      if (o.name) r[o.name] = o
    })
    poses.set(root, r)
  }
  const prev = Math.floor(r.phase / Math.PI)
  const run = Math.min(1, pace / 3.3)
  const stride = 0.51 + 0.29 * run
  r.phase += (dt * Math.PI * pace) / stride
  r.blend = T.MathUtils.damp(r.blend, Math.min(1, pace * 2.5), 14, dt)
  r.turn = T.MathUtils.damp(r.turn, attention, 7, dt)
  const p = r.phase,
    m = r.blend,
    breathe = Math.sin(now * 2.63)
  r.hips.position.y =
    0.924 - (0.063 + 0.046 * run) * m * Math.cos(p) ** 2 - 0.032 * lunge
  r.hips.position.x = -0.023 * m * Math.sin(p)
  r.hips.rotation.y = 0.102 * m * Math.cos(p)
  r.back.rotation.set(
    0.092 + 0.2 * run + 0.29 * lunge + 0.01 * breathe,
    -0.21 * m * Math.cos(p),
    0.036 * m * Math.sin(p),
  )
  r.head.rotation.set(
    -0.11 - 0.2 * run - 0.25 * lunge + 0.028 * breathe,
    r.turn,
    0.082 + 0.042 * Math.sin(now * 1.2) + 0.24 * lunge,
  )
  for (let s of [-1, 1]) {
    let a = p + (s === 1 ? Math.PI : 0),
      swing = Math.cos(a) * m
    const [thigh, knee, ankle] = stridePose(
      a,
      stride,
      m,
      run,
      r.hips.position.y,
    )
    r['thigh' + s].rotation.x = thigh
    r['shin' + s].rotation.x = knee
    r['boot' + s].rotation.x = ankle
    r['arm' + s].rotation.set(
      swing * (0.33 + 0.49 * run) - 0.04 - (s === 1 ? 1.36 : 1.02) * lunge,
      0.12 * s + s * 0.19 * lunge,
      s * (0.106 + 0.05 * m),
    )
    r['elbow' + s].rotation.x =
      -0.16 - 0.68 * run - 0.16 * swing - 0.03 * breathe - 0.29 * lunge
  }
  return prev !== Math.floor(p / Math.PI)
}
