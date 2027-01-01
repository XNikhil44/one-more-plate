// The Night Kitchen kept its instructions on three separate objects.
export const rites = {
  album: [
    'bed',
    'Find the date on the photo in the bedroom box.',
    'Turn over the photograph',
  ],
  frequency: [
    'radio',
    'Tune the kitchen radio to the date on the photo.',
    'Plug it in and tune',
  ],
  venture: [
    'door',
    'Go out through the front door. Take the torch.',
    'Slide back the bolt',
  ],
  search: [
    'letter',
    'Search the red postbox, rain barrel and garden shrine.',
    'Search',
  ],
  returnHome: ['porch', 'Get back inside No. 6.', 'Open the front door'],
  wash: [
    'sink',
    'Wash the mud off the little brass disc at the sink.',
    'Wash the disc',
  ],
  heatSeal: ['stove', 'Soften the black wax on the stove.', 'Melt the wax'],
  trace: [
    'plate',
    'Lay out the three offerings at your place.',
    'Trace the circle',
  ],
  bind: [
    'plate',
    'Seal the circle. Use J to review the three inscriptions.',
    'Choose the next offering',
  ],
  witness: [
    'window',
    'Look through the window. Hold R to hear the count.',
    'Listen to the count',
  ],
  chooseName: [
    'plate',
    'Go back to the table. Decide whose name to bind.',
    'Press the seal',
  ],
}
export const keepsakes = {
  letter: [
    'Thread',
    'The red thread',
    'A loop of thread is caught in the flap. Nani stitched two names into it, picked one out and left the holes.',
    'Tie me last, after the brass has cooled.',
  ],
  barrel: [
    'Salt',
    'The floating bottle',
    'A medicine bottle bobs against the rim. A pinch of salt is still dry inside. There are tiny teeth marks on the cork.',
    'Pour me first. A little shore for the lost to stand on.',
  ],
  shrine: [
    'Brass',
    'The brass disc',
    'Under the oil lamp sits a muddy disc on a chain. One side is stamped with the Night Kitchen eye. The other is sealed in black wax.',
    'Set me between the shore and the knot.',
  ],
}
export const countLines = [
  ['OUTSIDE', '“Number six. One boy came in.”'],
  ['A SECOND VOICE', '“Two shadows at the table.”'],
  [
    'THE FIRST VOICE',
    '“If he signs his own name, we collect him. If he gives us the kitchen, cut the line.”',
  ],
  ['THE BOY, BESIDE ME', '“You do remember how she signed the receipts?”'],
  [
    'KABIR',
    'Nani never signed her name. She drew an eye. The kitchen itself owed the debt.',
  ],
]
export const entries = Object.keys(keepsakes)
export const rings = ['barrel', 'shrine', 'letter']
export function offeringOrder(placed, name) {
  return rings[placed] === name ? placed + 1 : 0
}
export function dialSignal(dial) {
  return Math.max(0, 1 - Math.abs(719 - dial) / 33)
}
export function music(step, beat, area) {
  if (beat === 'run' || step === 7) return 'chase'
  if (step === 8) return ''
  if (area === 'cellar' || ['trace', 'bind', 'chooseName'].includes(beat))
    return 'rite'
  if (['witness', 'frequency', 'listen', 'below'].includes(beat)) return ''
  if (step >= 4 || ['check', 'blackout', 'leak'].includes(beat)) return 'dread'
  return ''
}

// Return circuit on the kitchen's hand-operated exchange.
// A room number can only appear once. The notes imply a unique order.
export const wires = {
  wardrobe: [
    'closet',
    'Look for a service card in the bedroom wardrobe.',
    'Check the coat pockets',
  ],
  kitchenLine: [
    'fridge',
    'Find the lunch rota on the kitchen fridge.',
    'Read the rota',
  ],
  receiver: [
    'phone',
    'Trace the dead line at the red telephone.',
    'Unscrew the receiver',
  ],
  exchange: [
    'monitor',
    'Reconnect the three rooms at the upstairs CCTV desk.',
    'Open the patch panel',
  ],
}
export const slips = {
  wardrobe: [
    'Coat pocket',
    '4  /  BEDROOM',
    'A yellow service ticket. The paper smells of cloves. “The bedroom takes the call immediately after the kitchen.”',
  ],
  kitchenLine: [
    'Lunch rota',
    '6  /  KITCHEN',
    'Nani filled the Tuesday shift every week for nineteen years. A message underneath reads “The kitchen may never answer first.”',
  ],
  receiver: [
    'Inside the receiver',
    '2  /  HALL',
    'A second pair of wires winds around the disconnected lead. “Once all three rooms answer, lift the bolt on the tap.”',
  ],
}
export function connected(keys) {
  return (
    keys.length === 3 &&
    new Set(keys).size === 3 &&
    keys.includes(2) &&
    keys.includes(4) &&
    keys.includes(6) &&
    keys.indexOf(6) > 0 &&
    keys.indexOf(4) === keys.indexOf(6) + 1
  )
}
export function beamRisk(x, z, sweep, crouching, torch) {
  if (Math.abs(x) > 3.45 || z < -3.12) return false
  const width = 0.55 + 0.14 * (z + 3.24)
  return (
    (torch || !crouching) && Math.abs(x - (sweep * (z + 3.24)) / 4.2) < width
  )
}
