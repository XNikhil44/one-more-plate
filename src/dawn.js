import * as T from 'three'
import { draw, blur, view, timber } from './surfaces'
import { bakeMeshes } from './batch'

// One still frame on each visit, deliberately outside the game render loop.
// The gap between the cups changes on the return to the hospital.
export function hospital() {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.02, 18),
    fixed = new T.Group()
  scene.background = new T.Color(0x303938)
  scene.fog = new T.FogExp2(0x456263, 0.19)
  const metal = new T.MeshPhongMaterial({
    color: 0xc2c9c0,
    shininess: 42,
    specular: 0xe0b298,
  })
  const paint = new T.MeshPhongMaterial({ map: timber(), color: 0x99532f })
  const put = (g, m, x, y, z, p = fixed) => {
    const o = new T.Mesh(
      g,
      m.isMaterial ? m : new T.MeshLambertMaterial({ color: m }),
    )
    o.position.set(x, y, z)
    p.add(o)
    return o
  }
  const box = (x, y, z, w, h, d, m, p) =>
    put(new T.BoxGeometry(w, h, d), m, x, y, z, p)
  const label = draw(
    (c) => {
      c.fillStyle = '#173332'
      c.fillRect(0, 0, 512, 128)
      c.strokeStyle = '#d9dacc'
      c.lineWidth = 3
      c.strokeRect(7, 7, 498, 114)
      c.fillStyle = '#f1ead2'
      c.font = 'bold 55px monospace'
      c.textAlign = 'center'
      c.fillText('WARD  3  →', 256, 81)
    },
    512,
    128,
  )
  box(0, 1.6, -2.34, 10, 4, 0.12, 0xc5c0a2)
  box(0, 0.61, -2.24, 10, 1.25, 0.12, 0x366259)
  box(0, 1.28, -2.18, 10, 0.06, 0.04, 0x22352d)
  put(
    new T.PlaneGeometry(1.1, 0.275),
    new T.MeshBasicMaterial({ map: label }),
    0.35,
    1.48,
    -2.14,
  )
  put(
    new T.PlaneGeometry(2.66, 1.85),
    new T.MeshBasicMaterial({ map: view() }),
    2.37,
    1.63,
    -2.06,
  )
  for (let i = 0; i < 8; i++)
    box(1.05 + i * 0.38, 1.63, -2, 0.035, 1.91, 0.05, 0x252a2a)
  for (const y of [0.73, 1.84]) box(2.37, y, -2, 2.7, 0.062, 0.09, 0x273431)
  for (let i = 0; i < 5; i++) {
    box(0.62, 0.67 + i * 0.078, -1.65, 2.15, 0.067, 0.055, paint)
    box(0.62, 0.47, -1.59 + i * 0.094, 2.15, 0.047, 0.081, paint)
  }
  for (const x of [-0.29, 1.53]) {
    box(x, 0.59, -1.68, 0.06, 0.99, 0.06, 0x151917)
    box(x, 0.3, -1.21, 0.06, 0.49, 0.06, 0x151917)
    box(x, 0.67, -1.44, 0.072, 0.055, 0.55, 0x151917)
  }
  box(0, 0.78, -0.04, 4, 0.06, 0.49, 0x526059)
  box(0, 0.74, 0.2, 4, 0.07, 0.046, paint)
  const cups = [-1, 1, 0].map((s) => {
    const cup = new T.Group()
    scene.add(cup)
    const cyl = (r, base, y, h, m) =>
      put(new T.CylinderGeometry(r, base, h, 36), m, 0, y, 0, cup)
    const shadow = put(
      new T.PlaneGeometry(0.32, 0.21),
      new T.MeshBasicMaterial({
        map: blur,
        transparent: true,
        opacity: 0.86,
        color: 0x120802,
        depthWrite: false,
      }),
      0,
      0.001,
      0,
      cup,
    )
    shadow.rotation.x = -Math.PI / 2
    cyl(0.064, 0.042, 0.074, 0.142, 0x9f4f25)
    cyl(0.044, 0.043, 0.01, 0.02, metal)
    cyl(0.064, 0.063, 0.146, 0.003, 0xe7ad6c)
    cyl(0.062, 0.062, 0.148, 0.002, s > 0 ? 0x6f3015 : 0xb46432)
    const glass = new T.MeshPhongMaterial({
      color: 0xeaf2df,
      transparent: true,
      opacity: 0.21,
      side: T.DoubleSide,
    })
    put(
      new T.CylinderGeometry(0.071, 0.044, 0.17, 36, 1, true),
      glass,
      0,
      0.088,
      0,
      cup,
    )
    for (const [y, r] of [
      [0.171, 0.071],
      [0.029, 0.049],
      [0.087, 0.059],
    ]) {
      put(
        new T.TorusGeometry(r, 0.002, 6, 36),
        metal,
        0,
        y,
        0,
        cup,
      ).rotation.x = Math.PI / 2
    }
    for (let i = 0; i < 15; i++) {
      const a = (i * Math.PI * 2) / 15
      box(
        Math.sin(a) * 0.055,
        0.057,
        Math.cos(a) * 0.055,
        0.002,
        0.059,
        0.002,
        metal,
        cup,
      )
    }
    if (s === 1)
      box(0.053, 0.202, 0, 0.011, 0.123, 0.004, metal, cup).rotation.z = -0.32
    bakeMeshes(cup)
    return cup
  })
  bakeMeshes(fixed, scene)
  const sun = new T.DirectionalLight(0xffc07c, 3.2)
  sun.position.set(4, 3, -2)
  scene.add(sun, new T.HemisphereLight(0xacc5da, 0x392921, 1.17))
  camera.position.set(0, 1.083, 0.77)
  camera.lookAt(0, 0.931, 0)
  return (renderer, aspect, ending, serve = 0) => {
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    cups.forEach((o, i) =>
      o.position.set(
        0.158 * aspect + (i ? 1 : -1) * (ending === 'neel' ? 0.16 : 0.103),
        0.81,
        i ? 0.017 : -0.056,
      ),
    )
    cups[2].visible = serve > 0
    cups[2].position.set(
      0.158 * aspect,
      0.81 + 0.12 * (1 - serve),
      0.064 + 0.43 * (1 - serve),
    )
    renderer.render(scene, camera)
  }
}
