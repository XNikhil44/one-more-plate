// A signal takes time to resolve. Leaving a channel banks only completed views.
export const exposureTime = [2.2, 3.8, 2.4]
export function watched(mask, channel, seconds) {
  return seconds >= exposureTime[channel] ? mask | (1 << channel) : mask
}
export function smooth(value) {
  const p = Math.max(0, Math.min(1, value))
  return p * p * (3 - 2 * p)
}
// The visitor moves on the stairs, never in camera space. He waits out
// players looking elsewhere, but always yields the path on approach.
export function watchState() {
  return { age: 0, gaze: 0, hidden: 0, retreat: 0, strike: false, done: false }
}
export function onStairs(s, dt, looking, distance, hidden = false) {
  if (s.done) return ''
  const before = s.age
  s.age += dt
  if (s.retreat > 0) {
    s.retreat += dt
    if (s.retreat >= 1.55) {
      s.done = true
      return 'gone'
    }
    return ''
  }
  if (distance < 1.45 || s.age > 18) {
    s.retreat = dt
    return 'leave'
  }
  if (s.age >= 2.7) {
    s.hidden = hidden ? s.hidden + dt : 0
    if (s.hidden >= 1.3) {
      s.retreat = dt
      return 'evaded'
    }
    if (looking && !hidden) s.gaze += dt
    else s.gaze = Math.max(0, s.gaze - dt * 0.66)
  }
  if (s.gaze >= 1.45) {
    s.strike = true
    s.retreat = dt
    return 'strike'
  }
  if (before < 2.7 && s.age >= 2.7) return 'stop'
  if ([0.52, 1.18, 1.89].some((a) => before < a && s.age >= a)) return 'step'
  return ''
}
export function stairPosition(s) {
  return (
    -6.18 -
    2.66 * smooth(s.age / 2.72) +
    3.96 * smooth((s.retreat - 0.28) / 1.26)
  )
}
// Integrate the exponential velocity over a frame. This keeps travel identical
// at 30, 60 and 144 Hz, even during a change of direction or sudden stop.
export function glide(v, target, rate, dt) {
  const change = (target - v) * -Math.expm1(-rate * dt)
  return [v + change, target * dt - change / rate]
}

// Independently time the low-bandwidth security picture. Exposure, sound
// cues and the signal meter continue on the game clock, including slow frames.
export function feedFrame(seconds) {
  return Math.floor(seconds * 24 + 1e-7)
}
