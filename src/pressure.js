// The latch gives a short warning. A player can still catch it before
// the first swing. Once the weight comes off the door it cannot be re-grabbed.
export function braceState() {
  return { locked: null, seconds: 0, spent: false, shock: 0 }
}
export function resist(state, door, holding, dt) {
  if (state.spent || (state.locked && state.locked !== door)) return ''
  if (!holding) {
    if (!state.locked) return ''
    state.locked = null
    state.spent = true
    return 'slip'
  }
  const before = state.seconds
  state.locked = door
  state.seconds += dt
  if (state.seconds >= 2.45) {
    state.locked = null
    state.spent = true
    return 'repel'
  }
  if ([0.21, 1.03, 1.94].some((s) => before < s && state.seconds >= s)) {
    state.shock = 1
    return 'bump'
  }
  return 'push'
}

export function direction(dx, dz, yaw) {
  const forward = -dx * Math.sin(yaw) - dz * Math.cos(yaw)
  const right = dx * Math.cos(yaw) - dz * Math.sin(yaw)
  if (Math.abs(right) > 0.86 * Math.abs(forward))
    return right > 0 ? 'RIGHT' : 'LEFT'
  return forward < 0 ? 'BEHIND' : 'AHEAD'
}
