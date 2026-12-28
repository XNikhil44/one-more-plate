// The dinner choice survives every checkpoint, including the failed hunt.
export const spoonMark = (spoon) => (spoon === 'bent' ? 'NI' : 'KA')
export const otherMark = (spoon) => (spoonMark(spoon) === 'KA' ? 'NI' : 'KA')
export const canName = (rite) => rite.tag === true && rite.signature === 'eye'
export const lullaby = ['Plate', 'Plate', 'Plate', 'Cup', 'Bowl', 'Bowl']
export function tapDish(index, dish) {
  if (index === lullaby.length) return index
  return lullaby[index] === dish ? index + 1 : 0
}
export function cellarGoal(rite, extinguished) {
  if (!rite.jar) return 'jars'
  if (!rite.song) return 'dishes'
  return extinguished === 3 ? 'ledger' : 'candles'
}
