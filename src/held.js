import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
// Camera-relative objects in a separate depth pass. All use one material per item.
export function firstPerson() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(61, 1, 0.02, 2)
  scene.add(new T.HemisphereLight(0xffe9cc, 0x665375, 1.2))
  const sun = new T.DirectionalLight(0xffe1ad, 1.7)
  sun.position.set(-2, 3, -1)
  scene.add(sun)
  const objects = {},
    metal = 0x96a7a6,
    skin = 0x9d6547,
    shirt = 0x263036
  for (let item of ['box', 'tiffin', 'bowl', 'dish', 'key', 'paper']) {
    const shapes = []
    function add(g, x, y, z, c, rx = 0, ry = 0, rz = 0) {
      g.rotateX(rx)
      g.rotateY(ry)
      g.rotateZ(rz)
      g.translate(x, y, z)
      const col = new T.Color(c),
        n = g.attributes.position.count,
        a = new Float32Array(n * 3)
      for (let j = 0; j < n; j++) col.toArray(a, j * 3)
      g.setAttribute('color', new T.BufferAttribute(a, 3))
      shapes.push(g)
    }
    const box = (x, y, z, w, h, d, c) =>
      add(new T.BoxGeometry(w, h, d), x, y, z, c)
    const cyl = (y, r, h, b, c) =>
      add(new T.CylinderGeometry(r, b, h, 32), 0, y, 0, c)
    const oval = (x, y, z, w, h, d, c, rz = 0) =>
      add(new T.SphereGeometry(1, 10, 7).scale(w, h, d), x, y, z, c, 0, 0, rz)
    const small = item === 'key'
    for (let s of small ? [1] : [-1, 1]) {
      const x = small
        ? 0.04
        : item === 'box'
          ? 0.168
          : item === 'tiffin'
            ? 0.116
            : 0.138
      add(
        new T.CylinderGeometry(0.049, 0.061, 0.42, 12),
        s * (x + 0.047),
        -0.11,
        0.188,
        shirt,
        -1.16,
        0,
        s * 0.25,
      )
      oval(s * x, -0.042, 0.044, 0.049, 0.05, 0.08, skin)
      for (let i = 0; i < 4; i++)
        oval(
          s * (x - 0.013),
          -0.061 + i * 0.013,
          -0.013,
          0.033,
          0.012,
          0.045,
          skin,
          s * 0.18,
        )
      oval(s * (x - 0.03), 0.006, 0.06, 0.018, 0.018, 0.048, 0xbb805b, s * 0.5)
    }
    if (item === 'box') {
      box(0, -0.04, 0, 0.322, 0.202, 0.252, 0xb0895d)
      box(0, 0.063, 0, 0.062, 0.005, 0.257, 0xcfac71)
      box(0, -0.032, 0.128, 0.06, 0.19, 0.003, 0xcc9f5e)
    } else if (item === 'key') {
      add(new T.TorusGeometry(0.032, 0.006, 7, 24), 0.003, 0.046, 0, 0xe3af54)
      box(0.003, -0.04, 0, 0.013, 0.121, 0.012, 0xbc8837)
      box(-0.012, -0.086, 0, 0.04, 0.016, 0.013, 0xe4b459)
    } else if (item === 'paper') {
      box(0, -0.02, 0, 0.256, 0.007, 0.188, 0xe8cda2)
      for (let j = 0; j < 6; j++)
        box(0, -0.015, j * 0.023 - 0.063, 0.185, 0.002, 0.004, 0x5f4234)
    } else if (item === 'tiffin') {
      cyl(-0.054, 0.107, 0.139, 0.102, metal)
      cyl(0.019, 0.112, 0.022, 0.111, 0x993021)
      cyl(0.034, 0.036, 0.013, 0.041, metal)
    } else {
      cyl(-0.038, 0.152, item === 'dish' ? 0.02 : 0.092, 0.092, 0xf4e5c8)
      if (item === 'bowl') cyl(0.01, 0.134, 0.009, 0.129, 0xa34019)
      for (let i = 0; i < (item === 'bowl' ? 30 : 6); i++)
        oval(
          Math.cos(i) * 0.092 * ((i % 7) / 7),
          item === 'bowl' ? 0.017 : -0.025,
          Math.sin(i) * 0.084,
          0.012,
          0.005,
          0.009,
          0x722814,
        )
    }
    const object = new T.Mesh(
      mergeGeometries(shapes),
      new T.MeshLambertMaterial({ vertexColors: true }),
    )
    scene.add(object)
    objects[item] = object
  }
  let lift = 0,
    previous = ''
  return (renderer, held, aspect, dt, walk, t) => {
    const item = held || ''
    if (previous !== item) {
      previous = item
      lift = 0
    }
    if (!item) return
    lift = T.MathUtils.damp(lift, 1, 9, dt)
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    for (const [k, v] of Object.entries(objects)) v.visible = k === item
    const o = objects[item]
    o.position.set(
      (item === 'key' ? 0.167 : 0) + 0.007 * Math.sin(walk * 0.55),
      -0.219 +
        0.005 * Math.sin(walk) +
        0.003 * Math.sin(t * 2) -
        0.23 * (1 - lift),
      -0.528,
    )
    o.rotation.set(0.14, 0, 0.025 * Math.sin(walk * 0.47))
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(scene, camera)
    renderer.autoClear = true
  }
}
