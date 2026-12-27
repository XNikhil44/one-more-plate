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
  assert.deepEqual(Object.keys(ending).sort(), ['door', 'second'])
})
