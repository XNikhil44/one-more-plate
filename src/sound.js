// Non-musical effects synthesized at runtime. All audio stays in the browser.
let ac,
  out,
  noise,
  muted = false
export function start() {
  if (ac) {
    ac.resume()
    return
  }
  ac = new AudioContext()
  out = ac.createGain()
  out.connect(ac.destination)
  out.gain.value = muted ? 0 : 0.64
  noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate)
  let a = noise.getChannelData(0)
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
  for (let [freq, v] of [
    [410, 0.14],
    [4800, 0.022],
  ]) {
    let src = ac.createBufferSource()
    src.buffer = noise
    src.loop = true
    let filter = ac.createBiquadFilter()
    filter.frequency.value = freq
    let gain = ac.createGain()
    gain.gain.value = v
    src.connect(filter).connect(gain).connect(out)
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
  s.start(t)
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
