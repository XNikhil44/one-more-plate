import { finale } from './hazri.js'
import { highBeats } from './storey.js'
import { rites, wires } from './rites.js'
// Extra beats within the original checkpoint numbers, in story order.
export const beats = {
  ...highBeats,
  ...rites,
  ...wires,
  pack: [
    'parcel',
    'Pick up the last box on the hall table.',
    'Pick up the box',
  ],
  store: ['bed', 'Put the box on Nani’s bed.', 'Set down the box'],
  cricket: ['radio', 'Turn on the kitchen radio.', 'Tune the radio'],
  rest: [
    'window',
    'Take a moment at the dining room window.',
    'Watch the rain',
  ],
  cutlery: [
    'cutlery',
    'Slide out the kitchen drawer just right of the sink.',
    'Open cutlery drawer',
  ],
  spoons: ['cutlery', 'Look inside the drawer.', 'Pick a spoon'],
  fridge: ['fridge', 'Open the fridge.', 'Pull the handle'],
  take: ['fridge', 'Take Ma’s steel tiffin.', 'Take the tiffin'],
  ladle: ['stove', 'Pick up the hot dinner.', 'Lift the bowl'],
  serve: [
    'plate',
    'Carry the bowl to your place at the table.',
    'Serve dinner',
  ],
  clear: ['plate', 'Pick up your dirty plate.', 'Clear the table'],
  rinse: ['sink', 'Rinse your plate at the kitchen sink.', 'Run the tap'],
  leak: ['sink', 'Turn off the tap. Listen.', 'Turn it off'],
  listen: [
    'door',
    'Stand by the front door and hold R to listen.',
    'Hold R to listen',
  ],
  check: ['window', 'Check the big window.', 'Wipe the glass'],
  blackout: [
    'radio',
    'The radio came back on. Switch it off.',
    'Unplug the radio',
  ],
  inspect: [
    'bed',
    'Look in the box on Nani’s bed downstairs.',
    'Lift the flaps',
  ],
  below: [
    'hatch',
    'Someone is tapping below the kitchen floor. Hold R at the hatch.',
    'Hold R to listen',
  ],
  reply: ['hatch', 'Tap the hatch three times in reply.', 'Tap the wood'],
  ...finale,
}
export const lines = [
  [
    'WINDOW   /   10:25 PM',
    'Sheeshe pe do boondein. Nani hamesha chhoti waali pe biscuit lagaati thi.',
  ],
  [
    'RADIO   ·   SPORTS',
    '“Two needed off the last ball … and he’s hit it straight through the covers!”',
  ],
  ['MA   ·   SMS', '“Cake ka kone waala piece rakha mere liye?”'],
  ['KABIR', '“Poora beech kha liya. Chaar kone chhode hain.”'],
  ['MA   ·   SMS', '“Achha. Tu kha le. Main line pe hoon.”'],
]
export const whispers = [
  ['BADRI  /  PORCH', '“Sharda, chhatri neeche kar.”'],
  ['WOBADRI  /  PORCH', '“Kha raha hai. Rehne de.”'],
  ['BADRI  /  PORCH', '“Kha chuka. Chammach abhi bhi baj rahi hai.”'],
  ['WOBADRI  /  PORCH', '“Kyunki woh toh idhar hai.”'],
  ['RIGHT AGAINST THE WOOD', '“Kabir. Kaan hata.”'],
]
export function volumePan(dx, dz, yaw) {
  const d = Math.hypot(dx, dz)
  return {
    pan: (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(d, 0.001),
    level: Math.min(1.18, 3.2 / Math.max(1, d)),
  }
}
export function shortTurn(from, to, rate, dt) {
  const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from))
  return from + delta * (1 - Math.exp(-rate * dt))
}
export function followRoute(p, points, budget) {
  let travelled = 0,
    heading
  while (points.length && budget > 0.00001) {
    let [a, b] = points[0],
      dx = a - p.x,
      dz = b - p.z,
      len = Math.hypot(dx, dz)
    if (len < 0.001) {
      points.shift()
      continue
    }
    const d = Math.min(budget, len)
    heading = Math.atan2(dx, dz)
    p.x += (dx * d) / len
    p.z += (dz * d) / len
    travelled += d
    budget -= d
    if (len <= d) points.shift()
  }
  return { travelled, heading }
}
export function shorten(path, x, z, clear, canWalk) {
  // Pull the steering point past collinear grid cells and open corners.
  if (path.length < 2) return path
  let result = []
  for (let i = 0; i < path.length; ) {
    let k = path.length - 1
    while (k > i && !clear(x, z, ...path[k], canWalk)) k--
    result.push(path[k])
    ;[x, z] = path[k]
    i = k + 1
  }
  return result
}

export const belowLines = [
  ['BENEATH THE FLOOR', 'Two taps on a bowl. One on a cup. Then … nothing.'],
  ['A BOY', '“I can’t remember what comes next.”'],
  [
    'KABIR',
    'We used to do this in the dark. Nani on one side of the wall. Me on the other.',
  ],
  ['A BOY', '“If you’re still there, finish it. Please.”'],
]
export function turnKey(current, engaged, dt) {
  return Math.max(0, Math.min(1, current + (engaged ? dt / 1.48 : -dt * 0.7)))
}
