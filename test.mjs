import { wires } from './src/rites.js'
import {
  rise,
  stairHeight,
  flight,
  levelAt,
  upstairs,
  upstairsTargets,
} from './src/storey.js'
import {
  frontLeaf,
  frontPath,
  frontZ,
  origin,
  crossing,
} from './src/threshold.js'
import { yardTargets, yardHeight } from './src/night.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  allowed,
  targets,
  actions,
  tasks,
  times,
  code,
  ending,
} from './src/story.js'
test('The house has two open passageways and solid walls', () => {
  for (let x = -7; x < 0; x += 0.1) assert.ok(allowed(x, 1.85, []))
  for (let x = 0; x < 7; x += 0.1) assert.ok(allowed(x, -1.55, []))
  for (let x of [-3.8, 3.8]) assert.equal(allowed(x, 0, []), false)
  assert.ok(!allowed(0, -4, []))
  assert.ok(!allowed(1.6, 4.3, []))
})
test('The player has clearance around furniture', () => {
  const furniture = [[-0.79, 0.79, -1.78, 0.68]]
  assert.ok(!allowed(0.86, 0, furniture))
  assert.ok(allowed(1.12, 0, furniture))
})
test('Each stage has a time and every action has a destination', () => {
  assert.equal(actions.length, tasks.length)
  assert.equal(tasks.length, times.length)
  for (let a of actions) if (a) assert.ok(targets[a])
  assert.equal(code, '213')
  assert.deepEqual(Object.keys(ending), ['neel'])
  assert.equal(ending.neel[0], 'Saadhe nau')
})
import {
  yardAllowed,
  cellarAllowed,
  cellarHeight,
  sequence,
  snuff,
  tension,
  feeds,
  cellarTargets,
} from './src/night.js'
test('A locked gate blocks the road and an open one leads to the porch', () => {
  assert.equal(yardAllowed(0, 9, false), false)
  for (let z = 13; z > 1; z -= 0.1) assert.ok(yardAllowed(0, z, true))
  assert.equal(yardAllowed(1.3, 9, true), false)
})
test('A wrong candle resets the ritual. Spent wicks are inert.', () => {
  assert.equal(snuff(1, sequence[2]), 0)
  assert.equal(snuff(1, sequence[0]), 1)
  assert.equal(
    feeds
      .slice()
      .reverse()
      .reduce((n, f) => snuff(n, f.mark), 0),
    3,
  )
})
test('Cellar stairs connect to all three witnesses around the plinth', () => {
  assert.ok(cellarHeight(6) > 1.3)
  assert.ok(!cellarAllowed(0, 0))
  const seen = new Set(),
    queue = [[0, 62]]
  for (const [x, z] of queue) {
    const k = x + ',' + z
    if (seen.has(k) || !cellarAllowed(x / 10, z / 10)) continue
    seen.add(k)
    queue.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1])
  }
  for (const [name, [a, , c]] of Object.entries(cellarTargets))
    assert.ok(
      [...seen].some((k) => {
        const [x, z] = k.split(',')
        return Math.hypot(x / 10 - a, z / 10 - c) < 1.25
      }),
      name,
    )
})
test('Breathing is safe before the cue. Holding Space reduces noise.', () => {
  assert.equal(tension(12, 0, false, 0.1), 0)
  let quiet = 0,
    loud = 0
  for (let t = 13; t < 18; t += 0.05) {
    quiet = tension(t, quiet, t > 14, 0.05)
    loud = tension(t, loud, false, 0.05)
  }
  assert.equal(quiet, 0)
  assert.ok(loud >= 1)
})
import { searchRoute, clearPath } from './src/night.js'
test('A visitor routes around the table and through the bedroom door', () => {
  const blocks = [
    [-0.79, 0.79, -1.78, 0.68],
    [0.8, 1.28, -0.22, 0.45],
    [-1.28, -0.8, -0.22, 0.45],
  ]
  const walkable = (x, z) => allowed(x, z, blocks)
  assert.ok(!clearPath(0, 2, 0, -2.6, walkable))
  for (let [x, z, a, b] of [
    [0, 2, 0, -2.6],
    [1.62, 3.78, -6.12, 1.08],
    [7, -1.5, -6.12, 1.08],
  ]) {
    const path = searchRoute(x, z, a, b, walkable)
    assert.deepEqual(path.at(-1), [a, b])
    for (const [u, v] of path) {
      assert.ok(clearPath(x, z, u, v, walkable))
      x = u
      z = v
    }
  }
})
import {
  beats,
  shortTurn,
  volumePan,
  followRoute,
  shorten,
  turnKey,
} from './src/chapters.js'
test('Every new interaction names a prop with an objective and cue', () => {
  for (const [key, task, label] of Object.values(beats)) {
    assert.ok(targets[key] || yardTargets[key] || upstairsTargets[key], key)
    assert.ok(task && label)
  }
})
test('An approaching step grows louder and switches ears on a half-turn', () => {
  const distant = volumePan(10, 0, 0),
    near = volumePan(1, 0, Math.PI)
  assert.ok(distant.level < near.level)
  assert.equal(distant.pan, 1)
  assert.equal(near.pan, -1)
  assert.equal(volumePan(0, 0, 0).pan, 0)
})
test('The mask turns through the short arc across the angle boundary', () => {
  const a = Math.PI - 0.1,
    b = -Math.PI + 0.1
  assert.ok(shortTurn(a, b, 10, 0.05) > a)
  assert.ok(shortTurn(a, b, 10, 0.05) < Math.PI + 0.1)
})
test('A chase step can cross a corner without overshoot', () => {
  const path = [
      [0, 0],
      [1, 0],
      [1, 2],
    ],
    p = { x: 0, z: 0 }
  assert.equal(followRoute(p, path, 1.5).travelled, 1.5)
  assert.deepEqual(p, { x: 1, z: 0.5 })
  assert.equal(followRoute(p, path, 4).travelled, 1.5)
  assert.deepEqual(p, { x: 1, z: 2 })
  assert.equal(path.length, 0)
})
test('Route smoothing cannot cut through a wall or table', () => {
  const valid = (x, z) => allowed(x, z, [[-0.79, 0.79, -1.78, 0.68]])
  let x = 0,
    z = 1.5
  const grid = searchRoute(x, z, 0, -2.6, valid)
  const path = shorten(grid, x, z, clearPath, valid)
  assert.ok(path.length > 1 && path.length < grid.length)
  for (const [a, b] of path) {
    assert.ok(clearPath(x, z, a, b, valid))
    x = a
    z = b
  }
  assert.deepEqual([x, z], [0, -2.6])
})
test('The latch slips on release and unlocks at either frame rate', () => {
  assert.equal(turnKey(0, false, 1), 0)
  assert.ok(turnKey(0.5, false, 0.2) < 0.5)
  for (const fps of [30, 60, 144]) {
    let k = 0
    for (let i = 0; i < fps * 1.5; i++) k = turnKey(k, true, 1 / fps)
    assert.equal(k, 1)
  }
})

