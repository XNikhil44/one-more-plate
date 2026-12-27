export const times = [
  '10:18',
  '10:21',
  '10:26',
  '10:31',
  '10:38',
  '10:41',
  '10:47',
  '10:53',
  '10:54',
  '11:02',
]
export const tasks = [
  'Slide the bolt on the front door.',
  'Get the rajma from the kitchen fridge.',
  'Heat dinner on the stove.',
  'Eat at the dining table.',
  'Answer the red landline.',
  'Read Nani’s recipe book in the bedroom.',
  'Open the cash tin beside the book.',
  'Hide in the wooden wardrobe!',
  'Stay quiet.',
  'Leave through the front door or serve the second plate.',
]
export const texts = [
  [0, 'Reached? Bolt the door first. Warm the rajma. Packing can wait.'],
  [0, 'Nani kept candles on the table. Leave one burning for her tonight.'],
  [1, 'Kitchen is on the right as you come in. Check the fridge.'],
  [
    3,
    'Doctor says I’ll need this plaster for six weeks. Eat before it gets cold.',
  ],
  [4, 'Did you just call me from the house?'],
  [5, 'Kabir. I disconnected that phone in March.'],
  [
    5,
    'Look at the little TV by the front door. Check all three cameras. Then find Nani’s book in the bedroom.',
  ],
  [
    6,
    'Remember the game she played with you on birthdays? She used the same numbers for her cash tin.',
  ],
  [
    9,
    'They came to my ward asking me to sign a return slip. I fell trying to get away.',
  ],
  [
    9,
    'I knew which boy I brought home. I used to sit on the kitchen floor till you fell asleep.',
  ],
  [9, 'Take the key and go. Please. You’re my son.'],
]
export const targets = {
  monitor: [-1.34, 1.19, 3.49, 'Watch CCTV'],
  hatch: [4.78, 0.11, -0.457, 'Kitchen hatch'],
  door: [1.55, 1.31, 4.02, 'Front door'],
  fridge: [7.48, 1.27, -2.32, 'Fridge'],
  stove: [5.99, 1.27, -2.79, 'Stove'],
  plate: [-0.44, 0.865, 0.13, 'Dinner plate'],
  phone: [3.18, 1.03, 1.55, 'Landline'],
  book: [-5.38, 0.88, 0.17, 'Recipe book'],
  tin: [-6.42, 1, 0.19, 'Cash tin'],
  closet: [-7.13, 1.33, 1.86, 'Wardrobe'],
  window: [0, 1.62, -3.24, 'Window'],
  second: [0.47, 0.873, 0.13, 'Second plate'],
}
export const actions = [
  'door',
  'fridge',
  'stove',
  'plate',
  'phone',
  'book',
  'tin',
  'closet',
  null,
  'door',
]
export const labels = [
  'Bolt the door',
  'Take cold rajma',
  'Light the stove',
  'Eat dinner',
  'Pick up',
  'Read Nani’s book',
  'Try the combination',
  'Get inside',
  '',
  'Leave the house',
]
export const code = '213'
export function allowed(x, z, blocks) {
  const inside = (a, b, c, d) => x >= a && x <= b && z >= c && z <= d
  const inHouse =
    inside(-3.43, 3.43, -3.24, 4.01) ||
    inside(4.15, 7.82, -3.24, 0.07) ||
    inside(3.4, 4.17, -2.12, -0.98) ||
    inside(-7.82, -4.15, -0.03, 4.02) ||
    inside(-4.17, -3.4, 1.27, 2.43)
  return (
    inHouse &&
    !blocks.some(([a, b, c, d]) =>
      inside(a - 0.21, b + 0.21, c - 0.21, d + 0.21),
    )
  )
}
export const ending = {
  release: [
    'No balance due',
    'The paper split down the middle. For the first time I heard his voice without the whistle. “Can we go home now?”',
    'At dawn, Ma brought two cups of tea out to the hospital steps. One with sugar, one without. She knew which was which.',
  ],
  door: [
    'The last bus',
    'Ma recognised me the moment I stepped into the ward. She never asked me to prove a thing. We caught the six o’clock bus out of Kairi Bend.',
    'Three rows behind us, a boy was trying to sleep. He asked the conductor to leave the light on.',
  ],
  second: [
    'A seat for both of us',
    'He tore the last roti into two pieces. He gave me the bigger half. Nani had taught us both to do that. At the gate, a cook crossed out “return” and wrote “two mouths”.',
    'My phone buzzed. Ma again. “Kabir, why is there a third plate outside my ward?”',
  ],
}
