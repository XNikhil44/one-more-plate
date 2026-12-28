import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { random, blur } from './surfaces'

// A single low resolution mirrored pass covers the pavers and the road.
// The liquid edge stays fixed while the smaller waves move with the rain.
export function wetGround(scene) {
  const shader = Reflector.ReflectorShader
  const uniforms = { ...shader.uniforms, clock: { value: 0 } }
  const mirror = new Reflector(new T.PlaneGeometry(32, 16), {
    textureWidth: 384,
    textureHeight: 232,
    multisample: 0,
    clipBias: 0.003,
    shader: {
      uniforms,
      vertexShader: shader.vertexShader
        .replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec2 land;')
        .replace('vUv =', 'land=(modelMatrix*vec4(position,1.)).xz; vUv ='),
      fragmentShader: shader.fragmentShader
        .replace(
          'varying vec4 vUv;',
          `
 varying vec4 vUv; varying vec2 land; uniform float clock;
 float hash21(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5);}
 float n2(vec2 p){
 vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
 }`,
        )
        .replace(
          /vec4 base =[^;]+;\s*gl_FragColor =[^;]+;/,
          `
 float path=1.-smoothstep(1.03,1.19,abs(land.x));
 float area=max(path,smoothstep(9.95,10.1,land.y));
 if(area<.01)discard;
 float depth=smoothstep(.26,.68,.73*n2(land*1.1)+.27*n2(land*5.));
 float wave=n2(land*vec2(16.,42.)+vec2(clock*1.2,clock*2.9))-.5;
 vec2 projected=vUv.xy/vUv.w+vec2(.003,.017)*wave;
 vec2 delta=vec2(.004,.006)*(1.-depth);
 vec3 colorRef=texture2D(tDiffuse,projected).rgb*.52+
 (texture2D(tDiffuse,projected+delta).rgb+texture2D(tDiffuse,projected-delta).rgb)*.24;
 float grazing=1.-abs(normalize(cameraPosition-vec3(land.x,0.,land.y)).y);
 float dist=length(cameraPosition.xz-land);
 gl_FragColor=vec4(colorRef*vec3(.91,.99,1.1),area*(.036+.78*depth)*(.25+.75*grazing)*smoothstep(.25,4.,dist));
 `,
        ),
    },
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.position.set(0, 0.0165, 10.72)
  mirror.material.transparent = true
  mirror.material.depthWrite = false
  mirror.renderOrder = 1
  scene.add(mirror)
  const rings = new T.InstancedMesh(
    new T.RingGeometry(0.8, 1, 11),
    new T.MeshBasicMaterial({
      transparent: true,
      color: 0x9abac9,
      opacity: 0.19,
      depthWrite: false,
    }),
    128,
  )
  rings.renderOrder = 2
  rings.frustumCulled = false
  scene.add(rings)
  const locations = Array.from({ length: 128 }, (_, i) => [
    i < 70 ? (random() - 0.5) * 2.33 : (random() - 0.5) * 13,
    i < 70 ? 3 + random() * 6.9 : 10.2 + random() * 5,
    random(),
  ])
  const m = new T.Object3D()
  m.rotation.x = -Math.PI / 2
  const sheen = []
  for (const [x, z, col] of [
    [-0.2, 4, 0xfa9951],
    [-1.95, 11.48, 0xfcb367],
    [0.58, 6.8, 0x87b9da],
  ]) {
    const glow = new T.Mesh(
      new T.PlaneGeometry(1.16, 3.8),
      new T.MeshBasicMaterial({
        map: blur,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        color: col,
        opacity: 0.18,
      }),
    )
    glow.rotation.x = -Math.PI / 2
    glow.position.set(x, 0.019, z)
    scene.add(glow)
    sheen.push(glow)
  }
  let time = 0
  return (dt, active) => {
    time += dt
    mirror.visible = active
    mirror.material.uniforms.clock.value = time
    locations.forEach(([x, z, seed], i) => {
      const u = (seed + time * (1.9 + seed)) % 1
      m.position.set(
        x + 0.16 * Math.sin(i + Math.floor(time * (1.9 + seed) + seed)),
        0.021,
        z,
      )
      m.scale.setScalar(0.012 + 0.108 * u)
      if (u > 0.82) m.scale.setScalar(0.001)
      m.updateMatrix()
      rings.setMatrixAt(i, m.matrix)
    })
    rings.instanceMatrix.needsUpdate = true
    sheen.forEach(
      (o, i) => (o.material.opacity = 0.12 + 0.032 * Math.sin(i + time * 7)),
    )
  }
}

// The taxi has one fixed departure curve. Reconstruct the axle position at
// each droplet's birth instead of retaining a growing trail of particles.
export function wheelSpray(scene) {
  const count = 192,
    drop = new T.InstancedMesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        color: 0xb8d6e2,
        transparent: true,
        depthWrite: false,
        opacity: 0.49,
        side: T.DoubleSide,
      }),
      count,
    )
  drop.frustumCulled = false
  scene.add(drop)
  const m = new T.Object3D()
  return (age) => {
    drop.visible = age > 0.74 && age < 5.16
    if (!drop.visible) return
    for (let i = 0; i < count; i++) {
      const life = 0.32 + 0.14 * Math.sin(i * 19.47)
      const t = life * ((age / life + i * 0.617) % 1)
      const at = Math.max(0, age - t - 0.65)
      const side = i % 2 ? 1 : -1
      const velocity = 1.68 * at
      const distance = (1 - Math.exp(-3 * t)) * 0.3333
      const y =
        0.035 + (1.7 + 0.8 * Math.cos(2.43 * i)) * distance - 4.9 * t * t
      m.position.set(
        -3.53 -
          0.84 * at * at +
          (i % 4 < 2 ? -1.37 : 1.37) +
          distance * (0.43 + 0.18 * velocity),
        y,
        12.52 + side * (0.83 + distance * (0.28 + 0.3 * Math.sin(i))),
      )
      const w = y > 0 && at > 0.12 ? 0.005 + 0.003 * Math.cos(i) : 0
      m.scale.set(w, w * (2 + velocity * 0.48), 1)
      m.rotation.z = -0.4 - t * 2.8
      m.updateMatrix()
      drop.setMatrixAt(i, m.matrix)
    }
    drop.instanceMatrix.needsUpdate = true
  }
}