import {
  createDoors,
  cuts,
  gap,
  leaf,
  footRange,
  inView,
  stridePose,
  swing,
  transmission,
} from './src/stealth.js'
test('Closing either door blocks sight and reduces sound in both directions', () => {
  for (const d of createDoors()) {
    const z = d.z + 0.76,
      ax = d.x - 1,
      bx = d.x + 1
    d.angle = 0
    assert.ok(cuts(d, ax, z, bx, z) && cuts(d, bx, z, ax, z))
    const shut = transmission([d], ax, z, bx, z)
    assert.equal(shut, transmission([d], bx, z, ax, z))
    d.angle = 1.53
    assert.ok(!cuts(d, ax, z, bx, z))
    assert.ok(transmission([d], ax, z, bx, z) > shut * 2)
  }
})
test('Door swing stops for a person and resumes after they step aside', () => {
  for (const fps of [15, 60, 144]) {
    const [d] = createDoors()
    d.target = 1.53
    const body = leaf(d, 1.12, 0.85)
    for (let i = 0; i < 2 * fps; i++) swing(d, 1 / fps, [body])
    assert.ok(d.angle > 0 && d.angle < 0.85 && gap(d, ...body) >= 0.245)
    for (let i = 0; i < 2 * fps; i++) swing(d, 1 / fps, [])
    assert.equal(d.angle, d.target)
  }
})
test('Quietly opening a door takes longer', () => {
  const [slow] = createDoors(),
    normal = { ...slow }
  slow.quiet = true
  slow.target = normal.target = 1.53
  for (let i = 0; i < 30; i++) {
    swing(slow, 1 / 60, [])
    swing(normal, 1 / 60, [])
  }
  assert.ok(normal.angle > slow.angle * 2)
})
test('Rugs, sneaking, light and cover change detection', () => {
  assert.ok(footRange('rug', false, false) < footRange('wood', false, false))
  assert.ok(footRange('tile', false, true) < footRange('tile', true, false))
  assert.ok(!inView(5, 0.8, false, true, false))
  assert.ok(inView(5, 0.8, false, true, true))
  assert.ok(!inView(0.75, 1, true, false, true))
})
test('A planted boot moves backward relative to the hips and stays flat', () => {
  for (const u of [0, 0.125, 0.25, 0.375, 0.5]) {
    const [thigh, knee, ankle] = stridePose(2 * Math.PI * u, 0.6, 1, 0.5, 0.86)
    assert.ok(Math.abs(thigh + knee + ankle) < 1e-6)
    const forward = -0.4215 * (Math.sin(thigh) + Math.sin(thigh + knee))
    const height = 0.86 - 0.4215 * (Math.cos(thigh) + Math.cos(thigh + knee))
    assert.ok(Math.abs(forward - 0.6 * (0.5 - 2 * u)) < 0.001)
    assert.ok(Math.abs(height - 0.089) < 0.001)
  }
})

