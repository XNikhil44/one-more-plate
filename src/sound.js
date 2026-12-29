import { atmosphere, weatherFilter, sting } from './score'
// Non-musical effects synthesized at runtime. All audio stays in the browser.
let ac,
  out,
  noise,
  reflections,
  air,
  room,
  muted = false
export function start() {
  if (ac) {
    ac.resume()
    return
  }
  ac = new AudioContext()
  out = ac.createGain()
  const limiter = ac.createDynamicsCompressor()
  limiter.threshold.value = -10
  limiter.ratio.value = 5
  out.connect(limiter).connect(ac.destination)
  // Short, asymmetric early returns from the walls. A larger, harder
  // sounding space below the kitchen and virtually no returns outside.
  reflections = ac.createGain()
  air = ac.createGain()
  air.connect(out)
  for (const [time, volume, side] of [
    [0.021, 0.19, -0.71],
    [0.033, 0.145, 0.55],
    [0.054, 0.096, -0.26],
    [0.081, 0.06, 0.41],
  ]) {
    const delay = ac.createDelay(0.1),
      gain = ac.createGain(),
      filter = ac.createBiquadFilter(),
      pan = ac.createStereoPanner()
    delay.delayTime.value = time
    gain.gain.value = volume
    pan.pan.value = side
    filter.frequency.value = 2300
    reflections
      .connect(delay)
      .connect(filter)
      .connect(gain)
      .connect(pan)
      .connect(out)
  }
  atmosphere(ac, out, air)
  acoustics(room || 'yard')

  out.gain.value = muted ? 0 : 0.64
  noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate)
  let a = noise.getChannelData(0)
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
  for (let [freq, v] of [
    [410, 0.061],
    [4800, 0.008],
  ]) {
    let src = ac.createBufferSource()
    src.buffer = noise
    src.loop = true
    let filter = ac.createBiquadFilter()
    filter.frequency.value = freq
    let gain = ac.createGain()
    gain.gain.value = v
    src.connect(filter).connect(gain).connect(air)
    src.start()
  }
}
export function toggle() {
  muted = !muted
  if (out) out.gain.value = muted ? 0 : 0.64
  return muted
}
function hit(f, end, v, d, delay = 0, hiss = false, pan = 0) {
  if (!ac) return
  let t = ac.currentTime + delay,
    s = hiss ? ac.createBufferSource() : ac.createOscillator(),
    g = ac.createGain(),
    p = ac.createStereoPanner()
  p.pan.value = pan
  if (hiss) {
    s.buffer = noise
    let filter = ac.createBiquadFilter()
    filter.frequency.value = f
    s.connect(filter).connect(g)
  } else {
    s.type = 'sine'
    s.frequency.setValueAtTime(f, t)
    s.frequency.exponentialRampToValueAtTime(end, t + d)
    s.connect(g)
  }
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(v, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  g.connect(p).connect(out)
  p.connect(reflections)
  if (hiss) s.start(t, Math.random() * Math.max(0.001, 3.995 - d))
  else s.start(t)
  s.stop(t + d)
}
export function fx(name, pan = 0, level = 1) {
  switch (name) {
    case 'visitor':
      hit(82, 34, 0.13 * level, 0.35, 0, false, pan)
      hit(580, 0, 0.13 * level, 0.34, 0.03, true, pan)
      break
    case 'taxi':
      hit(81, 42, 0.17, 3.8, 0, false, -0.75)
      hit(496, 0, 0.21, 3.8, 0.4, true, -0.68)
      break
    case 'static':
      hit(5100, 0, 0.13, 0.32, 0, true)
      break
    case 'gate':
      hit(890, 235, 0.038, 1.37)
      hit(440, 0, 0.23, 1.21, 0, true)
      hit(116, 42, 0.21, 0.51, 0.64)
      break
    case 'breath':
      hit(1710, 0, 0.18, 1.28, 0, true)
      break
    case 'sms':
      hit(170, 152, 0.12, 0.34)
      hit(170, 152, 0.12, 0.31, 0.32)
      break
    case 'step':
      hit(106, 44, 0.087, 0.25)
      hit(900, 0, 0.069, 0.21, 0, true)
      break
    case 'ring':
      for (let i = 0; i < 9; i++) {
        hit(1150, 1120, 0.056, 0.145, i * 0.071, false, 0.6)
        hit(1792, 1730, 0.025, 0.117, i * 0.071, false, 0.6)
      }
      break
    case 'storm':
      hit(221, 0, 0.65, 3.8, 0, true)
      hit(65, 27, 0.14, 2.3, 0.12)
      break
    case 'knock':
      for (let t of [0, 0.32, 0.79]) {
        hit(141, 49, 0.25, 0.46, t, false, -0.45)
        hit(1000, 0, 0.16, 0.148, t, true)
      }
      break
    case 'heat':
      hit(3800, 0, 0.1, 3.8, 0, true)
      hit(3820, 0, 0.09, 2, 1.65, true)
      break
    case 'alarm':
      hit(94, 26, 0.38, 1.84)
      hit(3250, 0, 0.29, 1.01, 0, true)
      break
    case 'heart':
      hit(76, 45, 0.15, 0.36)
      hit(82, 54, 0.079, 0.28, 0.19)
      break
    case 'plate':
      hit(1341, 1300, 0.057, 0.58)
      hit(2100, 2057, 0.026, 0.37, 0.016)
      break
    default:
      hit(830, 120, 0.061, 0.11)
      hit(1702, 0, 0.064, 0.12, 0, true)
  }
}

// A heel, delayed toe and a filtered scrape. Vary each contact so the
// visitor doesn't sound like the player's sample played louder.
export function foot(surface, pan = 0, level = 1, heavy = false) {
  const pitch = 0.91 + Math.random() * 0.18
  const [base, grain, ring, drag] = {
    wood: [126, 1170, 246, 0.19],
    tile: [197, 3650, 720, 0.09],
    gravel: [109, 4650, 114, 0.33],
    rug: [92, 603, 162, 0.24],
    stone: [135, 2700, 410, 0.19],
  }[surface]
  const f = base * pitch * (heavy ? 0.67 : 1),
    v = level * (heavy ? 1.32 : 0.82)
  hit(f, f * 0.41, 0.173 * v, 0.239, 0, false, pan)
  hit(grain, 0, 0.143 * v, drag, 0.001, true, pan)
  hit(ring * pitch, ring * 0.89, 0.045 * v, 0.147, 0.012, false, pan)
  hit(f * 0.8, f * 0.54, 0.094 * v, 0.174, 0.082, false, pan)
  hit(grain * 0.59, 0, 0.113 * v, drag, 0.096, true, pan)
  if (heavy) {
    hit(345, 0, 0.132 * v, 0.52, 0.13, true, pan)
    hit(97, 49, 0.042 * v, 0.414, 0.137, false, -pan * 0.44)
  }
  if (surface === 'wood' && Math.random() < 0.24)
    hit(337 * pitch, 239, 0.028 * v, 0.42, 0.12, false, pan)
  if (surface === 'gravel')
    for (let i = 0; i < 6; i++)
      hit(3700, 0, 0.041 * v, 0.055, Math.random() * 0.16, true, pan)
}
export function environment(name, pan = 0) {
  switch (name) {
    case 'soda':
      hit(1770, 429, 0.11, 0.087, 0, false, pan)
      hit(5740, 0, 0.086, 0.72, 0.033, true, pan)
      hit(311, 165, 0.052, 0.27, 0.53, false, pan)
      break
    case 'push':
      hit(114, 39, 0.27, 0.42, 0, false, pan)
      hit(510, 0, 0.17, 0.19, 0.012, true, pan)
      hit(245, 131, 0.095, 0.23, 0.07, false, pan)
      hit(936, 0, 0.094, 0.11, 0.13, true, pan)
      break
    case 'rail':
      // Palm on the rail, then the loose balusters rattle in their sockets.
      hit(134, 41, 0.34, 0.36, 0, false, pan)
      hit(1210, 0, 0.21, 0.125, 0, true, pan)
      for (const t of [0.076, 0.162, 0.27])
        hit(410, 216, 0.085, 0.125, t, false, pan)
      break
    case 'glass':
      hit(156, 68, 0.32, 0.27, 0, false, pan)
      hit(1170, 0, 0.21, 0.21, 0, true, pan)
      hit(1603, 1570, 0.042, 0.8, 0.036, false, pan)
      hit(480, 150, 0.14, 0.51, 0.21, false, pan)
      break
    case 'extension':
      for (let i = 0; i < 8; i++) {
        hit(998, 988, 0.057, 0.18, i * 0.077, false, pan)
        hit(1947, 1927, 0.034, 0.14, i * 0.077, false, pan)
      }
      break
    case 'scrape':
      hit(510, 0, 0.15, 1.5, 0, true, pan)
      hit(216, 82, 0.053, 1.15, 0.1, false, pan)
      hit(92, 41, 0.17, 0.36, 1.08, false, pan)
      break
    case 'coin':
      for (let i = 0; i < 4; i++) {
        const delay = [0, 0.157, 0.25, 0.298][i]
        hit(2850, 2330, 0.123 / (i + 1), 0.64, delay, false, pan)
        hit(1422, 1267, 0.134 / (i + 1), 0.45, delay, false, pan)
        hit(5320, 0, 0.19 / (i + 1), 0.089, delay, true, pan)
      }
      break
    case 'tap':
      hit(138, 62, 0.22, 0.33, 0, false, pan)
      hit(920, 0, 0.16, 0.1, 0, true, pan)
      break
    case 'pattern':
      for (let d of [0, 0.37, 1.38]) {
        hit(d ? 134 : 145, 57, 0.226, 0.36, d, false, pan)
        hit(d > 1 ? 735 : 410, 292, 0.069, 0.22, d, false, pan)
        hit(818, 0, 0.115, 0.125, d, true, pan)
      }
      break
    case 'latch':
      hit(1350, 0, 0.24, 0.12, 0, true, pan)
      hit(142, 0.45 * 142, 0.158, 0.27, 0.076, false, pan)
      break
    case 'hinge':
      hit(390, 123, 0.032, 0.7, 0, false, pan)
      hit(480, 0, 0.23, 0.83, 0.1, true, pan)
      hit(133, 49, 0.13, 0.32, 0.73, false, pan)
      break
    case 'splash':
      for (let i = 0; i < 7; i++) hit(4110, 0, 0.086, 0.76, 0.32 * i, true, pan)
      break
    case 'rustle':
      hit(3100, 0, 0.11, 0.48, 0, true, pan)
      hit(870, 0, 0.14, 0.36, 0.21, true, pan)
      break
    case 'crowd':
      for (let i = 0; i < 12; i++)
        hit(1670, 0, 0.053, 0.92, i * 0.21, true, pan)
      break
    case 'murmur': // indistinct voices through a wall; captions carry the words
      for (let i = 0; i < 9; i++) {
        let f = (pan < 0 ? 112 : 179) * (0.87 + Math.random() * 0.26),
          d = i * 0.193 + Math.random() * 0.056
        const v = 0.042 + Math.random() * 0.033
        hit(f, f * 0.94, v, 0.33, d, false, pan)
        hit(2 * f, 1.92 * f, v * 0.42, 0.29, d, false, pan)
        hit(1270, 0, v * 0.7, 0.3, d, true, pan)
      }
      break
    case 'crash':
      sting()
      hit(980, 0, 0.39, 1.52, 0, true, pan)
      hit(82, 28, 0.27, 1.8)
      hit(429, 116, 0.09, 0.44)
      for (let i = 0; i < 9; i++)
        hit(
          1200 + Math.random() * 1900,
          1070 + Math.random() * 800,
          0.026,
          0.46,
          0.07 + i * 0.051,
          false,
          0.49 * pan,
        )
      break
  }
}

export function acoustics(where) {
  room = where
  if (!ac) return
  weatherFilter(where)
  air.gain.setTargetAtTime(
    where === 'yard' ? 1.32 : where === 'cellar' ? 0.16 : 0.73,
    ac.currentTime,
    0.24,
  )
  reflections.gain.setTargetAtTime(
    where === 'yard' ? 0.06 : where === 'cellar' ? 1.7 : 0.85,
    ac.currentTime,
    0.13,
  )
}

// Two inharmonic partials and a short impact. Distinct even in mono.
export function utensil(dish) {
  const [f, pan] = { Plate: [1171, -0.32], Cup: [1640, 0], Bowl: [719, 0.32] }[
    dish
  ]
  hit(3400, 0, 0.053, 0.047, 0, true, pan)
  hit(f, f * 0.994, 0.084, 0.49, 0, false, pan)
  hit(2.18 * f, 2.17 * f, 0.037, 0.28, 0.002, false, pan)
}
