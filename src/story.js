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
  [
    0,
    'Reached? Bolt the door. Put the box by the TV on my bed before it gets damp.',
  ],
  [0, 'Nani kept candles on the table. Leave one burning for her tonight.'],
  [
    1,
    'The little kitchen radio still works. Tell me who wins. Dinner is in the fridge. Save the good spoon for me.',
  ],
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
  [
    9,
    'The little key opens the kitchen hatch. Check the jars. Leave the one with your spoon’s mark alone.',
  ],
]
export const targets = {
  parcel: [-0.9, 0.983, 3.61, 'Box beside the TV'],
  bed: [-5.42, 0.94, 3.49, 'Bed'],
  radio: [6.92, 1.13, -0.32, 'Radio'],
  cutlery: [5.512, 0.78, -2.37, 'Cutlery drawer'],
  sink: [4.89, 1.07, -2.91, 'Sink'],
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
  neel: [
    'Hazri',
    'I called him Neel. For the first time he turned around without checking who else was in the room. At the hospital he told the chaiwala, “I’ll pay for my own tea.”',
    'Ma slid the two glasses apart with her good hand. “Meri kaun laayega?” Who’s getting mine? We both got up.',
  ],
  release: [
    'No balance due',
    'The driver reached over and turned the heater up. A voice in the back seat, my voice without the whistle, said, “Can we go home now?”',
    'At dawn Ma put both glasses on the sill. The empty bench creaked and sank an inch. She smiled. “Aaram se baith, beta.”',
  ],
  door: [
    'The last bus',
    'Ma recognised me the moment I stepped into the ward. She never asked me to prove a thing. We caught the six o’clock bus out of Kairi Bend.',
    'Three rows behind us, a boy was trying to sleep. Ma moved her bag off the empty seat beside her. She kept her hand there until the last stop.',
  ],
  second: [
    'A seat for both of us',
    'I looked back through the taxi window. A cook at the gate crossed out “return” and wrote “two mouths”. The other boy waved with half a roti still in his hand.',
    'My phone buzzed. Ma again. “Kabir, why is there a third plate outside my ward?”',
  ],
}

// This order is shared by the gallery hotkeys and the story ending cards.
export const finaleRoutes = [
  ['door', 'I', 'Take the slips upstairs and try the front door.'],
  ['second', 'II', 'Take the slips upstairs and serve the second plate.'],
  ['release', 'III', 'Tear both slips together at the cellar ledger.'],
  [
    'neel',
    'IV',
    'Lift the bedside drawer lining, sign with the kitchen eye, then call him Neel at the ledger.',
  ],
]