import {
  beamRisk,
  connected,
  offeringOrder,
  dialSignal,
  music,
  entries,
} from './src/rites.js'

test('The photograph tunes exactly one station, with a rising signal on both sides', () => {
  const stations = Array.from({ length: 130 }, (_, i) => 650 + i)
  assert.deepEqual(
    stations.filter((f) => dialSignal(f) === 1),
    [719],
  )
  assert.ok(
    dialSignal(715) > dialSignal(700) && dialSignal(720) > dialSignal(723),
  )
})
test('The three service tickets resolve to one connection', () => {
  let possible = []
  for (const a of [2, 4, 6])
    for (const b of [2, 4, 6])
      for (const c of [2, 4, 6])
        if (connected([a, b, c])) possible.push([a, b, c])
  assert.deepEqual(possible, [[2, 6, 4]])
})
test('At the window the player can duck under the light, unless carrying a lit torch', () => {
  assert.equal(beamRisk(0, 1, 0, false, false), true)
  assert.equal(beamRisk(0, 1, 0, true, false), false)
  assert.equal(beamRisk(0, 1, 0, true, true), true)
  assert.equal(beamRisk(-6, 1, 0, false, true), false)
})
test('The ingredients have reachable positions and a mistaken offering clears the plate', () => {
  for (let k of entries) {
    let [x, y, z] = yardTargets[k]
    const [u, v] = {
      shrine: [2.12, 5.45],
      letter: [2.08, 7.84],
      barrel: [-3.28, 3.6],
    }[k]
    assert.ok(yardAllowed(u, v, true))
    assert.ok(Math.hypot(u - x, 1.58 - y, v - z) < 2.12)
  }
  assert.equal(offeringOrder(1, 'letter'), 0)
  assert.equal(['barrel', 'shrine', 'letter'].reduce(offeringOrder, 0), 3)
})
test('The score leaves space for clues and the hiding sequence', () => {
  assert.equal(music(1, 'rest', 'house'), '')
  assert.equal(music(6, 'witness', 'house'), '')
  assert.equal(music(6, 'bind', 'house'), 'rite')
  assert.equal(music(8, '', 'house'), '')
  assert.equal(music(9, 'run', 'yard'), 'chase')
})

test('The entrance preserves world position and eye height from both sides', () => {
  for (let x of [-0.32, 0, 0.32]) {
    const yardZ = frontZ - origin.z
    const inside = crossing(true, x, yardZ)
    assert.ok(frontPath(inside.x, inside.z, 1.53))
    const back = crossing(false, inside.x, inside.z)
    assert.ok(Math.abs(back.x - x) < 1e-8 && Math.abs(back.z - yardZ) < 1e-8)
    assert.ok(Math.abs(yardHeight(yardZ) + origin.y) < 1e-8)
  }
  assert.equal(frontPath(1.66, frontZ, 0), false)
  assert.equal(frontPath(2.26, frontZ, 1.53), false)
})
test('The porch leaf blocks a closed doorway, opens both ways and stops for a body', () => {
  for (let side of [1, -1]) {
    const d = { ...frontLeaf(), side, target: 1.53 }
    assert.ok(gap(d, frontZ, -1.66) < 0.01)
    const body = leaf(d, 0.96, 0.91)
    for (let i = 0; i < 90; i++) swing(d, 1 / 60, [body])
    assert.ok(d.angle < 0.91 && gap(d, ...body) >= 0.245)
    for (let i = 0; i < 90; i++) swing(d, 1 / 60, [])
    assert.ok(gap(d, frontZ, -1.66) > 0.49)
  }
})
test('Both landings meet the walking surface without camera jumps', () => {
  let high = false,
    prev = 0
  for (let n of [1, -1])
    for (let i = 0; i <= 375; i++) {
      const x = n === 1 ? -3.3 - i * 0.02 : -10.8 + i * 0.02
      high = levelAt(high, x, -1.55)
      const y = high ? rise : flight(x, -1.55) ? stairHeight(x) : 0
      assert.ok(Math.abs(y - prev) < 0.021)
      prev = y
      if (x < -9.29) assert.equal(high, true)
    }
  assert.equal(high, false)
})
test('Upper doors, hall and sink can be reached without crossing the stair void', () => {
  for (let z = -1.55; z < 0.5; z += 0.02) assert.ok(upstairs(-10, z))
  for (let x = -10; x < -4.61; x += 0.02) assert.ok(upstairs(x, 0.51))
  for (const z of [-1.55, 1.85])
    for (let x = -4.61; x < -1.79; x += 0.02) assert.ok(upstairs(x, z))
  assert.equal(upstairs(-7.2, -1.55), false)
  assert.equal(upstairs(-1.9, 0), false)
  assert.equal(upstairs(-1, 3), false)
})

