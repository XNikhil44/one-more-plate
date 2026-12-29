import * as T from 'three'

// Move the two ends of a drop together in the vertex shader. The static
// start heights and fall rates are uploaded once, even during CCTV playback.
export function rainField(
  points,
  floor,
  span,
  baseSpeed,
  variation,
  tint,
  opacity,
) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(points, 3))
  const phase = new Float32Array((points.length / 3) * 2)
  for (let i = 0; i < points.length; i += 6) {
    const j = (i / 3) * 2
    phase[j] = phase[j + 2] = points[i + 1] - floor
    phase[j + 1] = phase[j + 3] = baseSpeed + variation(i)
  }
  geometry.setAttribute('fall', new T.BufferAttribute(phase, 2))
  const clock = { value: 0 }
  const material = new T.LineBasicMaterial({
    color: tint,
    transparent: true,
    opacity,
    depthWrite: false,
  })
  material.customProgramCacheKey = () => 'rain-' + span
  material.onBeforeCompile = (shader) => {
    shader.uniforms.rainTime = clock
    shader.vertexShader =
      'attribute vec2 fall; uniform float rainTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed.y += mod(fall.x - rainTime * fall.y, ' +
          span.toFixed(3) +
          ') - fall.x;',
      )
  }
  const lines = new T.LineSegments(geometry, material)
  return {
    lines,
    step(dt) {
      clock.value += dt
    },
  }
}
