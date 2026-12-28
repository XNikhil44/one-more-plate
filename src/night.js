// Positions use the same world units as the house. The yard and cellar
// each have a local origin, so their lights never leak through the house.
export const yardTargets = {
  barrel: [-4.67, 1.08, 3.06, 'Search the rain barrel'],
  shrine: [3.29, 1.12, 5.58, 'Lift the oil lamp'],
  gate: [0, 1.25, 9, 'Unbolt the gate'],
  porch: [0, 1.27, 0.32, 'Unlock No. 6'],
  letter: [2.08, 1.2, 9, 'Read the collection notice'],
}
export const cellarTargets = {
  jars: [-3.18, 1.54, 0.75, 'Read the jar labels'],
  thali: [3.28, 1.43, 0.04, 'Strike the plate'],
  dishes: [3.28, 1.52, 0.75, 'Strike the cup'],
  katori: [3.28, 1.47, 1.46, 'Strike the bowl'],
  moon: [-2.58, 1.17, -1.9, 'Moon'],
  eye: [2.58, 1.17, -1.9, 'Eye'],
  hand: [0, 1.17, -3.5, 'Hand'],
  ledger: [0, 0.94, 0.05, 'Ledger'],
  stairs: [0, 2.82, 6.85, 'Return upstairs'],
}
export const feeds = [
  {
    name: 'Front gate',
    mark: 'hand',
    from: [-2.3, 3.1, 4.65],
    at: [0, 1.08, 9],
  },
  {
    name: 'Dining room',
    mark: 'eye',
    from: [-3.3, 2.8, 3.04],
    at: [0.38, 1, -0.56],
  },
  {
    name: 'Cold store',
    mark: 'moon',
    from: [2.84, 2.96, 2.98],
    at: [-0.2, 1, -1.36],
  },
]
export const sequence = feeds.map((f) => f.mark).reverse()
export function snuff(lit, mark) {
  if (lit >= sequence.length || sequence.indexOf(mark) < lit) return lit
  return sequence[lit] === mark ? lit + 1 : 0
}
export const yardHeight = (z) => Math.min(0.32, Math.max(0, (2.9 - z) * 0.32))
export const cellarHeight = (z) => Math.max(0, (z - 3) * 0.46)
export function yardAllowed(x, z, open) {
  if (x > 2.84 && Math.abs(z - 5.58) < 0.58) return false
  if (z < 0.79 || z > 13.4) return false
  if (z >= 8.52 && z <= 9.48) return open && Math.abs(x) < 0.84
  if (z > 9.48) return Math.abs(x) < 5.35
  return Math.abs(x) < (z < 3.16 ? 1.47 : 3.62)
}
export function cellarAllowed(x, z) {
  if (z > 2.97) return Math.abs(x) < 0.94 && z < 6.68
  if (Math.abs(x) > 3.22 || z < -3.74) return false
  if (Math.abs(x) < 0.99 && Math.abs(z - 0.05) < 0.78) return false
  for (const k of sequence) {
    const [a, , b] = cellarTargets[k]
    if (Math.hypot(x - a, z - b) < 0.66) return false
  }
  return true
}
// A short reaction window allows players to read the cue before silence matters.
export function tension(elapsed, noise, held, dt) {
  if (elapsed < 13 || elapsed >= 18) return noise
  return Math.max(0, noise + dt * (held ? -0.9 : 0.55))
}

// A clear segment lets the visitor take a direct step. Otherwise use the
// collision grid that the player uses, including chair and doorway margins.
export function clearPath(x, z, a, b, walkable) {
  const n = Math.ceil(Math.hypot(a - x, b - z) / 0.09)
  for (let i = 1; i <= n; i++) {
    if (!walkable(x + ((a - x) * i) / n, z + ((b - z) * i) / n)) return false
  }
  return true
}
export function searchRoute(x, z, a, b, walkable) {
  if (clearPath(x, z, a, b, walkable)) return [[a, b]]
  const size = 0.2
  const queue = [[x, z, null]],
    used = new Set()
  for (let i = 0; i < queue.length && i < 5000; i++) {
    const current = queue[i],
      [u, v] = current
    if (Math.hypot(a - u, b - v) < 0.39 && clearPath(u, v, a, b, walkable)) {
      const path = [[a, b]]
      let node = current
      while (node[2]) {
        path.push(node.slice(0, 2))
        node = node[2]
      }
      return path.reverse()
    }
    for (const [dx, dz] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const q = u + dx * size,
        r = v + dz * size,
        k = Math.round((q - x) / size) + ',' + Math.round((r - z) / size)
      if (used.has(k) || !walkable(q, r)) continue
      used.add(k)
      queue.push([q, r, current])
    }
  }
  return []
}