import {
  spoonMark,
  otherMark,
  tapDish,
  lullaby,
  cellarGoal,
} from './src/sitting.js'
test('Dinner determines which jar must stay sealed, including legacy saves', () => {
  for (const [spoon, closed, open] of [
    ['bent', 'NI', 'KA'],
    ['straight', 'KA', 'NI'],
    [undefined, 'KA', 'NI'],
  ]) {
    assert.equal(spoonMark(spoon), closed)
    assert.equal(otherMark(spoon), open)
  }
})
test('The counter-ritual reverses the entire birthday rhythm and resets on a wrong tap', () => {
  const song = ['Bowl', 'Bowl', 'Cup', 'Plate', 'Plate', 'Plate'].reverse()
  assert.deepEqual(lullaby, song)
  for (const [i, correct] of song.entries()) {
    for (const dish of ['Plate', 'Cup', 'Bowl'])
      assert.equal(tapDish(i, dish), dish === correct ? i + 1 : 0)
  }
  assert.equal(tapDish(6, 'Cup'), 6)
})
test('Cellar checkpoints preserve the order of jars, dishes, witnesses and ledger', () => {
  const rite = {}
  assert.equal(cellarGoal(rite, 3), 'jars')
  rite.jar = true
  assert.equal(cellarGoal(rite, 0), 'dishes')
  rite.song = true
  for (let i = 0; i <= 3; i++)
    assert.equal(
      cellarGoal(JSON.parse(JSON.stringify(rite)), i),
      i === 3 ? 'ledger' : 'candles',
    )
})

import { afterLedger, grip, restoreFinale, raiseAlarm } from './src/hazri.js'
import { dragAngle, leanOffset } from './src/stealth.js'
test('Receipt affects the work at the sink, both proceed to the same table', () => {
  assert.equal(afterLedger('kabir'), 'washName')
  assert.equal(afterLedger('eye'), 'place')
  assert.deepEqual(beats.place[0], 'second')
  assert.deepEqual(beats.rescue[0], 'hatch')
})
test('Old routes restart at the ledger and preserve earlier checkpoints', () => {
  for (const endingChoice of ['neel', 'release', 'door', 'second'])
    for (const beat of ['key', 'run'])
      assert.equal(restoreFinale({ step: 9, beat, endingChoice }), 'ledger')
  for (const beat of ['washName', 'place', 'rescue', 'run', 'tea'])
    assert.equal(restoreFinale({ step: 9, beat, rite: { ledger: true } }), beat)
  assert.equal(restoreFinale({ step: 9, rite: { ledger: true } }), 'ledger')
  assert.equal(restoreFinale({ step: 9, rite: { song: true } }), '')
  assert.equal(restoreFinale({ step: 6, beat: 'wash' }), '')
})
test('Grate loses progress when released, at different frame rates', () => {
  for (const fps of [20, 60, 144]) {
    let n = 0
    for (let i = 0; i < fps; i++) n = grip(n, true, 1 / fps, 1.65)
    assert.ok(n > 0.6 && n < 0.62)
    assert.ok(grip(n, false, 0.5, 1.65) < n)
    for (let i = 0; i < fps; i++) n = grip(n, true, 1 / fps, 1.65)
    assert.equal(n, 1)
  }
})
test('Torch and standing reveal the player faster than crouching', () => {
  const low = raiseAlarm(3, true, true, false, 0, 0.2)
  const lit = raiseAlarm(3, true, true, true, 0, 0.2)
  const stand = raiseAlarm(3, true, false, false, 0, 0.2)
  assert.ok(low < stand && stand < lit)
  assert.equal(raiseAlarm(3, false, true, false, lit, 1), 0)
})
test('Manual doors stop midway and lean stays on the near side of a wall', () => {
  const [d] = createDoors()
  d.target = dragAngle(0, 68)
  for (let i = 0; i < 60; i++) swing(d, 1 / 60, [])
  assert.ok(d.angle > 0.5 && d.angle < 0.7)
  assert.equal(dragAngle(d.angle, -100), 0)
  assert.equal(dragAngle(d.angle, 200), 1.53)
  assert.equal(
    leanOffset(0, 0, 0, 1, (x) => x < 0.2),
    0.192,
  )
  assert.equal(
    leanOffset(0, 0, 0, -1, () => true),
    -0.32,
  )
})

