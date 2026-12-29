import * as T from 'three'
import { environment, utensil } from './sound'

// The view shifts to the height of a child in the same bedroom. The hunter
// is suspended during this memory. No time limit on letting go of the door.
export function rememberDoor(scene, door) {
  const sweet = new T.Group()
  const centre = new T.Mesh(
    new T.SphereGeometry(0.049, 12, 7),
    new T.MeshPhongMaterial({
      color: 0xf89219,
      emissive: 0x773212,
      shininess: 56,
    }),
  )
  centre.scale.set(1, 0.62, 1.27)
  sweet.add(centre)
  for (let s of [-1, 1]) {
    const twist = new T.Mesh(
      new T.ConeGeometry(0.043, 0.065, 5),
      new T.MeshLambertMaterial({
        color: 0xffb032,
        emissive: 0x563310,
        flatShading: true,
      }),
    )
    twist.position.z = s * 0.085
    twist.rotation.x = (-s * Math.PI) / 2
    sweet.add(twist)
  }
  const child = new T.Group()
  const legs = []
  for (let side of [-1, 1]) {
    const leg = new T.Group()
    const sock = new T.Mesh(
      new T.CylinderGeometry(0.048, 0.039, 0.32, 11),
      new T.MeshLambertMaterial({ color: 0xa59a75 }),
    )
    const shoe = new T.Mesh(
      new T.SphereGeometry(1, 12, 9),
      new T.MeshPhongMaterial({ color: 0x30212a, shininess: 18 }),
    )
    const trousers = new T.Mesh(
      new T.CylinderGeometry(0.092, 0.065, 0.55, 11),
      new T.MeshLambertMaterial({ color: 0x23384c }),
    )
    shoe.scale.set(0.111, 0.054, 0.061)
    shoe.position.set(-0.041, 0.068, 0)
    trousers.position.y = 0.58
    sock.position.y = 0.209
    leg.position.z = side * 0.107
    leg.add(sock, shoe, trousers)
    legs.push(leg)
    child.add(leg)
  }
  child.position.set(-3.33, 0, 1.881)
  const shirt = new T.Mesh(
    new T.CylinderGeometry(0.137, 0.187, 0.58),
    new T.MeshLambertMaterial({ color: 0xb34622 }),
  )
  shirt.position.y = 1
  child.add(shirt)
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.079, 12),
    new T.MeshBasicMaterial({
      color: 0x1b0c11,
      transparent: true,
      opacity: 0.48,
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -0.025
  sweet.add(shadow)
  const light = new T.PointLight(0xff9f4f, 1.49, 2.65)
  light.position.set(-4.95, 0.86, 1.27)
  scene.add(sweet, light, child)
  let age = 0,
    released = 0,
    shock = 0
  const beats = [
    [0.6, 'push'],
    [1.74, 'push'],
    [3.36, 'Bowl'],
    [3.7, 'Bowl'],
    [4.65, 'Cup'],
  ]
  const previous = [door.angle, door.target, door.speed]
  door.angle = door.target = door.speed = 0
  function letIn() {
    if (age >= 4.65 && !released) {
      released = 0.001
      environment('latch')
    }
  }
  return {
    letIn,
    draw(dt, cam, still, render) {
      const old = age
      age += dt
      shock *= Math.exp(-8 * dt)
      for (let [at, kind] of beats)
        if (old < at && age >= at) {
          if (kind === 'push') {
            environment('push')
            shock = 1
          } else utensil(kind)
        }
      const low = T.MathUtils.smoothstep(age, 2.62, 4.42)
      sweet.visible = age > 2.96
      sweet.position.set(
        -3.8 - 0.46 * T.MathUtils.smoothstep(age, 2.95, 4.35),
        0.045,
        1.84,
      )
      sweet.rotation.z = 0.045
      sweet.rotation.y = low * 0.32
      if (released) {
        released += dt
        legs[0].position.x =
          -0.32 * T.MathUtils.smoothstep(released, 0.58, 1.34)
        legs[0].position.y =
          0.036 * Math.sin((-Math.PI * legs[0].position.x) / 0.32)
        door.angle = T.MathUtils.smoothstep(released, 0.1, 1.21) * 1.44
        if (released >= 1.56) {
          scene.remove(light, sweet, child)
          light.dispose()
          child.traverse((o) => {
            if (o.isMesh) {
              o.geometry.dispose()
              o.material.dispose()
            }
          })
          sweet.children.forEach((o) => {
            o.geometry.dispose()
            o.material.dispose()
          })
          ;[door.angle, door.target, door.speed] = previous
          return true
        }
      }
      cam.position.set(-4.86, 0.96 - low * 0.25, 1.85)
      cam.rotation.set(-0.22 - low * 0.485, -Math.PI / 2, 0, 'YXZ')
      const line = released
        ? 'Kabir    “Nahi. Andar aa.”'
        : age < 2.6
          ? 'Ma    “Neeche se pair laga, Kabu. Jeet jaayega.”'
          : age < 4.65
            ? 'Do baar. Phir ek. Wahi shutter waali thaap.'
            : 'Neel    “Iss baar khel rahe hain kya?”'
      render(!released, still ? 0 : shock, line, age >= 4.65)
      return false
    },
  }
}
