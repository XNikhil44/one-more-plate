// All paths lead to the same rescue. Signing the receipt in your own
// name leaves ink to remove. A missing school badge has a carbon copy.
export function afterLedger(signature) {
  return signature === 'kabir' ? 'washName' : 'place'
}
export function grip(progress, engaged, dt, seconds) {
  return Math.max(
    0,
    Math.min(1, progress + dt * (engaged ? 1 / seconds : -0.62)),
  )
}
export function restoreFinale(data) {
  if (data.step !== 9) return ''
  if (data.endingChoice) return 'ledger'
  if (['washName', 'place', 'rescue', 'run', 'tea'].includes(data.beat))
    return data.beat
  // Old saves skipped the rescue. Resume those at the open ledger.
  return data.rite?.ledger || data.beat === 'key' ? 'ledger' : ''
}
export const finale = {
  washName: [
    'sink',
    'Hold E at the sink to wash your name off the receipt.',
    'Wash away the ink',
  ],
  place: [
    'second',
    'Lay the two spoons on the second plate in the dining room.',
    'Place the spoons',
  ],
  rescue: [
    'hatch',
    'Free Neel. Hold E at the kitchen hatch.',
    'Lift the hatch',
  ],
}
export function raiseAlarm(dist, seen, crouch, light, previous, dt) {
  const rate = !seen ? -1.45 : light || dist < 1.8 ? 3.7 : crouch ? 0.74 : 1.8
  return Math.max(0, Math.min(1, previous + dt * rate))
}