import {
  glide,
  watched,
  watchState,
  onStairs,
  stairPosition,
} from './src/watch.js'
test('The CCTV and patch panel share a reachable upstairs desk', () => {
  assert.equal(targets.monitor, undefined)
  assert.equal(wires.exchange[0], 'monitor')
  const [x, y, z] = upstairsTargets.monitor
  assert.ok(y > rise && upstairs(x, z - 1.3))
  assert.ok(Math.abs(x - upstairsTargets.writing[0]) > 0.62)
})
test('Channel surfing cannot skip a camera. Completed feeds survive re-entry', () => {
  let mask = 0
  for (let channel of [0, 1, 2]) mask = watched(mask, channel, 0.2)
  assert.equal(mask, 0)
  for (let channel of [2, 0, 2, 1]) mask = watched(mask, channel, 4)
  assert.equal(mask, 7)
})
test('Steps give fair warning and a look away never triggers a jump', () => {
  const s = watchState(),
    events = []
  for (let i = 0; i < 300; i++) events.push(onStairs(s, 1 / 60, false, 4))
  assert.deepEqual(events.filter(Boolean), ['step', 'step', 'step', 'stop'])
  assert.equal(s.strike, false)
  assert.ok(stairPosition(s) < -8.5)
  for (let i = 0; i < 100; i++) events.push(onStairs(s, 1 / 60, true, 4))
  assert.equal(s.strike, true)
  for (let i = 0; i < 160; i++) events.push(onStairs(s, 1 / 60, true, 4))
  assert.ok(s.done)
  assert.equal(events.filter((e) => e === 'strike').length, 1)
})
test('A sprint to the stairs always leaves an escape route', () => {
  const s = watchState()
  for (let i = 0; i < 100; i++) onStairs(s, 0.04, true, i < 70 ? 3 : 1.12)
  assert.equal(s.strike, false)
  for (let i = 0; i < 40; i++) onStairs(s, 0.04, true, 1.12)
  assert.ok(s.done)
})
test('Acceleration, reversal and braking cover the same distance at different frame rates', () => {
  const run = (hz) => {
    let x = 0,
      v = 0
    for (let target of [2.06, -3.58, 0]) {
      for (let i = 0; i < hz / 2; i++) {
        const [next, dx] = glide(v, target, target ? 16 : 22, 1 / hz)
        v = next
        x += dx
      }
    }
    return x
  }
  for (const hz of [24, 30, 60, 90, 120, 144])
    assert.ok(Math.abs(run(hz) - run(60)) < 1e-8)
})
test('Crouching in cover with the light off lets the watcher pass quietly', () => {
  const s = watchState(),
    events = []
  for (let i = 0; i < 160; i++) events.push(onStairs(s, 0.04, true, 3, true))
  assert.ok(events.includes('evaded') && s.done)
  assert.equal(s.strike, false)
})

import { braceState, resist, direction } from './src/pressure.js'
import { houseRouter } from './src/route.js'
import { bakeMeshes } from './src/batch.js'
import * as T from 'three'

test('The visitor makes three distinct pushes at different frame rates', () => {
  for (const fps of [20, 30, 60, 144]) {
    const state = braceState(),
      door = {}
    const events = []
    for (let frame = 0; frame < fps * 3; frame++) {
      const result = resist(state, door, true, 1 / fps)
      if (result && result !== 'push') events.push(result)
    }
    assert.deepEqual(events, ['bump', 'bump', 'bump', 'repel'])
    assert.equal(state.locked, null)
    assert.ok(state.spent)
  }
})

