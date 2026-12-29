import { clearPath, searchRoute } from './night.js'
import { shorten } from './chapters.js'

// Static house floor plan. Moving doors stay in the steering code so the
// visitor can still reach, wait at and push a door. Edges include clearance.
export function houseRouter(free) {
  const width = 83,
    height = 45,
    size = width * height
  const X = (i) => ((i % width) - 41) * 0.2,
    Z = (i) => (Math.floor(i / width) - 20) * 0.2
  const open = new Uint8Array(size),
    edges = new Uint8Array(size)
  const offsets = [1, width, -1, -width]
  const queue = new Int16Array(size),
    parent = new Int16Array(size)
  for (let i = 0; i < size; i++) open[i] = free(X(i), Z(i))
  for (let i = 0; i < size; i++)
    if (open[i]) {
      for (let k = 0; k < 2; k++) {
        const j = i + offsets[k]
        if (
          open[j] &&
          (k || j % width) &&
          clearPath(X(i), Z(i), X(j), Z(j), free)
        ) {
          edges[i] |= 1 << k
          edges[j] |= 1 << (k + 2)
        }
      }
    }
  function nearest(x, z) {
    const center = (Math.round(z * 5) + 20) * width + Math.round(x * 5) + 41
    let index = -1,
      dist = 0.39 * 0.39
    for (const dz of [0, -width, width])
      for (const dx of [0, -1, 1]) {
        const cell = center + dz + dx
        if (!open[cell]) continue
        const score = (X(cell) - x) ** 2 + (Z(cell) - z) ** 2
        if (score < dist && clearPath(x, z, X(cell), Z(cell), free)) {
          dist = score
          index = cell
        }
      }
    return index
  }
  return (x, z, a, b) => {
    if (clearPath(x, z, a, b, free)) return [[a, b]]
    const start = nearest(x, z),
      end = nearest(a, b)
    if (start >= 0 && end >= 0) {
      parent.fill(-1)
      parent[start] = start
      queue[0] = start
      let tail = 1
      for (let i = 0; i < tail && parent[end] < 0; i++) {
        const cell = queue[i],
          exits = edges[cell]
        for (let dir = 0; dir < 4; dir++) {
          // Prefer horizontal links first, towards the next doorway.
          const k = (dir + (end % width < cell % width ? 2 : 0)) % 4
          const next = cell + offsets[k]
          if (exits & (1 << k) && parent[next] === -1) {
            queue[tail++] = next
            parent[next] = cell
          }
        }
      }
      if (parent[end] >= 0) {
        const path = [[a, b]]
        for (let cell = end; cell !== start; cell = parent[cell]) {
          path.push([X(cell), Z(cell)])
        }
        path.push([X(start), Z(start)])
        return shorten(path.reverse(), x, z, clearPath, free)
      }
    }
    // Off-grid door edges and narrow gaps can need a grid centred on the actor.
    return shorten(searchRoute(x, z, a, b, free), x, z, clearPath, free)
  }
}
