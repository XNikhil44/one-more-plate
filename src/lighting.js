import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { draw, blur } from './surfaces'

// Coarse patches of wetness sit underneath the fine grain. Green stores
// microfacet roughness in linear space, never sRGB.
const grit = draw((c, w) => {
  const im = c.createImageData(w, w)
  for (let j = 0; j < w; j++)
    for (let i = 0; i < w; i++) {
      const u = (i * 2 * Math.PI) / w,
        v = (j * 2 * Math.PI) / w
      const n =
        0.72 +
        0.14 * Math.sin(u * 4 + Math.sin(7 * v)) +
        0.075 * Math.cos(9 * v + 3 * u) +
        0.096 * Math.sin(i * 38.8 + j * 259.174)
      im.data.set([255, Math.round(255 * n), 255, 255], 4 * (j * w + i))
    }
  c.putImageData(im, 0, 0)
}, 128)
grit.colorSpace = T.NoColorSpace
export function finish(color, roughness, map = null, metalness = 0) {
  return new T.MeshStandardMaterial({
    color,
    roughness,
    roughnessMap: grit,
    map,
    metalness,
  })
}

export function carFinish(car) {
  const paint = new T.MeshPhysicalMaterial({
    color: 0xbca16d,
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.13,
  })
  const glass = new T.MeshStandardMaterial({
    color: 0x1b2930,
    roughness: 0.05,
    metalness: 0.37,
  })
  const tire = new T.MeshStandardMaterial({ color: 0x181920, roughness: 0.9 })
  const chrome = new T.MeshStandardMaterial({
    color: 0xdddde0,
    metalness: 1,
    roughness: 0.2,
  })
  const headlights = []
  const beamDir = new T.Vector3(-1, -0.102, 0).normalize()
  function contact(x, z, w, d, opacity) {
    const o = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: blur,
        color: 0x000000,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    )
    o.rotation.x = -Math.PI / 2
    o.position.set(x, 0.026, z)
    o.renderOrder = 3
    car.add(o)
  }
  contact(0, 0, 6.8, 3.58, 0.93)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1])
      contact(1.37 * end, side * 0.83, 1.18, 0.69, 0.97)
    const lamp = new T.SpotLight(0xffdda2, 14, 13, 0.37, 0.67, 1.45)
    lamp.position.set(-2.21, 0.64, 0.6 * side)
    lamp.target.position.copy(lamp.position).add(beamDir)
    headlights.push(lamp)
    car.add(lamp, lamp.target)
  }
  return { paint, glass, tire, chrome, headlights }
}

const hdr =
  'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/belfast_sunset_puresky_2k.hdr'
export function skyLight(renderer, yard, house) {
  const { scene, sun } = yard
  const gen = new T.PMREMGenerator(renderer)
  // Also works offline. Blue zenith, pale horizon, a break in the clouds.
  const image = draw(
    (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      for (const [f, col] of [
        [0, '#172946'],
        [0.39, '#4c7597'],
        [0.5, '#b7c9dc'],
        [0.57, '#3c4954'],
        [1, '#142234'],
      ])
        g.addColorStop(f, col)
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      const light = c.createRadialGradient(
        0.708 * w,
        0.47 * h,
        1,
        0.708 * w,
        0.47 * h,
        h * 0.18,
      )
      light.addColorStop(0, '#ffcf98')
      light.addColorStop(1, '#f69d5600')
      c.fillStyle = light
      c.fillRect(0, 0, w, h)
    },
    512,
    256,
  )
  let env,
    loaded = false
  function setSky(tex, angle, intensity, ambient) {
    tex.mapping = T.EquirectangularReflectionMapping
    const next = gen.fromEquirectangular(tex)
    if (env) env.dispose()
    env = next
    scene.background = tex
    scene.backgroundRotation.y = angle
    scene.backgroundIntensity = intensity
    for (let world of [scene, house]) {
      world.environment = env.texture
      world.environmentRotation.y = angle
      world.environmentIntensity = world === scene ? ambient : ambient * 0.19
    }
  }
  setSky(image, 0, 0.089, 0.54)
  return (mode) => {
    sun.castShadow = mode !== 'Low'
    if (mode !== 'High' || loaded) return
    loaded = true
    // Find the sun in the source instead of assuming an equirectangular seam.
    new HDRLoader().setDataType(T.FloatType).load(
      hdr,
      (tex) => {
        const { data, width } = tex.image
        let max = 0,
          index = 0
        for (let i = 0; i < data.length; i += 4) {
          let b = data[i] + data[i + 1] + data[i + 2]
          if (b > max) {
            max = b
            index = i / 4
          }
        }
        const longitude = 2 * Math.PI * ((index % width) / width - 0.5)
        setSky(tex, longitude + (Math.PI * 5) / 12, 0.047, 0.31)
        gen.dispose()
      },
      undefined,
      () => {
        gen.dispose()
      },
    )
  }
}