test('An unguarded door costs nothing, letting go during a struggle costs the attempt', () => {
  const state = braceState(),
    door = {}
  assert.equal(resist(state, door, false, 0.03), '')
  assert.equal(state.spent, false)
  assert.equal(resist(state, door, true, 0.05), 'push')
  assert.equal(resist(state, {}, true, 0.05), '')
  assert.equal(state.locked, door)
  assert.equal(resist(state, door, false, 0.03), 'slip')
  assert.equal(resist(state, door, true, 0.03), '')
  assert.equal(state.locked, null)
})

test('Footstep captions turn with the listener', () => {
  for (const yaw of [0, 0.57, -Math.PI / 2, Math.PI]) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    assert.equal(direction(-s, -c, yaw), 'AHEAD')
    assert.equal(direction(s, c, yaw), 'BEHIND')
    assert.equal(direction(c, -s, yaw), 'RIGHT')
    assert.equal(direction(-c, s, yaw), 'LEFT')
  }
})

test('Reusing the pursuit grid reaches exact targets through both doors without cutting furniture', () => {
  const blocks = [
    [-0.79, 0.79, -1.78, 0.68],
    [0.8, 1.28, -0.22, 0.45],
    [-1.28, -0.8, -0.22, 0.45],
  ]
  const free = (x, z) => allowed(x, z, blocks)
  const route = houseRouter(free)
  for (let [x, z, a, b] of [
    [0, 2, 0, -2.6],
    [-6.12, 1.08, 7, -1.5],
    [7, -1.5, -6.12, 1.08],
    [1.62, 3.78, -6.12, 1.08],
  ]) {
    const path = route(x, z, a, b)
    assert.deepEqual(path.at(-1), [a, b])
    for (const [u, v] of path) {
      assert.ok(clearPath(x, z, u, v, free))
      x = u
      z = v
    }
  }
})

test('Batched panels share a draw but retain individual texture coordinates and tint', () => {
  const group = new T.Group(),
    tex = new T.Texture()
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  for (let i = 1; i <= 2; i++) {
    const map = tex.clone()
    map.repeat.set(i, 3)
    map.offset.set(0.25, 0)
    group.add(
      new T.Mesh(
        new T.PlaneGeometry(),
        new T.MeshPhongMaterial({ map, color: i === 1 ? 0xff0000 : 0x00ff00 }),
      ),
    )
  }
  bakeMeshes(group)
  assert.equal(group.children.length, 1)
  const {
    material,
    geometry: {
      attributes: { uv, color },
    },
  } = group.children[0]
  assert.equal(uv.getX(1), 1.25)
  assert.equal(uv.getX(5), 2.25)
  assert.equal(color.getX(0), 1)
  assert.equal(color.getY(4), 1)
  assert.equal(material.map.repeat.x, 1)
})

import { newWalk, laneHeight, nearLane, tapCan, openLane } from './src/lane.js'
test('Lower Road has separate entrances, a counter, a shutter and a gated witness', () => {
  const p = newWalk()
  assert.equal(nearLane(p), '')
  assert.ok(openLane(-1.4, -4.45, p))
  assert.equal(openLane(-1.4, -5.64, p), false)
  assert.equal(openLane(0.86, -3, p), false)
  assert.equal(openLane(2.35, -4.2, p), false)
  p.lift = 1
  assert.ok(openLane(2.35, -4.2, p))
  assert.equal(openLane(2.35, -14, p), false)
  p.stage = 5
  assert.ok(openLane(2.35, -14, p))
  assert.equal(openLane(2.35, -18, p), false)
})
test('A single repeat cannot open the shutter. Two knocks and a pause work at any frame rate', () => {
  for (let fps of [15, 30, 60, 144]) {
    const attempt = (arr) =>
      arr.map((t) => Math.round(t * fps) / fps).reduce(tapCan, [])
    assert.equal(attempt([0, 0.01, 0.32, 1.33]).length, 3)
    assert.equal(attempt([0, 0.3, 0.64]).length, 2)
    assert.equal(attempt([0, 0.3, 5]).length, 1)
    assert.equal(attempt([0, 0.2, 0.4, 1.51]).length, 3)
  }
})
test('The stairs meet both landings and interactions require the right sight line', () => {
  assert.equal(laneHeight(13), 0)
  assert.equal(laneHeight(-11), -1.62)
  assert.ok(Math.abs(laneHeight(-8.4) + 0.81) < 0.001)
  const p = { ...newWalk(), x: -1.5, z: -4.21, yaw: 0 }
  assert.equal(nearLane(p), 'counter')
  p.yaw = Math.PI
  assert.equal(nearLane(p), '')
  Object.assign(p, { x: 2.48, z: -2.5, yaw: 0 })
  assert.equal(nearLane(p), 'shutter')
  Object.assign(p, { z: -11.65, stage: 3 })
  assert.equal(nearLane(p), 'man')
  Object.assign(p, { z: -16, stage: 5 })
  assert.equal(nearLane(p), 'home')
})

