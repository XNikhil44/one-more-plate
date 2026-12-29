export const rise = 3.34
export const flight = (x, z) => z < -0.62 && z > -2.49 && x < -3.43
export const stairHeight = (x) =>
  rise * Math.min(1, Math.max(0, (-4.18 - x) / 5.1))
export function levelAt(high, x, z) {
  if (!high && x <= -9.28) return true
  if (high && flight(x, z) && x > -9.28 && x < -8.9) return false
  return high
}
export const upperBlocks = [
  [-11.6, -10.85, 0.35, 3.35],
  [-9.15, -6.75, 3.43, 4.42],
  [-6.32, -5.35, 2.71, 3.66],
  [-2.06, 0.51, 2.18, 4.4],
  [1, 2.18, 3.59, 4.4],
  [2.95, 3.85, 0.37, 2.28],
  [-2.58, -1.18, -3.8, -2.85],
  [0.84, 3.34, -3.73, -2.07],
  [2.5, 3.95, -1.56, -0.5],
]
export function upstairs(x, z) {
  if (x < -11.15 || x > 3.43 || z < -3.24 || z > 4.02) return false
  if (x < -4.14) {
    // Two balustrades around the stairwell. Only the landing connects.
    if (x > -9.04 && x < -5.46 && z < -0.43) return false
    if (x > -9.28 && x < -5.46 && z < -0.43 && !(z < -0.98 && z > -2.1))
      return false
  } else if (x < -3.44) {
    if (Math.abs(z - 1.85) > 0.56 && Math.abs(z + 1.55) > 0.56) return false
  } else if (Math.abs(z) < 0.31) return false
  return !upperBlocks.some(
    ([a, b, c, d]) => x > a - 0.2 && x < b + 0.2 && z > c - 0.2 && z < d + 0.2,
  )
}
export const upstairsTargets = {
  monitor: [-8.66, rise + 1.275, 3.51, 'Watch CCTV'],
  basin: [-1.84, rise + 1.12, -2.93, 'Washroom basin'],
  glass: [-1.84, rise + 1.86, -3.38, 'Mirror'],
  bedside: [1.58, rise + 0.75, 3.7, 'Bedside drawer'],
  writing: [-7.88, rise + 0.94, 3.6, 'Writing desk'],
}
export const highBeats = {
  drip: [
    'basin',
    'Up the stairs beside the dining room window. Find the running tap.',
    'Turn off the upstairs tap',
  ],
  steam: [
    'glass',
    'Wipe the washroom mirror above the basin.',
    'Wipe the mirror',
  ],
  drawer: [
    'bedside',
    'Check the drawer by the upstairs bed.',
    'Slide the drawer open',
  ],
  lining: [
    'bedside',
    'A corner of the drawer lining is curled up.',
    'Check the paper',
  ],
  paperTrail: [
    'writing',
    'Take the torn page to the writing desk on the landing.',
    'Fit the paper to the ledger',
  ],
}