import { moveLane, enterFourteen, windowPulse } from './src/lane.js'
import { feedFrame } from './src/watch.js'

test('The walk to Bend Stores covers the same distance after braking at 15 to 144 Hz', () => {
  const results = []
  for (const hz of [15, 30, 60, 144]) {
    const p = newWalk()
    for (let i = 0; i < hz; i++) moveLane(p, 0, 1, true, 1 / hz)
    for (let i = 0; i < hz; i++) moveLane(p, -1, 1, false, 1 / hz)
    for (let i = 0; i < hz; i++) moveLane(p, 0, 0, false, 1 / hz)
    results.push(p)
  }
  for (const p of results) {
    assert.ok(Math.abs(p.x - results[0].x) < 1e-8)
    assert.ok(Math.abs(p.z - results[0].z) < 1e-8)
    assert.ok(Math.abs(p.vz) < 1e-7)
  }
})
test('A long frame cannot tunnel past a lamp post or a closed shutter', () => {
  const p = { ...newWalk(), x: 3.17, z: 1.52, yaw: 0, vz: -4.6 }
  moveLane(p, 0, 1, true, 0.26)
  assert.ok(p.z >= 1.26 && p.z < 1.32)
  assert.equal(p.vz, 0)
  Object.assign(p, { x: 2.45, z: -3.08, vz: -4.6 })
  moveLane(p, 0, 1, true, 0.24)
  assert.ok(p.z > -3.39)
  assert.equal(p.vz, 0)
  p.lift = 1
  moveLane(p, 0, 1, true, 0.24)
  assert.ok(p.z < -3.9)
})
test('Each window cycle gives two quick flashes and a delayed third, accepted by the shutter', () => {
  for (const hz of [15, 30, 60, 144]) {
    let previous = false,
      taps = []
    for (let i = 0; i < 3.6 * hz; i++) {
      const now = i / hz,
        light = windowPulse(now)
      if (light && !previous) taps = tapCan(taps, now)
      previous = light
    }
    assert.equal(taps.length, 3)
    assert.ok(taps[2] - taps[1] > 0.8)
  }
})
test('Door 14 hands off at the yard camera heading without spinning after multiple turns', () => {
  for (const hz of [15, 30, 60, 144]) {
    const p = newWalk()
    p.entry = { x: 1.62, z: -16.8, yaw: 8 * Math.PI - 0.37, pitch: -0.165 }
    let last = p.entry.z
    for (let i = 0; i < 2 * hz; i++) {
      const done = enterFourteen(p, 1 / hz)
      assert.ok(p.z <= last + 1e-9)
      assert.ok(Math.abs(p.yaw - p.entry.yaw) < 0.38)
      last = p.z
      if (done) break
    }
    assert.equal(p.passage, 1)
    assert.ok(Math.abs(p.x - 2.48) < 1e-8 && Math.abs(p.z + 18.44) < 1e-8)
    assert.ok(
      Math.abs(Math.sin(p.yaw)) < 1e-8 && Math.abs(p.pitch - 0.064) < 1e-8,
    )
  }
})
test('Security picture updates at most 24 times per second, independent of the monitor refresh rate', () => {
  for (const hz of [15, 30, 60, 144]) {
    const frames = new Set()
    for (let i = 0; i < 2 * hz; i++) frames.add(feedFrame(i / hz))
    assert.equal(frames.size, Math.min(2 * hz, 48))
  }
})

import {
  advancePeek,
  eyeContact,
  gateLookout,
  lookout,
  windowLookout,
} from './src/stalker.js'

test('The lookout pauses before retreating and changes sides only out of view', () => {
  const times = []
  for (const rate of [15, 60, 144]) {
    const p = lookout()
    const dt = 1 / rate
    let out = 0,
      hidden = 0,
      first = 0
    for (let i = 1; i < rate * 9; i++) {
      const before = p.travel,
        side = p.side
      advancePeek(p, dt, true, true, false)
      assert.ok(Math.abs(p.travel - before) < dt * 1.7)
      if (p.travel === 1 && !first) first = i / rate
      if (p.fleeing && !out) out = i / rate
      if (before && !p.travel && !hidden) hidden = i / rate
      if (side !== p.side) {
        assert.equal(before, 0)
        break
      }
    }
    assert.equal(p.side, -1)
    assert.ok(first > 1.9 && out > first + 0.38 && hidden > out + 0.5)
    times.push(hidden)
  }
  assert.ok(Math.max(...times) - Math.min(...times) < 0.15)
})

test('Eye contact needs both pitch and yaw and shortens the wait behind the post', () => {
  const view = {
    viewerX: 0,
    viewerY: 1.65,
    viewerZ: 3,
    viewYaw: Math.PI,
    viewPitch: 0,
  }
  assert.ok(eyeContact(view, 0, 1.69, 9.3))
  assert.ok(!eyeContact({ ...view, viewPitch: -0.81 }, 0, 1.69, 9.3))
  assert.ok(!eyeContact({ ...view, viewYaw: 0 }, 0, 1.69, 9.3))
  const seen = lookout(),
    unseen = lookout()
  for (let i = 0; i < 225; i++) {
    advancePeek(seen, 1 / 60, true, true, false)
    advancePeek(unseen, 1 / 60, true, false, false)
  }
  assert.equal(seen.travel, 0)
  assert.equal(unseen.travel, 1)
})

test('Three clues never put a figure in the middle of the gate, even after CCTV', () => {
  const scene = new T.Scene(),
    run = gateLookout(scene)
  const rig = scene.children[0]
  const state = {
    watching: 3,
    viewerX: 0,
    viewerY: 1.6,
    viewerZ: 3.4,
    viewYaw: Math.PI,
    viewPitch: 0,
  }
  run(1 / 60, { signalTime: 1.8 }, true)
  assert.ok(rig.visible)
  run(1 / 60, state, false)
  assert.ok(!rig.visible)
  const sides = new Set()
  for (let i = 0; i < 720; i++) {
    run(1 / 60, state, false)
    if (!rig.visible) continue
    rig.updateMatrixWorld()
    const p = rig.children[1].getWorldPosition(new T.Vector3())
    assert.ok(Math.abs(p.x) > 0.96 && p.z > 9.24)
    sides.add(Math.sign(p.x))
  }
  assert.equal(sides.size, 2)
  for (let i = 0; i < 35; i++) run(1 / 60, { ...state, viewerZ: 7.75 }, false)
  assert.ok(!rig.visible)
})

test('Window leans stay behind glass, track crouching and alternate over two scans', () => {
  const scene = new T.Scene(),
    run = windowLookout(scene),
    rig = scene.children[0]
  const state = {
    viewerX: 0,
    viewerY: 1.6,
    viewerZ: -1.3,
    viewYaw: 0,
    viewPitch: 0.15,
  }
  const pos = new T.Vector3()
  const sides = new Set()
  let last = null,
    height
  for (let i = 0; i < 24 * 60; i++) {
    if (i === 490) state.viewerY = 1
    state.sweepAge = i / 60
    run(1 / 60, i / 60, state)
    if (!rig.visible) {
      last = null
      continue
    }
    rig.children[1].getWorldPosition(pos)
    if (last) assert.ok(last.distanceTo(pos) < 0.07)
    last = pos.clone()
    assert.ok(pos.z < -3.65 && Math.abs(pos.x) > 0.81)
    if (Math.abs(pos.x) < 1) sides.add(Math.sign(pos.x))
    if (i === 485) height = pos.y
    if (i === 578) assert.ok(height - pos.y > 0.36)
  }
  assert.equal(sides.size, 2)
})

test('A static batch trims either end per camera and restores all shadow casters', () => {
  const group = new T.Group()
  const g = new T.SphereGeometry(0.2, 16, 12),
    material = new T.MeshLambertMaterial()
  for (let i = -10; i <= 10; i++) {
    const m = new T.Mesh(g, material)
    m.position.z = i * 2
    group.add(m)
  }
  bakeMeshes(group, group, null, true)
  const mesh = group.children[0],
    range = mesh.geometry.drawRange
  const camera = new T.PerspectiveCamera(60, 1, 0.1, 40)
  const count = g.index.count
  mesh.onBeforeRender(null, null, camera)
  assert.equal(range.start, 0)
  assert.ok(range.count >= 10 * count && range.count <= 11 * count)
  camera.rotation.y = Math.PI
  camera.updateMatrixWorld()
  mesh.onBeforeRender(null, null, camera)
  assert.ok(range.start >= 10 * count && range.start <= 11 * count)
  assert.equal(range.start + range.count, 21 * count)
  mesh.onBeforeShadow()
  assert.equal(range.start, 0)
  assert.equal(range.count, Infinity)
})
