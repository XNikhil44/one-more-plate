import { rememberDoor } from './kundi'
import { walk as startWalk } from './walk'
import { braceState, resist, direction } from './pressure'
import { houseRouter } from './route'
import {
  smooth,
  glide,
  exposureTime,
  feedFrame,
  watched,
  watchState,
  stairPosition,
  onStairs,
} from './watch'
import { grip, afterLedger, restoreFinale, raiseAlarm } from './hazri'
import { examineBadge } from './evidence'
import { hospital } from './dawn'
import { filmStack } from './film'
import { skyLight } from './lighting'
import {
  rise,
  stairHeight,
  flight,
  levelAt,
  upstairs,
  upstairsTargets,
  highBeats,
} from './storey'
import { wires, slips, connected, beamRisk } from './rites'
import { score } from './score'
import {
  rites,
  keepsakes,
  entries,
  countLines,
  dialSignal,
  offeringOrder,
  rings,
  music,
} from './rites'
import {
  frontLeaf,
  frontPath,
  frontZ,
  origin,
  crossing,
  drawThrough,
} from './threshold'
import {
  createDoors,
  dragAngle,
  leanOffset,
  leaf,
  gap,
  cuts,
  swing,
  transmission,
  inView,
  footRange,
} from './stealth'
import { firstPerson } from './held'
import { animateVisitor, visitor } from './visitor'
import {
  beats,
  lines,
  whispers,
  belowLines,
  turnKey,
  volumePan,
  shortTurn,
  followRoute,
} from './chapters'
import { foot, environment, acoustics } from './sound'
import * as T from 'three'
import { yard, cellar } from './locations'
import {
  clearPath,
  yardTargets,
  cellarTargets,
  feeds,
  sequence,
  snuff,
  yardHeight,
  cellarHeight,
  yardAllowed,
  cellarAllowed,
  tension,
} from './night'
import { house } from './house'
import { draw } from './surfaces'
const $ = (id) => document.getElementById(id)
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(68, 1, 0.038, 32)
scene.background = new T.Color(0x0c1116)
scene.fog = new T.FogExp2(0x10161f, 0.046)
const renderer = new T.WebGLRenderer({
  canvas: $('world'),
  antialias: false,
  powerPreference: 'high-performance',
})
let sensitivity = 1,
  still = false,
  stats = false
let frames = 0,
  elapsedMs = 0,
  lastMode = ''
const sensitivities = [0.55, 0.75, 1, 1.25, 1.5]
try {
  const preferences = JSON.parse(localStorage.getItem('omp.controls') || '{}')
  if (sensitivities.includes(preferences.sensitivity))
    sensitivity = preferences.sensitivity
  still = preferences.still === true
  stats = preferences.stats === true
} catch {}
function preferences() {
  try {
    localStorage.setItem(
      'omp.controls',
      JSON.stringify({ still, sensitivity, stats }),
    )
  } catch {}
  $('stats').hidden = !stats
}
function readout(ms) {
  if (!stats) return
  const active = mode === 'lane' || mode === 'play' || mode === 'camera'
  if ($('stats').hidden === active) $('stats').hidden = !active
  if (!active || document.hidden || ms <= 0 || lastMode !== mode) {
    frames = elapsedMs = 0
    lastMode = mode
    return
  }
  elapsedMs += ms
  frames++
  if (elapsedMs >= 700) {
    const { width, height } = renderer.domElement
    set(
      'stats',
      Math.round((1000 * frames) / elapsedMs) +
        ' FPS   ·   ' +
        (elapsedMs / frames).toFixed(1) +
        ' ms   ·   ' +
        width +
        '×' +
        height +
        '   ·   ' +
        graphics,
    )
    frames = elapsedMs = 0
  }
}
let graphics = 'Auto',
  limit = 1152,
  avg = 16,
  samples = 0
try {
  const value = localStorage.getItem('omp.quality')
  if (['Auto', 'Low', 'High'].includes(value)) graphics = value
} catch {}
function quality() {
  graphics = { Auto: 'Low', Low: 'High', High: 'Auto' }[graphics]
  applySky(graphics)
  try {
    localStorage.setItem('omp.quality', graphics)
  } catch {}
  limit = 1152
  samples = 0
  avg = 16
  resize()
  showQuality()
}
function showQuality() {
  set('quality', 'Graphics · ' + graphics)
}
function measure(ms) {
  if (
    graphics !== 'Auto' ||
    (mode === 'lane' && (street?.frozen || street?.p.entry)) ||
    document.hidden ||
    ms < 1 ||
    ms > 1000 ||
    !['play', 'camera', 'lane'].includes(mode) ||
    scare
  )
    return
  avg = avg * 0.945 + Math.min(ms, 90) * 0.055
  // Avoid resolution thrashing on small screens and during a single hitch.
  if (++samples < (avg > 42 ? 12 : avg > 21 ? 45 : 210)) return
  samples = 0
  const old = limit
  if (avg > 39) limit = Math.max(576, limit - 240)
  else if (avg > 21) limit = Math.max(576, limit - 144)
  else if (avg < 17.15 && limit < innerWidth * devicePixelRatio)
    limit = Math.min(1440, limit + 96)
  if (limit !== old) resize()
}
function resize() {
  cam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
  let cap = graphics === 'Low' ? 800 : graphics === 'High' ? 1920 : limit
  let scale = Math.min(
    devicePixelRatio,
    cap / innerWidth,
    (cap * 0.68) / innerHeight,
  )
  const w = Math.floor(innerWidth * scale),
    h = Math.floor(innerHeight * scale)
  if (renderer.domElement.width !== w || renderer.domElement.height !== h)
    renderer.setSize(w, h, false)
}
window.onresize = () => {
  resize()
  if (
    shown === 'opening' ||
    shown === 'hospital' ||
    $('menu').classList.contains('ward')
  )
    dawn('neel', mode === 'end' ? 1 : 0)
}
resize()
const home = house(scene)
$('grain').style.backgroundImage =
  'url(' +
  draw((c) => {
    for (let i = 0; i < 128; i++)
      for (let j = 0; j < 128; j++) {
        c.fillStyle = 'rgba(245,233,209,' + Math.random() + ')'
        c.fillRect(i, j, 1, 1)
      }
  }, 128).image.toDataURL() +
  ')'
import { spoonMark, otherMark, lullaby, tapDish, cellarGoal } from './sitting'
import { start, fx, toggle, utensil } from './sound'
import {
  times,
  tasks,
  texts,
  targets,
  actions,
  labels,
  allowed,
  code,
  ending,
} from './story'
const { boy, blocks } = home,
  pi = Math.PI,
  keys = new Set()
let torch = new T.SpotLight(0xffead2, 0, 10, 0.47, 0.76, 1.48)
torch.shadow.mapSize.set(512, 512)
torch.shadow.bias = -0.00065
torch.shadow.normalBias = 0.015
torch.shadow.camera.near = 0.14
renderer.shadowMap.type = T.PCFShadowMap
scene.add(torch, torch.target)
let hand = null,
  lean = 0
let mode = 'title',
  step = 0,
  yaw = pi,
  pitch = -0.09,
  x = 1.64,
  z = 2.32,
  focus = '',
  heat = 0,
  t = 0,
  storm = 0,
  timer = 0,
  lastStep = 0,
  walk = 0,
  subUntil = 0,
  ringAt = 0,
  beatAt = 0,
  torchOn = false,
  unread = true,
  shown = '',
  last = 0,
  nextStorm = 16
const lookVector = new T.Vector3()
const cameraDir = new T.Vector3()
const set = (id, v) => {
  const el = $(id)
  if (el.textContent !== v) el.textContent = v
}
let area = 'house',
  arrived = 0,
  opened = false,
  seen = 0,
  feed = 0,
  extinguished = 0,
  breath = 0,
  visited = false,
  freeze = 0
const outside = yard(boy),
  below = cellar(boy)
const applySky = skyLight(renderer, outside, scene)
applySky(graphics)
const flashlights = new Map([[scene, torch]])
for (const world of [outside.scene, below.scene]) {
  const copy = torch.clone()
  world.add(copy, copy.target)
  flashlights.set(world, copy)
}
function switchLight(world) {
  torch.intensity = 0
  torch.castShadow = false
  torch = flashlights.get(world)
}
const entrance = frontLeaf()
const porchPanel = home.front.clone()
porchPanel.position.set(0.635, 0.32, frontZ - origin.z)
outside.scene.add(porchPanel)
let crossed = false,
  high = false
const upperDoors = [1.85, -1.55].map((z, i) => ({
  ...createDoors()[0],
  z: z - 0.766,
  label: i ? 'Washroom' : 'Ma’s bedroom',
}))
const activeDoors = () => (high ? upperDoors : doors)
function toggleEntrance() {
  if (!entrance.angle) entrance.side = area === 'yard' ? 1 : -1
  entrance.quiet = keys.has('c') && beat !== 'run'
  props.doorOpen = !props.doorOpen
  environment(entrance.quiet ? 'rustle' : 'hinge')
  if (props.doorOpen && area === 'yard')
    say(
      beat === 'returnHome'
        ? 'The upstairs light was on again.'
        : 'She always left the hall light on for me.',
      3.8,
    )
  refresh()
}
function frontMotion(dt) {
  const yard = area === 'yard',
    a = yard ? x + origin.x : x,
    b = yard ? z + origin.z : z
  if (crossed && step !== 0 && Math.abs(b - frontZ) > 1.53) {
    props.doorOpen = false
    crossed = false
  }
  entrance.target = props.doorOpen ? 1.53 : 0
  if (swing(entrance, dt, [[b, -a]]) && !entrance.quiet) environment('latch')
  props.frontAngle = -entrance.side * entrance.angle
  porchPanel.rotation.y = props.frontAngle
}
function walkThrough() {
  const yard = area === 'yard'
  if (
    !passage() ||
    !props.doorOpen ||
    !entrance.angle ||
    !['yard', 'house'].includes(area)
  )
    return
  if (yard ? z + origin.z >= frontZ : z <= frontZ) return
  const pos = crossing(yard, x, z)
  x = pos.x
  z = pos.z
  area = yard ? 'house' : 'yard'
  acoustics(area)
  switchLight(yard ? scene : outside.scene)
  crossed = true
  if (yard) {
    if (beat === 'returnHome') {
      torchOn = false
      advance('wardrobe')
      say(
        'A light swept across the room. Keep low. Hold C. Leave the torch off.',
        6,
      )
    } else {
      progress(0)
      save(0)
      say('Ma sent a message.  [ M ]   Close and bolt the door behind you.', 5)
    }
  } else if (step === 0) {
    refresh()
  } else if (beat === 'run') {
    boy.visible = false
    opened = false
    runTime = 0
    refresh()
    joinAtGate()
    say('NEEL  /  “I’ll lift the iron bar. You turn the key!”', 2.5)
  } else {
    opened = true
    arrived = 12
    torchOn = true
    advance('search')
    say('Three hiding places. The van was already on the road.  [ J ] Notes')
  }
}
function passage() {
  return area === 'yard'
    ? beat === 'returnHome' || (!beat && step === 0 && opened)
    : area === 'house' &&
        (beat === 'venture' || beat === 'run' || (step === 0 && props.doorOpen))
}
const securityCam = new T.PerspectiveCamera(67, cam.aspect, 0.05, 55)
// One story clock. Pausing freezes dialogue, interactions, pursuit and scares.
const props = {
  item: '',
  packed: false,
  doorOpen: false,
  fridgeOpen: false,
  tap: false,
  served: false,
  tracks: false,
  radio: false,
  flicker: 0,
  pastWindow: true,
  escape: false,
}
const drawHeld = firstPerson()
const echo = boy.clone()
const runner = boy.clone()
echo.visible = runner.visible = false
scene.add(echo)
outside.scene.add(runner)
const exitTargets = {
  gate: [0, 1.27, 9, 'Lift the gate latch'],
  taxi: [-1.48, 1.05, 12.55, 'Get in the taxi'],
}
let latch = 0,
  taps = 0
let beat = '',
  since = 0,
  listenTime = 0,
  lineIndex = -1,
  cueTime = 0,
  scare = null,
  transition = null,
  runTime = 0,
  loss = false,
  travel = 0,
  wetTimer = 0,
  restTime = 0
function next(name, holding = '') {
  beat = name
  props.item = holding
  since = 0
  lineIndex = -1
  refresh()
}
function delay(seconds, done) {
  transition = { left: seconds, done }
  set('focus', '')
}
function footAtWorld(a, b, material = 'wood', gain = 1) {
  let { pan, level } = volumePan(a - cam.position.x, b - cam.position.z, yaw)
  foot(
    material,
    pan,
    level *
      gain *
      (listeningForSteps() ? 1.46 : 1) *
      (area === 'house'
        ? transmission(doors, a, b, cam.position.x, cam.position.z)
        : 1),
    true,
  )
}
function surprise(kind) {
  if (scare) return
  letGo()
  scare = { kind, left: kind === 'caught' ? 0.85 : 0.67 }
  set('focus', '')
  say('')
  if (kind === 'caught') {
    $('listening').hidden = true
    boy.visible = false
    $('slats').hidden = true
    $('breathing').hidden = true
    keys.clear()
  }
  environment('crash', kind === 'glass' ? -0.25 : 0.25)
  props.flicker = 0.65
  $('impact').hidden = false
}
function scareFrame(dt) {
  if (!scare) return
  const a = scare.kind === 'caught',
    elapsed = (a ? 0.85 : 0.67) - scare.left
  const v = area === 'yard' ? runner : echo
  const target = new T.Vector3()
  cam.getWorldDirection(target)
  const surge = T.MathUtils.smoothstep(elapsed, 0.072, 0.293)
  const reach =
    (a ? 0.218 : 0.294) +
    1.26 * (1 - surge) +
    0.072 * Math.sin(14 * elapsed) * surge
  v.visible = true
  v.position.set(0, 0, 0)
  v.rotation.copy(cam.rotation)
  const side = scare.kind === 'glass' ? -1 : 1
  animateVisitor(v, dt, t, 0, side * (0.33 - 0.41 * surge), 0.18 + 0.82 * surge)
  const mask = v
    .getObjectByName('head')
    .localToWorld(new T.Vector3(0, 0, 0.216))
  v.position.copy(cam.position).addScaledVector(target, reach).sub(mask)
  v.position.addScaledVector(
    new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion),
    side * (0.29 * (1 - surge) + 0.037 * Math.sin(elapsed * 13)),
  )
  cam.rotation.z =
    side * 0.097 * Math.sin(surge * 2.4) +
    0.028 * Math.cos(elapsed * 49) * scare.left
  $('impact').style.opacity = Math.min(1, scare.left * 3)
  scare.left -= dt
  if (scare.left <= 0) {
    v.visible = false
    v.rotation.set(0, 0, 0)
    scare = null
    $('impact').hidden = true
    if (a) finish('caught')
  }
}
const rite = {
  notes: [],
  found: [],
  placed: 0,
  signature: '',
  dial: 686,
  spoon: 'straight',
  tag: false,
  jar: false,
  song: false,
  ledger: false,
}
function advance(name, item = '') {
  next(name, item)
  save(6)
}
function journal(fromPlate = false) {
  const notes =
    rite.notes
      .map((k) => '<p>' + slips[k][1] + ' · ' + slips[k][2] + '</p>')
      .join('') +
    rite.found
      .map(
        (k) =>
          '<p><b>' + keepsakes[k][0] + '</b> · ' + keepsakes[k][3] + '</p>',
      )
      .join('')
  popup(
    'journal',
    '19 JULY   /   KABIR',
    'Inside the cover',
    '<p>Photo · 19 July. Month first, then the day. The radio uses three digits.</p>' +
      (notes ||
        '<p>Look for the red postbox by the gate, the barrel to the left of the porch and a lamp in the opposite garden.</p>') +
      '<p>Birthday game · Bowl, cup, plate. Two, one, three.</p>',
    [
      fromPlate
        ? ['Back to the plate', () => perform('plate')]
        : ['Close', resume],
    ],
    'paper',
  )
}
function tune() {
  const strength = dialSignal(rite.dial)
  const adjust = (n) => {
    rite.dial = Math.max(650, Math.min(779, rite.dial + n))
    fx('static', strength - 0.5)
    tune()
  }
  popup(
    'tune',
    'KITCHEN   /   MEDIUM WAVE',
    'Find the relay',
    '<p>The pencil marks on the dial read MM / DD. Nani crossed out the first zero.</p><div class="tuner">' +
      rite.dial +
      ' kHz<div style="width:' +
      Math.round(100 * strength) +
      '%"></div></div><p>' +
      (strength === 1
        ? '“House six, do you copy?”'
        : strength > 0.7
          ? 'I can make out a woman reading numbers.'
          : 'Static. The plug is still in my hand.') +
      '</p>',
    [
      ['−10', () => adjust(-10)],
      ['−1', () => adjust(-1)],
      ['+1', () => adjust(1)],
      ['+10', () => adjust(10)],
      [
        'Listen',
        () => {
          if (strength !== 1) {
            fx('static')
            return ($('sheet').querySelector('p').textContent =
              'The photo was dated 19 July. Month first, then two digits for the day.')
          }
          environment('murmur')
          popup(
            'relay',
            'NIGHT KITCHEN   /   REBROADCAST, 1989',
            'House six',
            '<p>“Tell the family to collect the thread, salt and seal before the van arrives. One at the postbox. One where the drainpipe ends. One beneath the garden lamp.”</p><p>There was a gap in the tape. Then a woman spoke very quickly.</p><p>“It’s Nani. There’s a way to send the bill back. Read what I wrote on each piece. Don’t let them tell you which name to use.”</p>',
            [
              [
                'Unplug it',
                () => {
                  advance('venture')
                  resume()
                  fx('knock')
                },
              ],
            ],
          )
        },
      ],
      ['Step away', resume],
    ],
  )
}
let sweepAge = 0,
  exposure = 0,
  nextShoe = 0
function sweepRoom(dt) {
  sweepAge += dt
  const phase = sweepAge % 12
  props.sweep = phase < 7 ? null : 4.72 * Math.cos(((phase - 7) * Math.PI) / 5)
  // Approach the same side as the face. Fall quiet when he braces on
  // the sill, then let the player hear which way he backed away.
  const side = Math.floor(sweepAge / 12) % 2 ? -1 : 1
  if (sweepAge > nextShoe && (phase < 6.34 || phase > 11.32)) {
    const distance = phase < 6.34 ? 4.6 - 3.13 * smooth(phase / 6.34) : 1.94
    footAtWorld(side * distance, -3.98, 'gravel', 0.94)
    nextShoe = sweepAge + (phase < 4.5 ? 1.19 : 0.77)
  }
  const seen =
    props.sweep !== null && beamRisk(x, z, props.sweep, keys.has('c'), torchOn)
  exposure = T.MathUtils.clamp(exposure + dt * (seen ? 1.38 : -1.26), 0, 1)
  if (phase > 5.65) {
    set(
      'watcher',
      seen
        ? 'GET DOWN   ·   F   Torch off'
        : 'LIGHT AT THE WINDOW   ·   Hold C and keep the torch off',
    )
  } else set('watcher', '')
  if (exposure >= 1) {
    exposure = 0
    sweepAge = 0
    nextShoe = 1
    props.sweep = null
    torchOn = false
    environment('pattern', -0.4)
    props.flicker = 0.42
    delay(0.12, () =>
      say('He saw me. I had to duck under the light.  [ C ] Crouch', 3.4),
    )
  }
}
function relay() {
  if (beat === 'exchange') return patchPanel()
  const [label, number, clue] = slips[beat]
  const following = {
    wardrobe: 'kitchenLine',
    kitchenLine: 'receiver',
    receiver: 'exchange',
  }[beat]
  environment('rustle')
  popup(
    'slip',
    'NIGHT KITCHEN   /   ' + label,
    number,
    '<p>' +
      clue +
      '</p><p>I copied the number and the instruction into my journal.</p>',
    [
      [
        'Fold it up',
        () => {
          rite.notes.push(beat)
          advance(following)
          resume()
          if (following === 'receiver') fx('ring')
        },
      ],
    ],
    'paper',
  )
}
function patchPanel(sequence = [], failed = false) {
  const notes = rite.notes
    .map((k) => '<p>' + slips[k][1] + ' · ' + slips[k][2] + '</p>')
    .join('')
  popup(
    'patch',
    'RETURN EXCHANGE   /   NO. 6',
    'Route the call',
    notes +
      '<div class="tuner">' +
      sequence.concat(Array(3 - sequence.length).fill('—')).join('  →  ') +
      '</div><p>' +
      (failed
        ? 'Dead end. Check which room has to follow the kitchen.'
        : 'Choose each room once in the order it should ring.') +
      '</p>',
    [
      ...[4, 2, 6]
        .filter((k) => !sequence.includes(k))
        .map((k) => [
          k,
          () => {
            const seq = sequence.concat(k)
            environment('latch')
            if (seq.length < 3) return patchPanel(seq)
            if (!connected(seq)) {
              fx('static')
              return patchPanel([], true)
            }
            props.flicker = 0.76
            fx('ring')
            popup(
              'line',
              'INCOMING   /   NO. 6',
              'From the bedroom',
              '<p>“Hai tu?”</p><p>“Haan.” Dono chup rahe. Pehli baar mujhe phone rakhne ki jaldi nahi thi.</p><p>Tab hum dono ke beech koi teesra khaans diya.</p><p>“Good. I can see the tap now. Keep your hand over the drain. That seal is all we’ve got.”</p><p>The tap began running in the next room.</p>',
              [
                [
                  'Put down the receiver',
                  () => {
                    advance('wash')
                    resume()
                    environment('splash')
                  },
                ],
              ],
            )
          },
        ]),
      ['Clear', () => patchPanel()],
      ['Step back', resume],
    ],
  )
}

function plateStencil(spots) {
  const labels = spots.map((spot, i) => {
    const filled = i < rite.placed
    const current = i === rite.placed
    const text = filled ? keepsakes[rings[i]][0] : current ? 'Place here' : '—'
    return (
      '<li' +
      (current ? ' aria-current="step"' : '') +
      '>' +
      spot +
      '<span>' +
      text +
      '</span></li>'
    )
  })
  const circles = [42, 29, 15].map(
    (r, i) =>
      '<circle cx="50" cy="50" r="' +
      r +
      '" class="' +
      (i < rite.placed ? 'filled' : i === rite.placed ? 'next' : 'empty') +
      '"/>',
  )
  return (
    '<div class="stencil"><svg viewBox="0 0 100 100" aria-hidden="true">' +
    circles.join('') +
    '<path d="M38 50Q50 38 62 50Q50 62 38 50M50 3V12M50 88V97"/><circle cx="50" cy="50" r="3"/></svg><ol>' +
    labels.join('') +
    '</ol></div>'
  )
}
function perform(a) {
  if (wires[beat]) return relay()
  if (beat === 'returnHome') return outdoorAction(a)
  if (beat === 'album') {
    environment('rustle')
    return popup(
      'photo',
      'BACK OF THE PHOTOGRAPH',
      'Two birthday cakes',
      '<p>I’m sitting on the kitchen counter, one hand in the icing. The second cake is on the floor beside the trapdoor.</p><p>On the back, Ma wrote <i>19 July. First birthday together.</i> Nani added a note.</p><p>“Kitchen radio. Month first, then the day. Drop the leading zero.”</p>',
      [
        [
          'Copy into journal',
          () => {
            advance('frequency')
            resume()
            say('J   ·   Read my notes.')
          },
        ],
      ],
      'paper',
    )
  }
  if (beat === 'frequency') return tune()
  if (beat === 'venture') {
    toggleEntrance()
    return
  }
  if (beat === 'search') {
    if (!entries.includes(a) || rite.found.includes(a)) return
    crossed = false
    props.doorOpen = false
    const [what, title, description, inscription] = keepsakes[a]
    environment(a === 'barrel' ? 'splash' : a === 'letter' ? 'rustle' : 'coin')
    return popup(
      'object',
      'NIGHT KITCHEN   /   ' + (rite.found.length + 1) + ' OF 3',
      title,
      '<p>' + description + '</p><p><i>' + inscription + '</i></p>',
      [
        [
          'Take ' + what.toLowerCase(),
          () => {
            rite.found.push(a)
            const n = rite.found.length
            advance(n === 3 ? 'returnHome' : 'search')
            resume()
            storm = 0.9
            footAtWorld(1.5, 8.1, 'wood')
            say(
              [
                '',
                'There was someone behind the gate.',
                'I could hear a second pair of feet.',
                'The light came on in the bedroom.',
              ][n],
            )
          },
        ],
      ],
      'paper',
    )
  }
  if (beat === 'wash') {
    environment('splash')
    delay(1.5, () => {
      advance('heatSeal')
      say('The mud came off. There was hair pressed into the wax.')
    })
    return
  }
  if (beat === 'heatSeal') {
    fx('heat')
    delay(2.5, () => {
      advance('trace', 'paper')
      environment('scrape')
      say(
        'A paper stencil slipped out of the wax. An eye, with three empty rings.',
      )
    })
    return
  }
  if (beat === 'trace') {
    environment('rustle')
    advance('bind')
    say('The words on each object mattered.   [ J ] Review notes')
    return
  }
  if (beat === 'bind') {
    const spots = ['outer ring', 'middle ring', 'centre']
    return popup(
      'offering',
      'THE SECOND SITTING   /   ' + (rite.placed + 1) + ' OF 3',
      'The ' + spots[rite.placed],
      '<p>' +
        [
          'The candle flames leaned towards my fingers.',
          'A spoon scraped under the table.',
          'Something gripped the other end of the thread.',
        ][rite.placed] +
        '</p>' +
        plateStencil(spots),
      [
        ...entries
          .filter((k) => rings.indexOf(k) >= rite.placed)
          .map((k) => [
            keepsakes[k][0],
            () => {
              rite.placed = offeringOrder(rite.placed, k)
              resume()
              if (!rite.placed) {
                props.flicker = 1.1
                props.hatchBang = 1
                environment('crash')
                say('The plate was empty again.  [ J ] Read the inscriptions.')
              } else if (rite.placed === 3) {
                listenTime = 0
                advance('witness')
                environment('latch')
                say(
                  'The kitchen door clicked shut. They were counting us outside.',
                )
                doors[1].target = 0
              } else {
                environment(k === 'barrel' ? 'rustle' : 'coin')
                footAtWorld(-1, 1.7)
                say('The ' + spots[rite.placed] + ' was next.')
              }
              refresh()
              save(6)
            },
          ]),
        ['Read notes', () => journal(true)],
        ['Step back', resume],
      ],
    )
  }
  if (beat === 'witness') return say('Hold R at the dining room window.')
  const sign = (name) => {
    rite.signature = name
    advance('')
    resume()
    props.flicker = 1.5
    props.hatchBang = 1
    if (name === 'eye') environment('pattern')
    else {
      environment('scrape', -0.65)
      footAtWorld(-4.1, 1.85)
    }
    say(
      name === 'eye'
        ? 'The chain snapped. The boy whispered, “Now find her cash tin.”'
        : 'I felt the thread tighten around my wrist. The cash tin rattled in the bedroom.',
      5,
    )
  }
  popup(
    'seal',
    'THE SECOND SITTING   /   RECEIPT',
    'Who owes the meal?',
    '<p>A blue thumbprint rose through the paper. It was the size of a one-year-old’s.</p><p>“Write it down,” the man outside said. “Then one of you can go home.”</p>',
    [
      ['Draw the kitchen eye', () => sign('eye')],
      ['Write Kabir', () => sign('kabir')],
      ['Step away', resume],
    ],
    'paper',
  )
}
function listenCount(dt) {
  const listening = keys.has('r') && Math.hypot(x, z + 3.24) < 2.1
  $('listening').hidden = !listening
  if (!listening) return
  set('listenLabel', 'AT THE WINDOW')
  listenTime += dt
  const n = Math.floor(listenTime / 3.85)
  if (n >= countLines.length) {
    $('listening').hidden = true
    advance('chooseName')
    fx('knock')
    return
  }
  if (n !== lineIndex) {
    lineIndex = n
    environment(n === 3 ? 'scrape' : 'murmur', n % 2 ? 0.62 : -0.62)
  }
  $('listenFill').style.width =
    (100 * listenTime) / (countLines.length * 3.85) + '%'
  say(countLines[n].join('\n'), 0.25)
}

function respond(a) {
  if (rites[beat] || wires[beat]) {
    perform(a)
    return true
  }

  if (!beat) return false
  if (beat === 'run') {
    if (area === 'house' && a === 'door') {
      if (!props.doorOpen) toggleEntrance()
    } else if (area === 'yard' && a === 'gate' && !opened) {
      say('Hold E. The key is sticking!', 1.4)
    } else if (area === 'yard' && a === 'taxi' && opened) {
      fx('taxi')
      hospitalReturn()
    }
    return true
  }
  if (beat === 'rescue' && a === 'phone') {
    ringExtension()
    return true
  }
  if (a !== action()) return true
  switch (beat) {
    case 'pack':
      environment('rustle')
      next('store', 'box')
      say(
        'Kal subah ghar bik raha tha. Nani ki bachi hui saari cheezein ek dibbe mein aa gayin.',
      )
      break
    case 'store':
      environment('rustle')
      props.packed = true
      next('cricket')
      say(
        'Ma ka plaster abhi geela tha, phir bhi mere liye poora cake pack kar diya tha.',
      )
      break
    case 'cricket':
      fx('static')
      props.radio = true
      next('rest')
      say('The last over. I turned it up so I could hear from the window.')
      break
    case 'rest':
      restTime = 0.01
      refresh()
      set('task', 'Watch the rain.   [ E ] Skip')
      break
    case 'cutlery':
      environment('scrape')
      next('spoons')
      break
    case 'spoons': {
      if (since < 0.33) return true
      function take(spoon) {
        rite.spoon = spoon
        utensil('Bowl')
        next('fridge')
        resume()
        say(
          spoon === 'bent'
            ? 'I could hook the bent one over my thumb. My hand still remembered how.'
            : 'I’d always thought the straight one was mine.',
        )
      }
      popup(
        'spoons',
        'KITCHEN   /   THE GOOD SET',
        'Two teaspoons',
        '<p>Ma’s message said, “Keep the good spoon for me.” The straight one still had the shop sticker. The bent one had a tiny tooth mark.</p><p>Both handles were black with tarnish. I took one for dinner.</p>',
        [
          ['Take the straight spoon', () => take('straight')],
          ['Take the bent spoon', () => take('bent')],
        ],
      )
      break
    }
    case 'fridge':
      props.fridgeOpen = true
      environment('hinge')
      next('take')
      break
    case 'take':
      if (since < 0.36) return true
      environment('latch')
      props.fridgeOpen = false
      next('', 'tiffin')
      progress(2)
      say('Nani kept a whole lemon in the rice so I’d have to dig for it.')
      break
    case 'ladle':
      fx('plate')
      next('serve', 'bowl')
      break
    case 'serve':
      props.served = true
      fx('plate')
      next('')
      say('Maine phone ko gilaas se tika diya. Aadat thi.')
      break
    case 'clear':
      props.cleared = true
      props.served = false
      fx('plate')
      environment('scrape', -0.58)
      next('rinse', 'dish')
      say('A chair scraped across the floor in Ma’s old room.')
      break
    case 'rinse':
      props.tap = true
      environment('splash')
      next('leak')
      environment('scrape', -0.89)
      say(
        'Paani se do akshar saaf dikhne lage. ' +
          spoonMark(rite.spoon) +
          '. Peechhe kisi ne meri khaali plate mein chammach ghumaaya.',
        8,
      )
      break
    case 'leak':
      props.tap = false
      props.radio = false
      next('drip')
      save(3)
      say(
        'I needed the stairs beside the dining room window.  [ H ] Directions',
      )
      break
    case 'drip':
      environment('latch')
      next('steam')
      save(3)
      say('A hand had wiped the mirror from the other side.')
      break
    case 'steam':
      environment('rustle')
      next('drawer')
      save(3)
      footAtWorld(-2, 2.78)
      say('“My side of the bed.” Ma slept beside the lamp.')
      break
    case 'drawer':
      environment('scrape')
      next('lining')
      save(3)
      say('Half a page. There was something hard underneath the cloth.')
      break
    case 'lining': {
      if (since < 0.32) return true
      function page() {
        next('paperTrail', 'paper')
        save(3)
        resume()
        say('The writing desk on the landing. That’s where Ma kept her ledger.')
      }
      popup(
        'lining',
        'MA’S BEDROOM   /   ONE LOOSE CORNER',
        'A torn page',
        '<p>A grain of rice was sewn into each corner of the cloth. One seam had come undone. Something metal clicked against my nail.</p>',
        [
          [
            'Lift the lining',
            () => {
              rite.tag = true
              environment('rustle')
              popup(
                'badge',
                'KAIRI BEND PRIMARY   /   CLASS II',
                'NEEL',
                '<p>A school badge. The pin had rusted shut.</p><p>Ma had sewn a reminder underneath. “Say your own name first. If they say theirs before you, you forget.”</p><p>I pinned it inside my pocket.</p>',
                [['Take the page', page]],
                'paper',
              )
            },
          ],
          ['Take only the page', page],
        ],
        'paper',
      )
      break
    }
    case 'paperTrail':
      popup(
        'carbon',
        'MA’S HANDWRITING   /   4 SEPTEMBER 1989',
        'The first night',
        '<p>“I put the cot by my bed. He cried until I moved it above the kitchen. Now every time the pipes knock he puts a finger to his lips.”</p><p>The page I found in the drawer fitted the torn edge. Underneath, in a child’s pencil, someone had written <i>I was trying to hear my brother.</i></p><p>In the margin, a drawing of two jars. “Leave the mark of the one who ate alone. Open the other.”</p>',
        [
          [
            'Close the ledger',
            () => {
              next('listen')
              listenTime = 0
              wetTimer = 0.01
              save(3)
              resume()
              say('Footsteps outside. Back down the stairs to the front door.')
            },
          ],
        ],
        'paper',
      )
      break
    case 'listen':
      say('Stay near the door and hold R to listen.', 2)
      break
    case 'check':
      if (!props.bang) {
        say(
          'There was someone behind the curtain. I kept my eyes on the glass.',
          2.1,
        )
        return
      }
      props.radio = true
      props.pastWindow = true
      props.flicker = 1.4
      next('blackout')
      environment('rustle')
      say('A plate-sized ring of steam. On the outside of the glass.')
      break
    case 'blackout':
      props.radio = false
      fx('static')
      next('')
      progress(4)
      ringAt = t + 1.65
      say('I pulled the plug. The commentator kept counting.')
      break
    case 'inspect':
      environment('rustle')
      popup(
        'photo',
        'IN THE BOX   /   1989',
        'Two ticket stubs',
        '<p>Do ticket. Nau hafton ka farq. Pehle par seat 14. Doosre par seat khaali thi. 14 yaatri ke naam ki jagah likha tha.</p><p>Ma ki likhaai mein, “Isko bhi mod pe ulti aati hai.”</p><p>Between the tickets was a photograph of me in the kitchen. In the reflection of the oven door a second boy was holding the camera.</p>',
        [
          [
            previewWatch ? 'Finish practice' : 'Put the tickets away',
            () => {
              if (previewWatch) return returnToTitle()
              props.inspected = true
              next('')
              save(5)
              resume()
              footAtWorld(-3, 1.72)
            },
          ],
        ],
        'paper',
      )
      break
    case 'below':
      say('Hold R near the trapdoor.', 2)
      break
    case 'reply':
      if (taps > 0 && since < 0.14) break
      if (since > 1.7) taps = 0
      since = 0
      environment('tap')
      taps++
      if (taps < 3) {
        say(taps === 1 ? 'One.' : 'Two.', 1.3)
        break
      }
      advance('album')
      props.flicker = 1.5
      props.hatchBang = 1
      delay(0.53, () => {
        environment('crash', -0.25)
        say('“Three. Thank you.” His voice was right behind my ear.', 5)
      })
      break
    case 'washName':
      say('Keep holding E. The ink is dissolving.', 1.7)
      break
    case 'place':
      fx('plate')
      props.flicker = 1.4
      startRescue()
      break
    case 'rescue':
      say('Hold E to lift. Crouch to keep it quiet.', 1.6)
      break
  }
  return true
}
function tickStory(dt) {
  since += dt
  props.hatchBang = Math.max(0, (props.hatchBang || 0) - dt)
  props.flicker = Math.max(0, props.flicker - dt)
  if (transition) {
    transition.left -= dt
    if (transition.left <= 0) {
      const fn = transition.done
      transition = null
      fn()
    }
    return
  }
  if (beat === 'washName') {
    const wet = focus === 'sink' && keys.has('e')
    if (wet && !props.tap) environment('splash')
    props.tap = wet
    pressure = grip(pressure, wet, dt, 1.7)
    meter('RINSE THE RECEIPT', pressure)
    if (pressure === 1) {
      pressure = 0
      props.tap = false
      meter('', 0)
      next('place', 'spoon')
      save(9)
      say('The red line came off my wrist. Both spoons were warm.')
    }
  }
  if (wires[beat] && !high && !flight(x, z)) sweepRoom(dt)
  else if (props.sweep != null || high) {
    props.sweep = null
    exposure = 0
    set('watcher', '')
  }
  if (landing) stairsEncounter(dt)
  if (beat === 'witness') listenCount(dt)

  if (restTime) {
    restTime += dt
    let n = Math.floor(restTime / 3.8)
    if (n >= lines.length) {
      endRest()
      return
    }
    if (n !== lineIndex) {
      lineIndex = n
      const [who, what] = lines[n]
      say(who + '\n' + what, 3.9)
      if (n === 1) environment('crowd', 0.46)
      if (n === 2 || n === 4) fx('sms')
    }
  }
  if (beat === 'below') {
    const near = x > 4.12 && Math.hypot(x - 4.78, z + 0.457) < 1.92
    const active = !high && keys.has('r') && near
    $('listening').hidden = !active
    if (active) {
      set('listenLabel', 'LISTENING THROUGH THE FLOOR')
      listenTime += dt
      const n = Math.floor(listenTime / 3.22)
      if (n >= belowLines.length) {
        $('listening').hidden = true
        taps = 0
        next('reply')
        say('The plate. Three taps.', 3)
        return
      }
      $('listenFill').style.width =
        (listenTime / (3.22 * belowLines.length)) * 100 + '%'
      if (n !== lineIndex) {
        lineIndex = n
        if (n === 0) environment('pattern')
        else if (n !== 2) environment('murmur', -0.26)
      }
      say(belowLines[n].join('\n'), 0.25)
    } else if (t > cueTime) {
      environment('pattern', volumePan(4.78 - x, -0.46 - z, yaw).pan)
      cueTime = t + 5.6
    }
  }
  if (beat === 'listen') {
    set('listenLabel', 'LISTENING AT THE DOOR')
    if (!high && wetTimer > 0 && since >= wetTimer) {
      footAtWorld(
        4.3 - Math.min(5, Math.round(wetTimer / 0.68)) * 0.54,
        4.14,
        'wood',
        1.23,
      )
      wetTimer = wetTimer > 3 ? 0 : wetTimer + 0.68
    }
    const near = Math.hypot(x - 1.55, z - 4.02) < 2.05
    if (!high && keys.has('r') && near) {
      listenTime += dt
      props.rattle = listenTime > 13.8
      const n = Math.floor(listenTime / 2.97)
      if (n >= whispers.length) {
        $('listening').hidden = true
        props.rattle = false
        props.tapped = props.bang = false
        props.stare = props.peek = 0
        props.pastWindow = false
        props.tracks = true
        next('check')
        environment('crash', 0.05)
        say('The handle turned against my hand.')
        return
      }
      $('listening').hidden = false
      $('listenFill').style.width = (listenTime / 14.85) * 100 + '%'
      if (n !== lineIndex) {
        lineIndex = n
        environment('murmur', n % 2 ? 0.31 : -0.31)
      }
      say(whispers[n].join('\n'), 0.25)
    } else {
      props.rattle = false
      $('listening').hidden = true
    }
  }
  if (beat === 'drip' && since > 2.13) {
    environment('splash', volumePan(-1.8 - x, -3.2 - z, yaw).pan)
    since = 0
  }
  if (beat === 'leak' && since > 2.4) {
    environment('splash')
    since = 0
  }
  if (beat === 'check') {
    const dir = lookVector.set(0.55, 1.84, -3.39).sub(cam.position)
    const watching =
      !high &&
      Math.abs(x) < 3.8 &&
      (focus === 'window' || dir.normalize().dot(cameraDir) > 0.91)
    if (since > 1.1 && !props.tapped) {
      props.tapped = true
      environment('tap', 0.43)
    }
    if (watching && since > 1.2) props.stare = (props.stare || 0) + dt
    const stare = props.stare || 0
    props.peek =
      smooth((since - 0.84) / 1.26) * (1 - smooth((stare - 1.78) / 0.56))
    if (stare > 1.55 && !props.bang) {
      props.bang = true
      props.flicker = 0.35
      environment('glass', 0.16)
      say('A hand hit the other side.', 1.9)
    }
  }
  if (beat === 'blackout' && since > 1.48 && t > cueTime) {
    cueTime = t + 5
    fx('static')
    environment('murmur', 0.73)
  }
  if (beat === 'reply' && taps > 0 && since > 1.7) {
    taps = 0
    say('Three taps together. Like a knock.', 2.4)
  }
  if (step === 6 && !beat && since > 1.85 && t > cueTime) {
    footAtWorld(-5.6, 1.82)
    cueTime = t + 3.46
  }
  if (!landing && beat === 'inspect' && since > 1.85 && t > cueTime) {
    footAtWorld(-5.3, 1.34)
    cueTime = t + 3.3
  }
}
function endRest() {
  restTime = 0
  next('cutlery')
  say(
    'The lights across the valley were going out one at a time. Dinner first.',
  )
}
// A shared room, two names. Both boys have to be accounted for.
let pressure = 0,
  bellAt = 0,
  bellUntil = 0,
  nextBell = 0
function names(first = false, wrong = false) {
  const ink = rite.signature === 'kabir'
  const call = (name) => {
    if (!first && name === 'Kabir') {
      utensil('Cup')
      return names(true)
    }
    if (!first || name !== 'Neel') {
      fx('knock')
      return names(false, true)
    }
    rite.ledger = true
    environment('scrape')
    popup(
      'brother',
      '11:08 PM   /   REGISTER OF RETURNS',
      '“Neel.”',
      '<p>“Seedhiyan tune banaayi thi?”</p><p>Neel hansa. “Tera ghar tha. Mere liye andar aane ka raasta hi nahi tha.”</p><p>Humne photo ke dono kone pakde. Beech mein sirf RETURN phata.</p><p>The iron grate fell between us. He pushed his spoon through. “Lift the kitchen latch and I can get out through the coal chute.” “Put both spoons on one plate. They count the plates, Kabir.”</p><p>' +
        (ink
          ? 'My name was still wet on the receipt. I could wash it off in the kitchen.'
          : 'The kitchen eye bled through the receipt. The debt was theirs.') +
        '</p>',
      [
        [
          'Climb out with both spoons',
          () => backFromCellar(afterLedger(rite.signature)),
        ],
      ],
    )
  }
  popup(
    'names',
    'NIGHT KITCHEN   /   ATTENDANCE',
    'Two boys in one photograph',
    '<p>Ma had an arm around each of us. On the back she had crossed out RETURNED and written BROTHERS.</p><p>' +
      (wrong
        ? 'Both receipts went blank. Say your own name first.'
        : first
          ? '“Kabir.” My name stayed on the paper. Behind the grate he whispered, “And when I’m facing away, what will you call me?”'
          : 'The boy faced the wall. The clerk outside began to count. Who answers first?') +
      '</p>',
    [
      ['Kabir', () => call('Kabir')],
      ['Neel', () => call('Neel')],
    ],
    'paper',
  )
}
function backFromCellar(stage) {
  step = 9
  rite.ledger = true
  pressure = 0
  props.tap = false
  props.pastWindow = true
  spawn('house', 4.79, -1.73, stage === 'washName' ? 0 : pi / 2, -0.27)
  next(stage, stage === 'washName' ? 'paper' : 'spoon')
  save(9)
  resume()
}
function startRescue(retry = false) {
  pressure = bellAt = bellUntil = nextBell = 0
  props.lift = 0
  props.paired = true
  props.escape = false
  props.doorOpen = false
  scare = transition = null
  resetHunter()
  $('menu').hidden = true
  $('hud').hidden = false
  if (retry) {
    for (const d of doors) d.angle = d.target = 1.53
    spawn('house', 0.47, 1.36, -1.59, -0.08)
  }
  torchOn = false
  boy.visible = true
  boy.position.set(6.46, 0, -1.35)
  boy.rotation.y = -pi / 2
  next('rescue')
  save(9)
  resume()
  say(
    'A cook was guarding the hatch. The red phone could ring the bedroom extension.',
    6,
  )
}
function ringExtension() {
  if (bellAt || t < bellUntil) return say('The line was busy.', 1.6)
  bellAt = t + 2.4
  environment('latch')
  say('Two seconds before the bedroom rings. Crouch beside the front door.', 3)
}
function meter(label, f) {
  $('listening').hidden = f <= 0
  set('listenLabel', label)
  $('listenFill').style.width = f * 100 + '%'
}
function rescueTick(dt) {
  const p = boy.position
  const range = Math.hypot(p.x - x, p.z - z)
  if (bellAt && t >= bellAt) {
    bellAt = 0
    bellUntil = t + 16
    nextBell = 0
  }
  if (t < bellUntil && t >= nextBell) {
    nextBell = t + 2.4
    environment('extension', volumePan(-5.65 - x, 1.84 - z, yaw).pan)
    if (!lastKnown) {
      noise = { x: -5.65, z: 1.84, until: bellUntil }
      replan = 0
    }
  }
  const facing =
    (Math.sin(boy.rotation.y) * (x - p.x) +
      Math.cos(boy.rotation.y) * (z - p.z)) /
    Math.max(0.001, range)
  const distracted =
    t < bellUntil && !torchOn && range > (low > 0.55 ? 1.16 : 3.1)
  const seen =
    !distracted &&
    inView(
      range,
      facing,
      !visiblePath(p.x, p.z, x, z, low > 0.55),
      low > 0.55,
      torchOn,
    )
  notice = raiseAlarm(range, seen, low > 0.55, torchOn, notice, dt)
  if (seen && notice > 0.74) {
    if (!lastKnown) {
      fx('breath')
      replan = 0
    }
    lastKnown = [x, z]
    alertUntil = t + 2.2
    noise = null
  } else if (t > alertUntil) lastKnown = null
  if (noise && noise.until < t) noise = null
  const dest =
    lastKnown ||
    (t < retreatUntil
      ? retreatTarget
      : noise
        ? [noise.x, noise.z]
        : [6.46, -1.35])
  const distance = Math.hypot(p.x - dest[0], p.z - dest[1])
  if (distance > 0.26)
    track(boy, dt, lastKnown ? 2.8 : noise ? 1.92 : 1.03, ...dest)
  else {
    boy.rotation.y = shortTurn(boy.rotation.y, noise ? pi : -pi / 2, 3, dt)
    animateVisitor(boy, dt, t, 0, Math.sin(t * 1.7) * 0.51)
  }
  if (scare) return
  if (range < 0.8 && visiblePath(p.x, p.z, x, z, false))
    return surprise('caught')
  const listening = listeningForSteps()
  set(
    'watcher',
    lastKnown
      ? 'HE SAW YOU'
      : listening
        ? stepCaption()
        : noise
          ? 'HE HEARD SOMETHING'
          : notice > 0.15
            ? 'KEEP LOW'
            : '',
  )
  const pulling = keys.has('e') && focus === 'hatch'
  if (pulling && pressure === 0) {
    environment('hinge')
    soundAt(x, z, keys.has('c') ? 1.7 : 5)
  }
  pressure = grip(pressure, pulling, dt, 1.65)
  props.lift = pressure
  meter('LIFT THE GRATE   /   KEEP HOLDING', pressure)
  if (pressure === 1) {
    meter('', 0)
    environment('crash')
    memory = rememberDoor(scene, doors[0])
    boy.visible = false
    keys.clear()
    torch.intensity = 0
    set('focus', '')
    set('watcher', '')
    $('keys').hidden = true
    $('cross').hidden = true
    $('hunt').hidden = true
  }
}
let memory = null
function replayDoor(dt) {
  const done = memory.draw(dt, cam, still, (brace, shock, line, ready) => {
    const motion = { brace, shock, sway: 0, gait: 0, kick: 0, holding: 0 }
    set('time', 'JULY 1995    /    NANI’S ROOM')
    set(
      'task',
      !brace
        ? ''
        : ready
          ? 'Release Space or press E to let him in.'
          : 'Hold Space. Listen to the door.',
    )
    say(line)
    home.update(t, dt, step, 0, 0, false, {
      ...props,
      viewerX: -4.86,
      viewerZ: 1.85,
      viewYaw: -pi / 2,
      pushDoor: 0,
      motion,
      shadow: false,
    })
    drawWorld(scene)
    drawHeld(renderer, '', cam.aspect, dt, 0, t, motion)
  })
  if (done) {
    memory = null
    $('cross').hidden = false
    startEscape(true)
  }
}
function hospitalReturn() {
  score('')
  next('tea')
  save(9)
  $('hud').hidden = true
  $('listening').hidden = true
  dawn('neel')
  popup(
    'hospital',
    '20 JULY 2008   /   5:12 AM',
    'Ward 3',
    '<p>Ma ke plaster pe maine neele pen se ghar banaaya. Neel ne mere haath se pen le liya. Doosri taraf ek aur darwaaza bana diya.</p><p>“Kundi?” Ma ne poochha.</p><p>Neel ne dhakkan waapas laga diya.</p><p>Chai waala cake ka aakhri tukda kaatne laga. “Bhaiya, rehne do. Do chammach de do.”</p>',
    [
      [
        'Bring Ma her tea',
        () => {
          if (shown !== 'hospital') return
          shown = 'serving'
          $('overlay').hidden = true
          utensil('Cup')
          const began = performance.now()
          function pour(now) {
            const f = Math.min(1, Math.max(0, (now - began) / 1050))
            dawn('neel', f * f * (3 - 2 * f))
            if (f < 1) requestAnimationFrame(pour)
            else finish('neel')
          }
          requestAnimationFrame(pour)
        },
      ],
    ],
    'dawn',
  )
}
// Neel gets out through the coal chute and reaches the other side
// of the latch. He stays off the player's line through the opening.
let neel, routeOut, gateHand
function joinAtGate() {
  if (!neel) {
    neel = visitor(true)
    neel.scale.setScalar(0.958)
    gateHand = neel.getObjectByName('arm-1')
    outside.scene.add(neel)
  }
  neel.visible = true
  neel.position.set(2.84, 0, 3.4)
  neel.rotation.y = -1.1
  routeOut = [
    [1.36, 4.08],
    [0.68, 7.48],
    [0.56, 8.45],
  ]
}
function escort(dt) {
  const p = neel.position
  const { heading, travelled } = followRoute(
    p,
    routeOut,
    dt * (opened ? 3.6 : 3.92),
  )
  const ready = !routeOut.length && !opened
  if (heading !== undefined || ready)
    neel.rotation.y = shortTurn(neel.rotation.y, heading ?? -0.57, 13, dt)
  if (
    animateVisitor(
      neel,
      dt,
      t,
      travelled / Math.max(0.001, dt),
      ready ? -0.38 : 0,
      0,
    )
  )
    footAtWorld(p.x, p.z, 'gravel', 0.59)
  if (ready) {
    gateHand.rotation.x = -1.36 - latch * 0.17
    gateHand.rotation.z = -0.12
  }
  if (!routeOut.length && opened) neel.visible = false
  return ready
}
function startEscape(fromHatch = false) {
  latch = 0
  step = 9
  $('keys').hidden = false
  runner.rotation.set(0, 0, 0)
  mode = 'play'
  $('menu').hidden = true
  $('hud').hidden = false
  opened = false
  loss = false
  props.escape = true
  props.doorOpen = false
  scare = null
  transition = null
  resetHunter()
  for (const d of doors) {
    d.target = 1.53
  }
  props.paired = true
  props.lift = 1
  if (!fromHatch) spawn('house', 4.79, -1.73, pi / 2, -0.09)
  keys.clear()
  torchOn = false
  next('run', 'key')
  runTime = 0
  boy.visible = true
  if (!fromHatch) boy.position.set(-5.24, 0, 1.87)
  boy.rotation.y = Math.PI / 2
  runner.visible = false
  if (neel) neel.visible = false
  fx('knock')
  say(
    'Neel ne jaali se chaabi di. “Iss baar khol!”   Shift to run. E at the front door.',
    3.5,
  )
  save(9)
  resume()
}
function chase(dt) {
  runTime += dt
  if (t > beatAt) {
    fx('heart')
    beatAt = t + 0.53
  }
  if (area === 'house') {
    if (runTime > 2.5) track(boy, dt, 2.24, x, z)
  } else {
    const ready = escort(dt)
    if (!opened) {
      const engaged = keys.has('e') && focus === 'gate'
      const old = latch
      latch = Math.min(ready ? 1 : 0.48, turnKey(latch, engaged, dt))
      if (engaged && Math.floor(old * 4) !== Math.floor(latch * 4))
        environment('latch')
      $('listening').hidden = latch <= 0
      set(
        'listenLabel',
        ready ? 'NEEL  /  “NOW. KEEP TURNING!”' : 'WAIT FOR NEEL   /   HOLD E',
      )
      $('listenFill').style.width = latch * 100 + '%'
      if (latch >= 1) {
        opened = true
        routeOut = [
          [0.41, 9.83],
          [0.32, 10.42],
          [-1.71, 11.43],
        ]
        $('listening').hidden = true
        fx('gate')
        refresh()
        say('Right of the gate. The taxi!', 1.7)
      }
    }
    if (runTime < 1.68) {
      runner.position.set(0, 0.32, 0.96)
      return
    }
    runner.visible = true
    const through =
      runner.position.z > 9.55 || (z <= 8.52 && runner.position.z > 3.16)
    const a = through ? x : 0,
      b = through ? z : Math.min(Math.max(z, 1.1), 9.84)
    const d = Math.hypot(a - runner.position.x, b - runner.position.z)
    const stride = Math.min(dt * (through ? 2.82 : 2.23), d)
    if (d > 0.001) {
      runner.position.x += ((a - runner.position.x) * stride) / d
      runner.position.z += ((b - runner.position.z) * stride) / d
      runner.rotation.y = shortTurn(
        runner.rotation.y,
        Math.atan2(a - runner.position.x, b - runner.position.z),
        10,
        dt,
      )
    }
    runner.position.y = yardHeight(runner.position.z)
    if (animateVisitor(runner, dt, t, stride / Math.max(0.001, dt)))
      footAtWorld(runner.position.x, runner.position.z, 'gravel')
    if (Math.hypot(x - runner.position.x, z - runner.position.z) < 0.88)
      surprise('caught')
  }
}

const backupKey = 'omp.v3.checkpoint'
function returnToTitle() {
  if (
    ['#hunt', '#watch', '#endings', '#finale', '#gate', '#window'].includes(
      location.hash,
    )
  )
    location.hash = ''
  location.reload()
}
$('titleReturn').onclick = returnToTitle
let practicing = false
function save(n) {
  if (practicing) return
  try {
    localStorage.setItem(
      backupKey,
      JSON.stringify({
        step: n,
        seen,
        visited,
        beat,
        area,
        extinguished,

        rite,
        played,
      }),
    )
  } catch {}
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(backupKey))
    if (data && [0, 3, 5, 6, 7, 9].includes(data.step)) return data
  } catch {}
}
function spawn(where, a, b, angle = 0, tilt = -0.07) {
  letGo()
  lean = 0
  vx = vz = low = strafe = gait = 0
  high = false
  crossed = false
  entrance.angle = entrance.speed = 0
  entrance.side = 1
  area = where
  acoustics(where)
  x = a
  z = b
  yaw = angle
  pitch = tilt
  walk = 0
  focus = ''
  if (beat !== 'run' || where !== 'yard') keys.clear()
  const world =
    where === 'yard' ? outside.scene : where === 'cellar' ? below.scene : scene
  switchLight(world)
  torchOn = where === 'cellar'
  say('')
  refresh()
}
function upperGoal() {
  return !!highBeats[beat] || beat === 'exchange' || (step === 5 && seen !== 7)
}
function objective() {
  if (memory) return 'Listen for two taps, then one. Release Space or press E.'
  if (step === 0 && area === 'house' && props.doorOpen)
    return 'Turn around and bolt the door.   [ E ]'
  if (high && beat === 'inspect')
    return 'Go downstairs to the box on Nani’s bed.'
  if (high && !upperGoal())
    return 'Go downstairs. ' + (beats[beat]?.[1] || tasks[step])
  if (beat === 'search')
    return (
      'Find ' +
      entries
        .filter((k) => !rite.found.includes(k))
        .map(
          (k) =>
            ({
              letter: 'postbox',
              barrel: 'rain barrel',
              shrine: 'garden shrine',
            })[k],
        )
        .join(' · ') +
      '   ' +
      rite.found.length +
      '/3'
    )
  if (passage() && props.doorOpen && !(area === 'house' && step === 0))
    return area === 'yard'
      ? 'Walk through the doorway.'
      : 'Walk out to the gate.'
  if (beat === 'bind')
    return (
      'Fill the rings from outside in.   ' + rite.placed + '/3   [ J ] Notes'
    )
  if (step === 7)
    return 'Stay unseen until the phone rings, or hide in the wardrobe.'
  if (beat === 'rescue')
    return 'Hold E at the kitchen hatch. Use the red phone to draw him away.'
  if (beat === 'run')
    return area === 'house'
      ? 'Run to the front door!'
      : opened
        ? 'Get in the taxi on the right!'
        : 'Sprint to the gate. Hold E to turn the key!'
  if (beats[beat]) return beats[beat][1]

  if (area === 'yard')
    return opened
      ? 'Follow the path to the front door.'
      : 'Open the iron gate of No. 6.'
  if (area === 'cellar' && !rite.jar)
    return 'Check the two marked jars on the left shelf.'
  if (area === 'cellar' && !rite.song)
    return (
      'Right shelf. Tap the birthday game backwards.  ' +
      strikes +
      ' / 6    [ H ] Hint'
    )
  if (area === 'cellar')
    return extinguished === 3
      ? 'Open the ledger on the central plinth.'
      : 'Put out the three candles in reverse camera order.   ' +
          extinguished +
          ' / 3'
  if (step === 5 && seen !== 7)
    return 'Watch the three CCTV feeds at the upstairs landing desk.'
  if (step === 9) return 'Use the brass key on the hatch in the kitchen floor.'
  return tasks[step]
}
function action() {
  if (beat === 'search') return entries.find((k) => !rite.found.includes(k))
  if (beat === 'run')
    return area === 'house' ? 'door' : opened ? 'taxi' : 'gate'
  if (beats[beat]) return beats[beat][0]
  if (area === 'yard') return opened ? 'porch' : 'gate'
  if (area === 'cellar') {
    const goal = cellarGoal(rite, extinguished)
    return goal === 'candles' ? sequence[extinguished] : goal
  }
  if (step === 9) return 'hatch'
  return step === 5 && seen !== 7 ? 'monitor' : actions[step]
}
function refresh() {
  props.drip = beat === 'drip'
  // Keep the prompt below small objects such as jar lids and spoon handles.
  $('focus').classList.toggle(
    'inspect',
    area === 'cellar' ||
      ['cutlery', 'spoons', 'drawer', 'lining'].includes(beat),
  )
  props.cutlery = beat === 'spoons'
  props.wiped = ['drawer', 'lining', 'paperTrail'].includes(beat)
  props.drawer = beat === 'lining' || beat === 'paperTrail'

  if (!wires[beat]) {
    props.sweep = null
    set('watcher', '')
  }
  score(music(step, beat, area))
  props.watching =
    beat === 'search' || beat === 'returnHome' ? rite.found.length : 0
  props.rite =
    step === 6 && ['trace', 'bind', 'witness', 'chooseName'].includes(beat)
      ? rite.placed
      : -1
  $('notes').hidden = !(rites[beat] || wires[beat])
  set(
    'time',
    high
      ? 'UPSTAIRS   /   ' + times[step] + ' PM'
      : wires[beat]
        ? 'RETURN EXCHANGE   /   10:50 PM'
        : step === 6 && (rites[beat] || rite.signature)
          ? 'THE SECOND SITTING   /   ' +
            (rite.notes.length ? '10:52 PM' : '10:49 PM')
          : beat === 'run' || beat === 'rescue'
            ? 'KAIRI BEND   /   11:12 PM'
            : restTime
              ? 'NO. 6   /   10:25 PM'
              : area === 'yard'
                ? 'KAIRI BEND   /   10:12 PM'
                : area === 'cellar'
                  ? 'COLD STORE   /   11:06 PM'
                  : 'NO. 6    /    ' + times[step] + ' PM',
  )
  set('task', objective())
  $('hunt').hidden = step !== 7 && beat !== 'rescue'
  if (beat === 'rescue')
    set('hunt', 'C  Sneak     R  Listen     G  Coin  × ' + coinsLeft())
  if (step === 7)
    set('hunt', 'C  Sneak     R  Listen     G  Coin  × ' + coinsLeft())
  set('focus', '')
}
function allTargets() {
  if (high) return upstairsTargets
  if (beat === 'run' && area === 'yard') return exitTargets
  return area === 'yard'
    ? yardTargets
    : area === 'cellar'
      ? cellarTargets
      : targets
}
function floorHeight() {
  return area === 'yard'
    ? yardHeight(z)
    : area === 'cellar'
      ? cellarHeight(z)
      : high
        ? rise
        : flight(x, z)
          ? stairHeight(x)
          : 0
}
function canWalk(a, b) {
  if (high)
    return upstairs(a, b) && !upperDoors.some((d) => gap(d, a, b) < 0.228)
  if (
    area === 'house' &&
    a < -3.43 &&
    Math.abs(b + 1.55) < 0.57 &&
    a >= -9.47 &&
    step !== 7 &&
    beat !== 'rescue' &&
    beat !== 'run'
  )
    return true

  if (area === 'yard' || area === 'house') {
    const u = area === 'yard' ? a + origin.x : a,
      v = area === 'yard' ? b + origin.z : b
    if (gap(entrance, v, -u) < 0.228) return false
    // Back out of the reveal even if the player closes the door halfway.
    if (area === 'yard' && v >= frontZ && v < 5.48 && Math.abs(a) < 0.435)
      return true
    if (
      area === 'house' &&
      v <= frontZ &&
      v >= 3.98 &&
      Math.abs(a - origin.x) < 0.435
    )
      return true
    if (
      v >= 3.98 &&
      v < 5.48 &&
      (passage() ||
        (crossed && (area === 'yard' ? v >= frontZ : v <= frontZ))) &&
      props.doorOpen &&
      frontPath(u, v, entrance.angle)
    )
      return true
  }

  return area === 'yard'
    ? yardAllowed(a, b, opened)
    : area === 'cellar'
      ? cellarAllowed(a, b)
      : allowed(a, b, blocks) && !doors.some((d) => gap(d, a, b) < 0.228)
}
let lastFeedFrame = -1,
  signalTime = 0,
  landing = null,
  previewWatch = false
function channelInfo() {
  const complete = (seen & (1 << feed)) !== 0
  const count = (seen & 1) + ((seen >> 1) & 1) + ((seen >> 2) & 1)
  set(
    'watch',
    complete
      ? [
          'By the gatepost. He’s looking straight at the lens.',
          'He saw the camera. He’s looking towards the stairs.',
          'The ring in the kitchen floor. That’s what it opens onto.',
        ][feed]
      : [
          'The gate moved. Something’s behind the post.',
          'That’s my coat. I left it hanging in the bedroom.',
          'I thought there was solid rock under the house.',
        ][feed],
  )
  set(
    'count',
    step === 9
      ? 'Nani’s note   /   Put out the lights in reverse order.'
      : seen === 7
        ? 'Footsteps on the stairs.    [ E ]  Step away'
        : complete
          ? 'Checked  ' +
            count +
            ' / 3    ·    Switch to CAM 0' +
            ([0, 1, 2].find((i) => !(seen & (1 << i))) + 1)
          : 'Watch the feed   ·   ' +
            Math.floor((100 * signalTime) / exposureTime[feed]) +
            '%     /     ' +
            count +
            ' of 3',
  )
}
function openFeed(n) {
  const channelIndex = (n + feeds.length) % feeds.length
  if (mode === 'camera' && channelIndex === feed) return
  feed = channelIndex
  const channel = feeds[feed]
  mode = 'camera'
  keys.clear()
  unlock()
  $('hud').hidden = true
  $('camera').hidden = false
  document.body.classList.add('watching')
  securityCam.position.set(...channel.from)
  securityCam.lookAt(...channel.at)
  lastFeedFrame = -1
  signalTime = 0
  freeze = 0.24
  fx('static')
  set('channel', 'CAM 0' + (feed + 1) + '   /   ' + channel.name.toUpperCase())
  set('mark', channel.mark.toUpperCase())
  channelInfo()
}
function closeFeed() {
  $('camera').hidden = true
  document.body.classList.remove('watching')
  $('hud').hidden = false
  fx('click')
  if (step === 5) {
    if (seen === 7 && !beat && !props.inspected) {
      next('inspect')
      landing = watchState()
      say(
        'Ritu   “Us camera mein mic nahi hai, Kabir. Seedhiyan tere peechhe baj rahi hain.”',
        3.3,
      )
    } else if (seen !== 7)
      say('I needed to watch each feed until the picture cleared.', 4)
    save(5)
  }
  refresh()
  resume()
}
$('switch').onclick = () => openFeed(feed + 1)
$('back').onclick = closeFeed
function film(dt) {
  const recording = [outside.scene, scene, below.scene][feed]
  const prev = signalTime
  signalTime += dt
  if (feed === 0) outside.update(dt, 10, true, 0, true, { signalTime })
  if (feed === 1) {
    home.update(t, dt, step, 0, 0, false, {
      ...props,
      onFlight: false,
      above: false,
      inUpperRoom: false,
    })
    const notice = smooth((signalTime - 1.05) / 1.4),
      turnAway = smooth((signalTime - 3) / 0.8)
    boy.visible = true
    boy.position.set(1.69, 0, -0.54)
    boy.rotation.set(0, -2.92 + 2.02 * notice - 0.77 * turnAway, 0)
    animateVisitor(
      boy,
      dt,
      t,
      0,
      0.06 * notice - 0.55 * turnAway,
      0.13 * notice,
    )
    if (prev < 1.45 && signalTime >= 1.45) environment('scrape', -0.34)
  }
  if (feed === 2) below.update(t, 0, true, dt)
  if (!(seen & (1 << feed))) {
    seen = watched(seen, feed, signalTime)
    if (seen & (1 << feed)) {
      if (seen === 7) footAtWorld(-5.26, -1.53, 'wood', 1.6)
      else fx('click')
    }
    channelInfo()
  }
  freeze = Math.max(0, freeze - dt)
  if (freeze > 0 || $('burst').style.opacity !== '0')
    $('burst').style.opacity = freeze * 3
  set(
    'stamp',
    '19 / 07 / 08     ' +
      (step === 9 ? '23:02:' : '22:41:') +
      String(Math.floor(t) % 60).padStart(2, '0'),
  )
  const field = feed === 1 ? 67 - 20 * smooth((signalTime - 0.56) / 2.5) : 67
  if (securityCam.aspect !== cam.aspect || securityCam.fov !== field) {
    securityCam.fov = field
    securityCam.aspect = cam.aspect
    securityCam.updateProjectionMatrix()
  }
  torch.intensity = 0
  const frameNumber = feedFrame(signalTime)
  if (frameNumber !== lastFeedFrame) {
    lastFeedFrame = frameNumber
    renderer.render(recording, securityCam)
  }
  boy.visible = false
}
function stairsEncounter(dt) {
  if (!landing) return
  if (!high || beat !== 'inspect' || x > -3.8) {
    boy.visible = false
    landing = null
    return
  }
  const sx = stairPosition(landing),
    sy = stairHeight(sx)
  const toMask = lookVector.set(sx, sy + 1.68, -1.55).sub(cam.position)
  const looking = toMask.normalize().dot(cameraDir) > 0.87
  const hidden = low > 0.74 && !torchOn && z > -0.42 && x > -9.28 && x < -5.76
  const signal = onStairs(
    landing,
    dt,
    looking,
    Math.hypot(x - sx, z + 1.55),
    hidden,
  )
  if (signal === 'gone') {
    boy.visible = false
    landing = null
    say('The tape on the box downstairs was tearing.', 3)
    return
  }
  if (signal === 'step') footAtWorld(sx, -1.55, 'wood', 1.6)
  if (signal === 'stop') {
    fx('breath')
    say(
      'He stopped on the last step.    [ C ]  Duck behind the rail. Torch off.',
      3.2,
    )
  }
  if (signal === 'evaded') {
    say('I could hear his coat brush the wood as he turned.', 2)
    environment('rustle', -0.18)
  }
  if (signal === 'strike') {
    environment('rail', volumePan(sx - x, -1.55 - z, yaw).pan)
    say('')
    props.flicker = 0.54
  }
  if (signal === 'leave') environment('rustle')
  const hit = landing.strike
    ? smooth(landing.retreat / 0.13) *
      (1 - smooth((landing.retreat - 0.18) / 0.33))
    : 0
  boy.visible = true
  boy.position.set(sx, sy, -1.55 + 0.43 * hit)
  const angle = Math.atan2(x - sx, z + 1.55)
  boy.rotation.y =
    angle +
    Math.atan2(Math.sin(pi / 2 - angle), Math.cos(pi / 2 - angle)) *
      smooth((landing.retreat - 0.22) / 0.39)
  animateVisitor(
    boy,
    dt,
    t,
    Math.abs(stairPosition(landing) - sx) / Math.max(0.001, dt),
    0,
    hit,
  )
}
function outdoorAction(k) {
  if (k === 'gate') {
    if (opened) return say('The gate wouldn’t stay shut.')
    opened = true
    refresh()
    fx('gate')
    say('The taxi driver promised to pick me up in the morning.')
    return
  }
  if (k === 'letter')
    return popup(
      'notice',
      'KAIRI BEND   /   RESIDENTS’ NOTICE',
      'Sunday collection',
      '<p>Leave empty tiffins by the gate before eight. The lunch van won’t come up the hill during the road repairs.</p><p>On the back, in Nani’s handwriting, a shopping list. Tea. Sugar. One tin of orange sweets for Kabir.</p>',
      [['Put it back', resume]],
      'paper',
    )
  if (k === 'porch') toggleEntrance()
}
function markedJars(wrong = false) {
  const open = (mark) => {
    if (mark !== otherMark(rite.spoon)) {
      environment('latch')
      return markedJars(true)
    }
    rite.jar = true
    utensil('Cup')
    save(9)
    refresh()
    popup(
      'receipt',
      'COLD STORE   /   ' + mark,
      'Still warm',
      '<p>The ' +
        (rite.spoon === 'bent' ? 'straight' : 'bent') +
        ' spoon was under the sugar. I pulled it out. There was a fresh smear of rajma on it.</p><p>Bowl twice. Cup once. Plate three times. A voice came through the wall. “Play it backwards. Your turn to put me to sleep.”</p>',
      [['Keep the spoon', resume]],
      'paper',
    )
  }
  popup(
    'jars',
    'LEFT SHELF   /   ' + spoonMark(rite.spoon) + ' ON MY SPOON',
    'Two jars',
    '<p>' +
      (wrong
        ? 'The lid turned on its own and pinched my finger. That was the spoon I ate with.'
        : 'I remembered Ma’s note. Leave the mark of the one who ate alone.') +
      '</p>',
    [
      ['Open KA', () => open('KA')],
      ['Open NI', () => open('NI')],
      ['Step back', resume],
    ],
  )
}
const dishes = { thali: 'Plate', dishes: 'Cup', katori: 'Bowl' }
let strikes = 0
function birthday(dish) {
  kick = 1
  utensil(dish)
  below.strike(dish)
  strikes = tapDish(strikes, dish)
  if (strikes === lullaby.length) {
    rite.song = true
    save(9)
    refresh()
    footAtWorld(1.3, -2.7, 'stone')
    say(
      '“You always got stuck in the middle.” He laughed. Three wicks bent towards me. Last camera first.',
      8,
    )
  } else {
    set('task', objective())
    say(
      strikes
        ? lullaby.slice(0, strikes).join('  ·  ')
        : 'A knock from behind the wall. Start again. Last utensil first. [ H ] Hint',
      4,
    )
    if (!strikes) environment('latch')
  }
}
function cellarAction(k) {
  if (k === 'stairs') {
    strikes = 0
    spawn('house', 4.79, -1.73, pi, -0.59)
    fx('gate')
    save(9)
    say('The cellar key was still in my hand.')
    return
  }
  if (!rite.jar)
    return k === 'jars'
      ? markedJars()
      : say('Two letters on my spoon. Two jars on the left shelf.')
  if (k === 'jars') return say('Only one lid was still sealed.')
  if (!rite.song)
    return dishes[k]
      ? birthday(dishes[k])
      : say(
          'Three utensils on the right. I had to play our birthday game backwards.',
        )
  if (dishes[k]) return say('All three had gone cold.')
  if (k === 'ledger') {
    if (extinguished !== 3)
      return popup(
        'ledger',
        'NIGHT KITCHEN    /    KEYHOLDER',
        'The return ritual',
        '<p>Every name has three witnesses. Each camera bears a witness’s mark. Snuff their candles from the last camera to the first.</p><p>When the ledger opens, take both slips. Tear them together.</p><p><i>The cooks kept the receipts. Nani kept the instructions for undoing them.</i></p>',
        [['Close', resume]],
        'paper',
      )
    examineBadge(popup, environment, () => names(), rite.tag)
    return
  }
  const next = snuff(extinguished, k)
  if (next === extinguished) return say('The wick was cold.')
  extinguished = next
  save(9)
  refresh()
  if (next === 0) {
    fx('alarm')
    say('They all lit up again. Last camera first.')
    return
  }
  fx('breath')
  footAtWorld(extinguished === 1 ? -1.59 : 1.59, -2.4, 'stone', 1.25)
  say(
    [
      '',
      'One pair of shoes in the dark.',
      'Another pair. Closer.',
      'The lock on the ledger snapped.',
    ][next],
  )
}
function continueGame() {
  let data = load()
  if (!data) return startGame()
  start()
  $('menu').hidden = true
  $('hud').hidden = false
  opened = true
  played = data.played || 0
  if (data.rite) Object.assign(rite, data.rite)
  seen = data.seen || 0
  visited = data.visited || false
  spawn('house', 1.64, 2.32, pi, -0.09)
  props.inspected = data.step === 5 && seen === 7 && data.beat !== 'inspect'
  props.cleared = data.step >= 5
  props.packed = data.step >= 3
  props.tracks = data.step >= 5
  const finaleStep = restoreFinale(data)
  if (finaleStep) {
    step = 9
    props.pastWindow = true
    for (const d of doors) d.angle = d.target = 1.53
    if (finaleStep === 'tea') return hospitalReturn()
    if (finaleStep === 'rescue') return startRescue(true)
    if (finaleStep === 'run') return startEscape()
    if (finaleStep === 'ledger') return enterLedger()
    return backFromCellar(finaleStep)
  }
  if (data.step === 5 && data.beat === 'inspect') beat = 'inspect'
  if (data.step === 3) {
    beat = 'clear'
    spawn('house', -0.46, 1.36, 0, -0.53)
  }
  if (data.step >= 3) {
    for (const d of doors) d.angle = d.target = 1.53
  }
  if (data.step === 3 && (highBeats[data.beat] || data.beat === 'listen')) {
    beat = data.beat
    props.cleared = true
    if (highBeats[beat]) {
      spawn('house', -10.06, -1.55, -pi / 2, -0.15)
      high = true
      if (beat === 'paperTrail') props.item = 'paper'
    } else {
      spawn('house', -0.53, 2.4, pi, -0.04)
      wetTimer = 0.01
      listenTime = 0
    }
    progress(3)
    resume()
    return
  }
  if (data.step === 6) {
    props.inspected = props.pastWindow = true
    beat = rites[data.beat] || wires[data.beat] ? data.beat : ''
    if (beat === 'trace') props.item = 'paper'
    if (beat === 'search' || beat === 'returnHome') {
      arrived = 12
      spawn('yard', 0, 1.58, pi, -0.12)
      torchOn = true
    }
    if (beat === 'witness') listenTime = 0
    progress(6)
    resume()
    return
  }
  if (data.step >= 5) props.pastWindow = true
  if (data.step === 7) return danger()
  if (data.step === 5) {
    if (seen !== 0 && (seen !== 7 || data.beat === 'inspect')) {
      spawn('house', -8.62, 2.05, pi, -0.19)
      high = true
      if (seen === 7) landing = watchState()
    } else spawn('house', 0.87, 2.04, 2.24, -0.22)
  }
  if (data.step === 9) {
    extinguished = rite.song
      ? Math.min(3, Math.max(0, data.extinguished || 0))
      : 0
    if (data.area === 'cellar') {
      spawn('cellar', 0, 2.65, 0, -0.13)
      progress(9)
      unread = false
      $('dot').hidden = true
      resume()
      return
    }
  }
  if (data.step === 9) spawn('house', -6.58, 1.89, -pi / 2, 0)
  progress(data.step)
  messages()
}
if (load()) {
  $('continue').hidden = false
  $('continue').onclick = continueGame
}

let ignoreUntil = 0
document.addEventListener('pointerlockchange', () => {
  ignoreUntil = performance.now() + 165
})
function lock() {
  ignoreUntil = performance.now() + 200
  try {
    $('world')
      .requestPointerLock()
      ?.catch(() => {})
  } catch {}
}
function unlock() {
  if (document.pointerLockElement) document.exitPointerLock()
}
function say(line, d = 5) {
  set('sub', line)
  subUntil = t + d
}
function progress(n) {
  $('keys').hidden = n === 8
  step = n
  refresh()
  if (texts.some(([s]) => s === n)) {
    unread = true
    fx('sms')
  }
  $('dot').hidden = !unread
  focus = ''
  set('focus', '')
}
function resume() {
  $('overlay').hidden = true
  keys.clear()
  mode = 'play'
  shown = ''
  lock()
}
function popup(type, tag, title, html, buttons, style = '') {
  letGo()
  keys.clear()
  shown = type
  mode = 'modal'
  unlock()
  const sheet = $('sheet')
  sheet.className = style
  sheet.innerHTML = '<small>' + tag + '</small><h2>' + title + '</h2>' + html
  for (const [label, click] of buttons) {
    const b = document.createElement('button')
    b.textContent = label
    b.onclick = click
    sheet.append(b)
  }
  $('overlay').hidden = false
  sheet.scrollTop = 0
}
function help() {
  const old = mode
  popup(
    'help',
    'HOW TO PLAY',
    'Controls',
    '<p>On Lower Road use E to talk, 1 or 2 to answer, M to check the drawing and Q to sip. Press H for a hint.</p><p>WASD to walk. Hold Shift to hurry. Use the mouse to look or drag if the cursor is free. P opens mouse sensitivity and reduced motion. F2 shows FPS. Arrow keys also turn and tilt. Hold Q for a closer look.</p><p>Aim the dot at an object and press E. Look down at low objects. Press M for Ma’s texts, J for ritual notes, H for a hint, F for the torch and P to pause.</p><p>Hold C to crouch and operate room doors quietly. Hold the right mouse button on a room door and drag down to open or up to close. Z and X lean around cover. Press G during the search to toss a coin where you aim. Hold R near the door or hatch to listen when prompted. CCTV is upstairs. Watch each feed until it clears. Switch with 1–3, then press E to exit. From the title screen, F3 previews the gate, F4 the window, F6 the hunt and F7 the cameras. In a hunt, R focuses on footsteps. Hold Space facing a closed door through three pushes to fend him off once. In the wardrobe, hold Space when the visitor gets close. Progress saves at key scenes if browser storage is available.</p>',
    [
      [
        'Back',
        () => {
          if (old === 'modal') pause()
          else {
            mode = old
            shown = ''
            $('overlay').hidden = true
          }
        },
      ],
    ],
  )
}
let played = 0
function duration() {
  return [Math.floor(played / 60), Math.floor(played % 60)]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}
function pause() {
  popup(
    'pause',
    $('time').textContent,
    'Paused   ·   ' + duration(),
    '<p>' + objective() + '</p>',
    [
      ['Resume', resume],
      ['Controls', help],
      [
        $('sound').textContent,
        () => {
          sound()
          pause()
        },
      ],
      [
        'Graphics · ' + graphics,
        () => {
          quality()
          pause()
        },
      ],
      [
        'Mouse · ' + Math.round(100 * sensitivity) + '%',
        () => {
          sensitivity =
            sensitivities[
              (sensitivities.indexOf(sensitivity) + 1) % sensitivities.length
            ]
          preferences()
          pause()
        },
      ],
      [
        'Camera motion · ' + (still ? 'Reduced' : 'Normal'),
        () => {
          still = !still
          preferences()
          pause()
        },
      ],
      [
        'FPS · ' + (stats ? 'On' : 'Off') + '   [ F2 ]',
        () => {
          stats = !stats
          preferences()
          pause()
        },
      ],
      ['Title screen', returnToTitle],
    ],
  )
}
function sound() {
  set('sound', toggle() ? 'Sound off' : 'Sound on')
}
$('sound').onclick = sound
$('quality').onclick = quality
showQuality()
$('help').onclick = help
function messages() {
  if (area === 'yard' && step === 0) {
    $('dot').hidden = true
    return popup(
      'sms',
      'INBOX / 10:12 PM',
      'Ma',
      '<p>Makaan chhe hai. Gate atakta hai, thoda utha lena.</p><p>14? Udhar toh deewar hai Kabu. Ritu ko phone laga.</p>',
      [['M   Close', resume]],
      'sms',
    )
  }
  unread = false
  $('dot').hidden = true
  popup(
    'sms',
    'INBOX    /    ' + times[step] + ' PM',
    'Ma',
    texts
      .filter(([s]) => s <= step)
      .map(([s, a]) => '<p><small>' + times[s] + '</small><br>' + a + '</p>')
      .join(''),
    [['M   Close', resume]],
    'sms',
  )
  $('sheet').scrollTop = $('sheet').scrollHeight
}
let ward
function dawn(ending, serve = 0) {
  ward ??= hospital()
  ward(renderer, cam.aspect, ending, serve)
}
function startGame(fromWalk = false) {
  start()
  $('menu').hidden = true
  $('hud').hidden = false
  opened = false
  arrived = 0
  seen = 0
  visited = false
  extinguished = 0
  try {
    localStorage.removeItem(backupKey)
  } catch {}
  spawn('yard', 0, 12.98, fromWalk ? 0 : 0.11, 0.064)
  resume()
  environment('latch')
  say(
    'Darwaaze pe 14 tha. Saamne Nani ka ghar. Number 6. Peechhe mud ke dekha toh sadak thi.',
    7,
  )
}
let street
function lanePause() {
  popup(
    'streetPause',
    'KAIRI BEND   /   10:11 PM',
    'Lower Road',
    '<p>WASD to walk. Look with the mouse or arrow keys. Press E to talk. 1 or 2 picks a reply. M opens the drawing. Q takes a sip. H gives a hint.</p>',
    [
      [
        'Resume',
        () => {
          resume()
          mode = 'lane'
        },
      ],
      [
        $('sound').textContent,
        () => {
          sound()
          lanePause()
        },
      ],
      [
        'Graphics · ' + graphics,
        () => {
          quality()
          lanePause()
        },
      ],
      [
        'Mouse · ' + Math.round(100 * sensitivity) + '%',
        () => {
          sensitivity =
            sensitivities[
              (sensitivities.indexOf(sensitivity) + 1) % sensitivities.length
            ]
          preferences()
          lanePause()
        },
      ],
      [
        'Camera motion · ' + (still ? 'Reduced' : 'Normal'),
        () => {
          still = !still
          preferences()
          lanePause()
        },
      ],
      ['Title screen', returnToTitle],
    ],
  )
}
function lane() {
  if (!street)
    street = startWalk({
      keys,
      lock,
      unlock,
      settings: () => still,
      pause: lanePause,
      begin() {
        start()
        mode = 'lane'
      },
      through(eye, dt) {
        // Draw the gate and the moving rain in the same depth buffer for the
        // short crossing. Keep the lens and the head height aligned at the cut.
        const other = outside.scene,
          bg = other.background,
          clear = renderer.autoClear
        const { x, y, z } = eye.position
        outside.update(dt, 0, false, 0, false, { portal: true })
        renderer.autoClear = false
        other.background = null
        try {
          eye.position.set(x - 2.48, 1.58, 12.98 + (z + 18.44))
          eye.updateMatrixWorld()
          renderer.render(other, eye)
        } finally {
          eye.position.set(x, y, z)
          eye.updateMatrixWorld()
          other.background = bg
          renderer.autoClear = clear
        }
      },
      exit() {
        street = null
        startGame(true)
      },
    })
  return street
}
$('begin').onclick = () => lane().start()
function practiceHunt() {
  start()
  practicing = true
  $('menu').hidden = true
  $('hud').hidden = false
  props.packed = props.tracks = props.cleared = true
  spawn('house', -6.1, 1.85, -pi / 2, -0.08)
  step = 0
  danger()
}
$('practice').onclick = () =>
  popup(
    'preview',
    'PRACTICE   /   NO AUTOSAVE',
    'The search',
    '<p>Someone is in the hall. Lose him until the phone rings or hide in the wardrobe.</p><p>Move towards the bedroom door. Press E to shut it. Hold Space close to the closed door through three pushes. You only get one chance.</p><p>Hold R to listen. G throws a coin. In the wardrobe, hold Space to keep quiet.</p><p>Your story checkpoint stays where it is.</p>',
    [
      ['Begin the hunt', practiceHunt],
      [
        'Back',
        () => {
          mode = 'title'
          shown = ''
          $('overlay').hidden = true
        },
      ],
    ],
  )

function readBook() {
  popup(
    'book',
    'NIGHT KITCHEN    /    1989',
    'The second sitting',
    '<p>After the flood, we kept a place for each missing person. The cooks taught the ones who came back how to hold a pen, how to say <i>Ma</i>.</p><p>One of the family must warm the food. The missing one must call. The family must serve a second plate of their own free will.</p><p><i>Kabir’s birthday game</i><br>Bowl · · &nbsp;&nbsp; Cup · &nbsp;&nbsp; Plate · · ·</p>',
    [
      [
        'Put it down',
        () => {
          if (step === 5) {
            progress(6)
            listenTime = 0
            cueTime = t + 0.52
            next('below')
          }
          resume()
        },
      ],
    ],
    'paper',
  )
}
function tin(attempt = '') {
  let digits = ''
  popup(
    'tin',
    'THREE DIGITS    /    BOWL   CUP   PLATE',
    'Nani’s cash tin',
    '<p id="digits" style="font:32px monospace;letter-spacing:.4em">_ _ _</p><p id="wrong">' +
      attempt +
      '</p>',
    [
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((i) => [i, () => press(i)]),
      ['Clear', () => tin()],
      ['Back', resume],
    ],
  )
  function press(i) {
    fx('click')
    digits += i
    set('digits', digits.padEnd(3, '_').split('').join(' '))
    if (digits.length === 3) {
      if (digits !== code) {
        tin('The latch won’t move. Count the taps in the book.')
        return
      }
      fx('knock')
      popup(
        'register',
        'COLLECTION RECEIPT    /    HOUSE 6',
        'Two slips, one name',
        '<p>July 1989 — Kabir, age one. Lost in the flood.</p><p>September 1989 — Replacement collected. Mother’s note in blue ink.</p><p><i>He won’t sleep unless I leave the kitchen light on. I think I’ll keep him.</i></p><p>19 July 1995 — Pehla bachcha mil gaya. Doosre ka number 14 tha.</p><p>22 July — Ma ne bola tha darwaaza rok ke dikha. Main jeet gaya. Neel ko rasoi waale le gaye.</p><p>Tonight — Return child 14.</p><p>There’s a brass key under the slips. Someone is turning a key in the front door.</p>',
        [['Take the key and hide', danger]],
        'paper',
      )
    }
  }
}
function danger() {
  const retry = mode === 'end' || step === 0 || mode === 'title'
  resetHunter()
  next('')
  scare = null
  props.doorOpen = true
  props.item = ''
  environment('hinge')
  save(7)
  breath = 0
  boy.visible = false
  boy.position.set(1.62, 0, 3.78)
  boy.rotation.set(0, pi, 0)
  $('breathing').hidden = true
  if (retry) {
    x = -6.22
    z = 1.28
    yaw = practicing ? -pi / 2 : 0.17
    pitch = practicing ? -0.087 : -0.25
    if (practicing) z = 1.85
  }
  vx = vz = 0
  low = 0
  stamina = 1
  tired = false
  if (retry)
    for (const d of doors) {
      d.angle = d.target = 1.53
      d.speed = 0
    }
  timer = 0
  beatAt = 0
  torchOn = false
  $('slats').hidden = true
  progress(7)
  resume()
  fx('knock')
  say(
    practicing
      ? 'Close the door and hold Space against it. Stay through three pushes.'
      : 'Two loose coins in the tin. I could throw one to draw him away.',
    4,
  )
}
function interact() {
  if (transition || scare || props.eating > 0) return
  if (restTime) {
    endRest()
    return
  }
  if (!focus || heat > 0) return
  let a = focus
  if (
    [
      'door',
      'porch',
      'gate',
      'fridge',
      'sink',
      'radio',
      'hatch',
      'stove',
      'closet',
      'tin',
      'phone',
    ].includes(a)
  )
    kick = 1
  if (['cutlery', 'bedside', 'jars', 'ledger'].includes(a)) kick = 1
  if (a === 'leaf') {
    const d = doorInReach()
    if (d) useLeaf(d)
    return
  }
  if (respond(a)) return
  if (area === 'yard') return outdoorAction(a)
  if (area === 'cellar') return cellarAction(a)
  if (a === 'monitor') {
    if (step < 5)
      return say('Nani installed cameras after the last break-in. No signal.')
    if (step === 7) return say('No time. I needed to hide.')
    return openFeed(0)
  }
  if (a === 'hatch') {
    if (step !== 9)
      return say('A brass lock. I didn’t know there was a room down there.')
    const first = !visited
    visited = true
    spawn('cellar', 0, 6.31, 0, -0.44)
    save(9)
    fx('gate')
    if (first)
      return popup(
        'cellar',
        'COLD STORE   /   BACK OF THE KEY TAG',
        'In Nani’s handwriting',
        '<p>First find the spoon that didn’t touch your dinner. Then play our birthday game backwards. Only then will the three witnesses let you put their lights out.</p><p>You can return upstairs at any time. The steps are behind you.</p>',
        [['Go down', resume]],
        'paper',
      )
    return
  }
  if (step === 9 && a === 'tin')
    return say('The empty tin smelled of cardamom.')
  if (step === 5 && seen !== 7 && a === 'book')
    return say(
      'The monitor on the upstairs landing was buzzing. I had to check it first.',
    )
  if (step === 9 && a === 'door')
    return say('The little key fitted the kitchen hatch. I had to find him.')
  if (a === 'book' && [5, 6, 9].includes(step)) {
    readBook()
    return
  }
  if (a !== actions[step]) {
    say(
      {
        bed: 'Nani folded her blanket every morning, even the day they took her to hospital.',
        radio:
          'The little tuning wheel had a notch cut at the cricket station.',
        sink: 'The tap always needed an extra turn.',
        parcel: 'Her glasses were wrapped in last Sunday’s paper.',
        fridge: 'There was nothing but a steel tiffin and a lemon.',
        stove: 'Nani had marked the low flame with nail polish.',
        door: 'I could hear the rain in the drainpipe.',
        plate: 'A chip on the rim. This used to be mine.',
        book: 'Nani wrote down every meal she ever made.',
        tin: 'A three-digit lock. Nani kept the combination somewhere.',
        closet: 'Her winter coats still smelled of coconut oil.',
        phone: step >= 5 ? 'The wire ended in a clean cut.' : 'No dial tone.',
        window:
          step >= 4
            ? 'A perfect circle on the glass. Someone held a plate against it.'
            : 'The last taxi was long gone.',
      }[a],
      3.8,
    )
    return
  }
  fx('click')
  switch (step) {
    case 0:
      if (z > 3.72 && props.doorOpen) {
        say('Step inside so the door can close.', 2)
        break
      }
      props.doorOpen = false
      crossed = false
      environment('latch')
      progress(1)
      next('pack')
      say('I had one box left to move. Then I could put my feet up.')
      break
    case 1:
      next('fridge')
      break
    case 2:
      props.item = ''
      heat = 4.8
      fx('heat')
      say('The smell of cumin. I’d forgotten how good it was.')
      break
    case 3:
      props.eating = 3.24
      props.served = true
      props.item = rite.spoon === 'bent' ? 'bent' : 'spoon'
      set('task', 'Dinner at Nani’s')
      say(
        'Nani phone pe poochhti thi, “Hai tu?” Main glass pe chammach baja deta tha.',
        3.2,
      )
      fx('plate')
      break
    case 4:
      fx('knock')
      popup(
        'call',
        'LANDLINE    /    10:38 PM',
        '“Meri plate kahaan hai?”',
        '<p>“Bas phone mat kaatna.”</p><p>“Hai tu?” Maine glass pe chammach baja di. Udhar se do thaap. Phir ek.</p><p>“Woh doosra santra ab bhi fridge mein hai? Mera daant ab theek hai.”</p><p>Three taps on the dining room window. Then the kitchen light went out.</p>',
        [
          [
            'Hang up',
            () => {
              progress(5)
              save(5)
              storm = 1
              fx('storm')
              messages()
            },
          ],
        ],
      )
      break
    case 6:
      tin()
      break
    case 7:
      if (
        Math.hypot(boy.position.x - x, boy.position.z - z) < 2.4 &&
        notice > 0.64
      ) {
        surprise('caught')
        return
      }
      progress(8)
      environment('hinge')
      timer = 0
      closeLook = 0
      replan = 0
      pursuit = []
      boy.visible = true
      props.doorOpen = false
      $('slats').hidden = false
      torchOn = false
      say('I heard him coming. Hold SPACE when he reaches the wardrobe.', 3.6)
      break
  }
}
function enterLedger() {
  Object.assign(rite, { jar: true, song: true, ledger: false })
  extinguished = 3
  step = 9
  seen = 7
  visited = true
  props.packed =
    props.tracks =
    props.cleared =
    props.inspected =
    props.pastWindow =
      true
  for (const d of doors) d.angle = d.target = 1.53
  spawn('cellar', 0, 1.39, 0, -0.46)
  next('')
  resume()
  say('I had put out the three candles. The ledger clicked open.', 5)
}
function finalePreview() {
  popup(
    'finale',
    'SPOILERS   /   NO AUTOSAVE',
    'The last sitting',
    '<p>Start at the open ledger. You signed the receipt as Kabir. The cook is still upstairs and Neel is trapped below the kitchen.</p><p>Your story checkpoint stays untouched.</p>',
    [
      [
        'Play the rescue',
        () => {
          start()
          practicing = true
          rite.signature = 'kabir'
          rite.tag = true
          $('menu').hidden = true
          $('hud').hidden = false
          enterLedger()
        },
      ],
      [
        'Back',
        () => {
          mode = 'title'
          shown = ''
          $('overlay').hidden = true
        },
      ],
    ],
  )
}
$('finale').onclick = finalePreview
if (['#finale', '#endings'].includes(location.hash)) finalePreview()
function startWatch() {
  popup(
    'preview',
    'PRACTICE   /   NO AUTOSAVE',
    'The last camera',
    '<p>The phone rang downstairs. Ma says she disconnected it in March.</p><p>Watch all three channels at the landing desk. When the picture clears, press E to step away. Use headphones.</p>',
    [
      [
        'Start upstairs',
        () => {
          start()
          previewWatch = practicing = true
          $('menu').hidden = true
          $('hud').hidden = false
          props.packed = props.tracks = props.cleared = true
          for (const d of doors) d.angle = d.target = 1.53
          spawn('house', -8.62, 2.05, pi, -0.19)
          high = true
          progress(5)
          resume()
        },
      ],
      [
        'Back',
        () => {
          mode = 'title'
          shown = ''
          $('overlay').hidden = true
        },
      ],
    ],
  )
}
function startPeek(inside) {
  popup(
    'preview',
    'PRACTICE   /   NO AUTOSAVE',
    inside ? 'Behind the glass' : 'By the gate',
    inside
      ? '<p>Watch the curtain. Hold C when the light moves across the room. Keep the torch off.</p>'
      : '<p>Listen to the gravel on the other side of the gate. Look directly at the mask, then watch the other post.</p>',
    [
      [
        'Start',
        () => {
          start()
          practicing = true
          $('menu').hidden = true
          $('hud').hidden = false
          props.inspected =
            props.pastWindow =
            props.tracks =
            props.cleared =
            props.packed =
              true
          for (const d of doors) d.angle = d.target = 1.53
          step = 6
          rite.found = [...entries]
          arrived = 12
          opened = true
          torchOn = false
          if (inside) {
            spawn('house', 0, -1.32, 0, 0.14)
            sweepAge = 4.25
            nextShoe = 4.75
            next('wardrobe')
          } else {
            spawn('yard', 0, 3.4, pi, -0.04)
            next('returnHome')
          }
          resume()
        },
      ],
      ['Title screen', returnToTitle],
    ],
  )
}
if (['#gate', '#window'].includes(location.hash))
  startPeek(location.hash === '#window')
if (location.hash === '#watch') startWatch()
if (location.hash === '#hunt') $('practice').click()
function finish(which) {
  const lost = which === 'caught',
    rescuing = beat === 'rescue'
  loss = lost && beat === 'run'
  score('')
  shown = ''
  mode = 'end'
  for (const id of [
    'practice',
    'finale',
    'slats',
    'breathing',
    'continue',
    'hud',
    'overlay',
    'listening',
  ])
    $(id).hidden = true
  $('titleReturn').hidden = !practicing
  if (!lost && !practicing)
    try {
      localStorage.removeItem(backupKey)
    } catch {}
  unlock()
  $('menu').hidden = false
  $('menu').className = lost ? 'end' : 'end ward'
  if (!lost) dawn('neel', 1)
  const [title, a, b] = lost
    ? [
        'He found me.',
        rescuing
          ? 'The grate fell shut.'
          : loss
            ? 'He caught up with me.'
            : '“Ma said I could have my room back.”',
        rescuing
          ? 'Use the red phone, crouch beside the front door and listen with R. Let him pass before lifting the hatch.'
          : loss
            ? 'Leave the kitchen. Shift to run. E at the front door, hold E at the gate, then E at the taxi.'
            : step === 8
              ? 'Hold Space until the visitor steps away.'
              : 'Break sight before hiding. Hold C to sneak or G to throw a coin.',
      ]
    : ending.neel
  fx(lost ? 'alarm' : 'plate')
  set(
    'eyebrow',
    lost
      ? rescuing
        ? '11:10 PM    /    THE GRATE'
        : loss
          ? '11:12 PM    /    THE LAST RIDE'
          : '10:54 PM    /    BEDROOM'
      : 'KUNDI   /   ' + (practicing ? 'FINALE PRACTICE' : duration()),
  )
  set('desc', a + '\n\n' + b)
  $('desc').style.whiteSpace = 'pre-line'
  document.querySelector('h1').textContent = title
  $('menu').scrollTop = 0
  set(
    'begin',
    lost
      ? rescuing
        ? 'Retry the rescue'
        : loss
          ? 'Retry the escape'
          : 'Retry from the bedroom'
      : 'Title screen',
  )
  if (!lost) $('titleReturn').hidden = true
  $('begin').onclick = lost
    ? () => {
        $('menu').hidden = true
        $('hud').hidden = false
        if (rescuing) startRescue(true)
        else if (loss) startEscape()
        else danger()
      }
    : returnToTitle
}

function letGo() {
  if (hand && !hand.forced) {
    hand.target = hand.angle
    hand.speed = 0
  }
  hand = null
}
$('world').addEventListener('contextmenu', (e) => e.preventDefault())
document.addEventListener('mousedown', (e) => {
  if (
    memory ||
    e.button !== 2 ||
    mode !== 'play' ||
    scare ||
    transition ||
    step === 8 ||
    focus !== 'leaf'
  )
    return
  const door = doorInReach()
  if (!door || door.forced || bracing()) return
  hand = door
  hand.speed = 0
  hand.target = hand.angle
  hand.quiet = true
  kick = 0.7
  environment('latch', volumePan(door.x - x, door.z - z, yaw).pan)
})
document.addEventListener('mouseup', (e) => {
  if (e.button === 2) letGo()
})
function turn(a, b) {
  sway = T.MathUtils.clamp(sway + a, -0.29, 0.29)
  yaw -= a
  pitch = T.MathUtils.clamp(pitch - b, -1.29, 1.27)
}
document.addEventListener('mousemove', (e) => {
  if (memory) return
  if (mode === 'lane') {
    if (
      performance.now() >= ignoreUntil &&
      (document.pointerLockElement || e.buttons === 1) &&
      Math.abs(e.movementX) < 300 &&
      Math.abs(e.movementY) < 230
    )
      street.turn(
        e.movementX * 0.0023 * sensitivity,
        e.movementY * 0.0023 * sensitivity,
      )
    return
  }
  if (hand) {
    if (
      hand.forced ||
      mode !== 'play' ||
      !(e.buttons & 2) ||
      gap(hand, x, z) > 2.08
    ) {
      letGo()
      return
    }
    if (Math.abs(e.movementY) > 200) return
    const goal = dragAngle(hand.target, e.movementY)
    if (!keys.has('c') && Math.abs(goal - hand.angle) > 0.58 && hand.quiet) {
      hand.quiet = false
      environment('hinge', volumePan(hand.x - x, hand.z - z, yaw).pan)
      soundAt(x, z, 6)
    }
    hand.target = goal
    return
  }
  if (
    performance.now() >= ignoreUntil &&
    Math.abs(e.movementX) < 300 &&
    Math.abs(e.movementY) < 230 &&
    mode === 'play' &&
    step !== 8 &&
    (document.pointerLockElement || e.buttons === 1)
  )
    turn(
      (e.movementX * 0.0023 * sensitivity * cam.fov) / 68,
      (e.movementY * 0.0023 * sensitivity * cam.fov) / 68,
    )
})
$('world').onclick = () => {
  if (
    (mode === 'play' || (mode === 'lane' && $('laneChoice').hidden)) &&
    !document.pointerLockElement
  )
    lock()
}
document.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase()
  if (e.code === 'Space' && mode === 'play') e.preventDefault()
  if (e.repeat) return
  if (k === 'f2') {
    e.preventDefault()
    stats = !stats
    frames = elapsedMs = 0
    preferences()
    return
  }
  if (mode === 'lane') {
    e.preventDefault()
    return street.key(k)
  }
  if (
    mode === 'modal' &&
    shown === 'streetPause' &&
    ['p', 'escape'].includes(k)
  )
    return $('sheet').querySelector('button').click()
  if (mode === 'title' && (k === 'f3' || k === 'f4')) {
    e.preventDefault()
    return startPeek(k === 'f4')
  }
  if (mode === 'title' && k === 'f6') {
    e.preventDefault()
    return $('practice').click()
  }
  if (mode === 'title' && k === 'f7') {
    e.preventDefault()
    return startWatch()
  }
  if (mode === 'title' && k === 'f8') {
    e.preventDefault()
    return finalePreview()
  }
  if (
    mode === 'modal' &&
    ['preview', 'finale'].includes(shown) &&
    k === 'escape'
  )
    return $('sheet').lastElementChild.click()
  if (mode === 'modal' && shown === 'serving') return
  if (mode === 'camera') {
    if (k === 'escape' || k === 'e') closeFeed()
    else if (k === 'arrowright' || k === 'd') openFeed(feed + 1)
    else if (k === 'arrowleft' || k === 'a') openFeed(feed - 1)
    else if (/^[1-3]$/.test(k)) openFeed(Number(k) - 1)
    return
  }
  if (mode === 'modal') {
    if ((k === 'escape' || k === 'j') && shown === 'journal')
      return $('sheet').querySelector('button').click()
    if (
      ((k === 'm' || k === 'escape') && shown === 'sms') ||
      ((k === 'p' || k === 'escape') && shown === 'pause')
    )
      resume()
    else if (shown === 'tin' && /^\d$/.test(k))
      [...$('sheet').querySelectorAll('button')]
        .find((b) => b.textContent === k)
        ?.click()
    else if (
      (k === 'e' || k === 'enter') &&
      ![
        'tin',
        'tune',
        'offering',
        'seal',
        'patch',
        'jars',
        'lining',
        'names',
        'evidence',
        'spoons',
      ].includes(shown) &&
      document.activeElement.tagName !== 'BUTTON'
    )
      $('sheet').querySelector('button')?.click()
    return
  }
  if (mode !== 'play') return
  if (memory) {
    if (k === 'e') memory.letIn()
    if (k === 'escape' || k === 'p') pause()
    return
  }
  keys.add(k)
  if (k === 'j' && (rites[beat] || wires[beat]) && !transition && !scare)
    return journal()
  if (k === 'g') throwCoin()
  if (k === 'p' || k === 'escape') pause()
  else if (step !== 8) {
    if (k === 'e') {
      aim()
      interact()
    }
    if (
      k === 'm' &&
      step !== 7 &&
      beat !== 'rescue' &&
      beat !== 'run' &&
      !scare &&
      !transition &&
      !restTime
    )
      messages()
    if (k === 'h' && !restTime && !scare) hint()
    if (k === 'f') {
      torchOn = !torchOn
      fx('click')
    }
  }
})
document.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase())
  if (mode === 'play' && memory && e.key === ' ') memory.letIn()
})
window.onblur = () => {
  keys.clear()
  if (mode === 'camera') {
    closeFeed()
    unlock()
  }
  if (mode === 'lane' && $('laneChoice').hidden) lanePause()
  if (mode === 'play') pause()
}
function aim() {
  cam.getWorldDirection(cameraDir)
  let best = -1
  focus = ''
  const available = allTargets(),
    wanted = action()
  for (const name in available) {
    const [a, b, c] = available[name]
    if (
      high &&
      ((name !== 'monitor' && !highBeats[beat]) ||
        x < -3.8 !== a < -3.8 ||
        (x > -3.8 && z < 0 !== c < 0))
    )
      continue
    if (name === 'monitor' && beat !== 'exchange' && step !== 5 && step !== 9)
      continue
    if (name === 'second' && beat !== 'place') continue
    if (name === 'cutlery' && wanted !== 'cutlery') continue
    if (name === 'parcel' && (props.packed || props.item === 'box')) continue
    if (name === 'plate' && props.cleared && wanted !== 'plate') continue
    if ((name === 'barrel' || name === 'shrine') && beat !== 'search') continue
    if (step === 7 && name !== 'closet') continue
    if (beat === 'search') {
      if (!entries.includes(name) || rite.found.includes(name)) continue
    } else if (
      beat &&
      name !== wanted &&
      !(beat === 'rescue' && name === 'phone')
    )
      continue
    if (area === 'house' && activeDoors().some((d) => cuts(d, x, z, a, c)))
      continue
    if (area === 'house' && (a > 3.8 !== x > 3.8 || a < -3.8 !== x < -3.8))
      continue
    let vector = lookVector.set(a, b, c).sub(cam.position),
      d = vector.length(),
      score = cameraDir.dot(vector.normalize())
    if (
      d > (beat === 'run' ? 2.6 : name === 'closet' ? 2.38 : 2.12) ||
      score <
        (beat === 'run'
          ? name === 'taxi' && d < 2
            ? -1
            : -0.15
          : name === 'closet'
            ? 0.77
            : name === wanted
              ? 0.865
              : 0.906)
    )
      continue
    score += (name === wanted && !dishes[name] ? 0.05 : 0) - d * 0.022
    if (score > best) {
      focus = name
      best = score
    }
  }
  const handle = doorInReach()
  if (handle && (!focus || best < 0.88)) focus = 'leaf'
  let label =
    focus === 'door' && step === 9 && !beat && !rite.ledger
      ? 'Check the door'
      : area === 'house' && focus === actions[step]
        ? labels[step]
        : focus === 'second'
          ? 'Serve him'
          : focus === 'hatch' && step === 9
            ? 'Unlock the cold store'
            : focus === 'gate' && opened
              ? 'Iron gate'
              : allTargets()[focus]?.[3]
  if (beat === 'rescue' && focus === 'phone') label = 'Ring bedroom extension'
  if (focus === 'leaf')
    label =
      (handle.target > 0.77 ? 'Close' : 'Open') +
      (keys.has('c') ? ' quietly' : '') +
      (handle.label
        ? ' · ' + handle.label
        : handle.side < 0
          ? ' · Bedroom'
          : ' · Kitchen')
  if (focus === 'leaf' && canBrace(handle)) {
    if (brace.locked === handle) return set('focus', 'Hold steady…')
    if (keys.has(' ')) return set('focus', 'Holding the door')
    label += '   ·   Hold Space to brace'
  } else if (focus === 'leaf') label += '   ·   RMB drag'
  if (hand)
    return set(
      'focus',
      '↑  Close     ' + Math.round((hand.angle * 180) / pi) + '°     Open  ↓',
    )
  if (focus === action() && beats[beat]) label = beats[beat][2]
  if (focus === 'window' && beat === 'check' && !props.bang)
    return set('focus', 'Watch the curtain…')
  if ((focus === 'porch' || focus === 'door') && props.doorOpen)
    label = area === 'house' && step === 0 ? 'Close and bolt' : 'Close door'
  if (beat === 'search' && focus === 'letter') label = 'Search the postbox'
  if (beat === 'run' && area === 'house')
    label = props.doorOpen ? 'Run through' : 'Push the door open'
  if (
    (beat === 'rescue' && focus === 'hatch') ||
    (beat === 'washName' && focus === 'sink')
  )
    return set('focus', '[ Hold E ]  ' + label)
  set(
    'focus',
    restTime || props.eating || transition || scare
      ? ''
      : heat > 0
        ? 'Heating…'
        : focus
          ? (beat === 'listen' || beat === 'below' || beat === 'witness') &&
            focus === action()
            ? '[ R ]  Hold to listen'
            : beat === 'run' && focus === 'gate'
              ? '[ Hold E ]  Turn the key'
              : beat === 'reply' && focus === 'hatch'
                ? '[ E ]  Tap   ' + taps + ' / 3'
                : '[ E ]  ' + label
          : '',
  )
}
function hint() {
  if (beat === 'check' && focus === 'window' && !props.bang)
    return say('Watch the right curtain. Something is moving.', 3)
  if (beat === 'rescue' && x < 3.8 && !bellAt && bellUntil < t && !noise)
    return say(
      'Use the red phone on the right of the table. Crouch at the front door. Let him walk past.',
      6,
    )
  const target = action()
  if (
    area === 'cellar' &&
    rite.jar &&
    !rite.song &&
    x > 1 &&
    Math.abs(z - 0.75) < 1.9
  )
    return say(
      'Aim at the metal dishes. Press E each time. Plate × 3, cup × 1, bowl × 2.',
      5,
    )
  if (area === 'cellar' && rite.song && extinguished < 3)
    return say(
      'Last camera first.  ' +
        sequence.map((m) => m.toUpperCase()).join('  →  '),
      4,
    )
  if (!target) return
  if (
    area === 'yard' &&
    beat !== 'run' &&
    opened &&
    z >= 9.4 &&
    Math.abs(x) > 0.87
  )
    return say('Line up with the open gate before going in.', 3)
  let [a, b, c, label] = allTargets()[target] ||
    targets[target] ||
    upstairsTargets[target] || [0, 0, 0, 'Stairs']
  if (high) {
    const goingDown = !upperGoal()
    if (x > -3.8 && (goingDown || a < -3.8 || z < 0 !== c < 0)) {
      a = -3.8
      b = rise + 1.3
      c = z < 0 ? -1.55 : 1.85
      label = 'Return to the landing'
    } else if (x < -3.8) {
      if (goingDown) {
        ;[a, b, c, label] =
          x < -9.32
            ? [-9.27, rise + 1, -1.55, 'Down the stairs']
            : [-10, rise + 1, 0.34, 'Stair landing']
      } else if (x < -5.52 && z < -0.42 && a > -9.28) {
        ;[a, b, c, label] = [-10, rise + 1, 0.43, 'Walk around the railing']
      } else if (c < 0 && x < -5.51) {
        ;[a, b, c, label] = [-4.88, rise + 1, 0.25, 'Follow the rail']
      } else if (a > -3.8) {
        a = -3.8
        c = c < 0 ? -1.55 : 1.85
        b = rise + 1.2
        label = c < 0 ? 'Washroom' : 'Bedroom'
      }
    }
  } else if (area === 'house' && flight(x, z)) {
    ;[a, b, c, label] = upperGoal()
      ? [-9.87, rise + 1.36, -1.55, 'Upstairs']
      : [-3, 1.33, -1.55, 'Dining room']
  } else if (area === 'house' && upperGoal() && Math.abs(x) < 3.8) {
    ;[a, b, c, label] = [-4.15, 1.12, -1.55, 'Stairs beside the window']
  } else if (area === 'house') {
    if ((x > 3.8 && a <= 3.8) || (x >= -3.8 && x <= 3.8 && a > 3.8)) {
      a = 3.8
      b = 1.4
      c = -1.55
      label = x > 3.8 ? 'Dining room' : 'Kitchen'
    } else if (a < -3.8 !== x < -3.8) {
      a = -3.8
      b = 1.4
      c = 1.85
      label = x < -3.8 ? 'Dining room' : 'Bedroom'
    }
  }
  if (focus === 'leaf' && doorInReach()?.target === 0)
    return say('Press E to open the door. Hold C to move it quietly.', 3)
  const angle = Math.atan2(x - a, z - c) - yaw
  const dir = Math.atan2(Math.sin(angle), Math.cos(angle))
  const dist = Math.hypot(x - a, z - c)
  const tilt = Math.atan2(b - 1.58 - floorHeight(), dist) - pitch
  const msg =
    Math.abs(dir) > 0.26
      ? dir > 0
        ? 'Turn left'
        : 'Turn right'
      : dist > 1.85
        ? 'Walk ahead'
        : Math.abs(tilt) > 0.23
          ? tilt > 0
            ? 'Look up'
            : 'Look down'
          : focus === target
            ? 'Press E'
            : 'Walk through'
  say(
    (beats[beat]?.[2] && a === allTargets()[target]?.[0]
      ? beats[beat][2]
      : label) +
      '  ·  ' +
      ((beat === 'listen' || beat === 'below' || beat === 'witness') &&
      msg === 'Press E'
        ? 'Hold R'
        : msg),
    2.4,
  )
}
function move(dt) {
  const held = (k) => Number(keys.has(k))
  turn(
    (held('arrowright') - held('arrowleft')) * dt * 1.9,
    (held('arrowdown') - held('arrowup')) * dt * 1.34,
  )
  const leanOnDoor = bracing()
  const a = leanOnDoor ? 0 : held('w') - held('s'),
    b = leanOnDoor ? 0 : held('d') - held('a'),
    input = Math.max(1, Math.hypot(a, b))
  const crouching = keys.has('c') && beat !== 'run'
  low = T.MathUtils.damp(low, crouching ? 1 : 0, 10, dt)
  if (stamina < 0.04 && !tired) {
    tired = true
    fx('breath')
  }
  if (stamina > 0.36) tired = false
  const fast = keys.has('shift') && !crouching && (beat === 'run' || !tired)
  const speed = fast ? (beat === 'run' ? 4.4 : 3.58) : crouching ? 1.04 : 2.06
  const rate = !a && !b ? 22 : fast ? 13 : 16
  const [nextX, dx] = glide(
    vx,
    ((b * Math.cos(yaw) - a * Math.sin(yaw)) * speed) / input,
    rate,
    dt,
  )
  const [nextZ, dz] = glide(
    vz,
    (-(a * Math.cos(yaw) + b * Math.sin(yaw)) * speed) / input,
    rate,
    dt,
  )
  vx = nextX
  vz = nextZ
  const fromX = x,
    fromZ = z
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.06))
  for (let i = 0; i < n; i++) {
    if (dx && canWalk(x + dx / n, z)) x += dx / n
    else if (dx) vx = 0
    if (dz && canWalk(x, z + dz / n)) z += dz / n
    else if (dz) vz = 0
    if (area === 'house') {
      const upper = levelAt(high, x, z)
      if (high !== upper) {
        high = upper
        refresh()
      }
    }
  }
  const distance = Math.hypot(x - fromX, z - fromZ),
    pace = distance / Math.max(dt, 0.001)
  stamina = T.MathUtils.clamp(
    stamina + dt * (fast && pace > 2.3 ? -0.14 : 0.19),
    0,
    1,
  )
  gait = T.MathUtils.damp(gait, Math.min(1.48, pace / 2), 9, dt)
  strafe = T.MathUtils.damp(strafe, b, 8, dt)
  const stride =
    area === 'house' && !high && flight(x, z)
      ? 0.566
      : fast
        ? 0.815
        : crouching
          ? 0.49
          : 0.661
  travel += distance
  walk += (distance * Math.PI) / stride
  if (travel >= stride && distance > 0.001) {
    travel %= stride
    lastStep = 1 - lastStep
    const surface =
      area === 'yard'
        ? z < 2
          ? 'wood'
          : 'gravel'
        : area === 'cellar'
          ? z > 3
            ? 'wood'
            : 'stone'
          : high
            ? x > -3.8 && z < 0
              ? 'tile'
              : 'wood'
            : x > 3.8
              ? 'tile'
              : (Math.abs(x) < 1.78 && z < 1.64 && z > -2.72) ||
                  (x < -4.65 && z > 0.68 && z < 2.94)
                ? 'rug'
                : 'wood'
    foot(surface, lastStep ? 0.17 : -0.17, fast ? 1.2 : crouching ? 0.33 : 0.84)
    soundAt(x, z, footRange(surface, fast, crouching))
  }
  walkThrough()
  const roll = still ? 0 : Math.sin(walk) * gait
  lean = T.MathUtils.damp(
    lean,
    beat === 'run' || fast ? 0 : held('x') - held('z'),
    12,
    dt,
  )
  const peek = Math.abs(lean) < 0.001 ? 0 : leanOffset(x, z, yaw, lean, canWalk)
  cam.position.set(
    x + (0.018 * roll + peek) * Math.cos(yaw),
    1.58 -
      0.65 * low +
      floorHeight() -
      (still ? 0 : 0.011 * gait * Math.cos(2 * walk) - 0.004 * Math.sin(t * 2)),
    z - (0.018 * roll + peek) * Math.sin(yaw),
  )
  cam.rotation.set(
    pitch - 0.003 * roll,
    yaw,
    still ? 0 : 0.005 * roll - 0.011 * strafe - peek * 0.28,
    'YXZ',
  )
  aim()
  torch.position.copy(cam.position)
  torch.target.position.copy(cam.position).add(cameraDir)
}
let pursuit = [],
  replan = 0,
  alertUntil = 0,
  lastKnown = null,
  velocity = 0,
  searchIndex = 0,
  closeLook = 0
let brace = braceState(),
  retreatUntil = 0,
  retreatTarget = null
function underThreat() {
  return !scare && !disengage && (step === 7 || beat === 'rescue')
}
function canBrace(d) {
  return (
    d &&
    !hand &&
    underThreat() &&
    !brace.spent &&
    d.target === 0 &&
    d.angle < 0.035 &&
    gap(d, x, z) < 1.35
  )
}
function bracing() {
  return keys.has(' ') && focus === 'leaf' && canBrace(doorInReach())
}
function listeningForSteps() {
  return keys.has('r') && underThreat() && mode === 'play'
}
function stepCaption() {
  const p = boy.position
  const room = p.x > 3.8 ? 'KITCHEN' : p.x < -3.8 ? 'BEDROOM' : 'DINING ROOM'
  const d = Math.hypot(p.x - x, p.z - z)
  const closeness = d < 2.4 ? 'CLOSE' : d > 6.2 ? 'DISTANT' : 'NEARBY'
  return (
    closeness + '   /   ' + room + '   ·   ' + direction(p.x - x, p.z - z, yaw)
  )
}
function resetHunter() {
  brace = braceState()
  retreatUntil = 0
  pursuit = []
  replan = 0
  noise = null
  holdStill = notice = scan = 0
  disengage = false
  for (const c of pennies) {
    c.age = -1
    c.mesh.visible = false
  }
  for (const d of doors) {
    d.forced = 0
    d.quiet = false
  }
  alertUntil = 0
  lastKnown = null
  velocity = 0
  searchIndex = 0
  closeLook = 0
}
function pushBack(d, p, dt) {
  if (!underThreat() || brace.spent) return false
  const facing = bracing() && doorInReach() === d
  const opposite = (x - d.x) * (p.x - d.x) < 0
  const result = resist(brace, d, facing && opposite, dt)
  if (!result) return false
  const pan = volumePan(d.x - x, d.z + 0.76 - z, yaw).pan
  if (result === 'slip') {
    d.forced = t
    environment('hinge', pan)
    say('I lost my grip.', 1.4)
    return false
  }
  if (result === 'repel') {
    d.forced = 0
    d.speed = d.target = d.angle = 0
    lastKnown = noise = null
    notice = 0
    retreatUntil = t + 4.9
    retreatTarget =
      p.x < -3.8
        ? [-6.12, 1.85]
        : p.x > 3.8
          ? [6.46, -1.35]
          : d.side < 0
            ? [2.24, 1.37]
            : [-3.13, 1.84]
    replan = 0
    pursuit = []
    searchIndex = d.side < 0 ? 5 : 1
    environment('rustle', pan)
    say('He let go. I had a few seconds.', 2.4)
    return true
  }
  if (result === 'bump') environment('push', pan)
  d.forced = t + 0.12
  velocity = 0
  animateVisitor(boy, dt, t, 0, 0, 0.65 * brace.shock)
  return true
}
const nav = (a, b) => allowed(a, b, blocks)
const routeAcrossHouse = houseRouter(nav)
let goalX = NaN,
  goalZ = NaN
function track(v, dt, speed, a, b) {
  const p = v.position
  const shifted = (goalX - a) ** 2 + (goalZ - b) ** 2 > 0.026
  if (replan === 0 || (t >= replan && (shifted || !pursuit.length))) {
    pursuit = routeAcrossHouse(p.x, p.z, a, b)
    goalX = a
    goalZ = b
    replan = t + 0.22
  }
  let alignment = 1,
    headTurn = 0
  if (pursuit.length) {
    const [u, w] = pursuit[0]
    const goal = Math.atan2(u - p.x, w - p.z)
    const delta = Math.atan2(
      Math.sin(goal - v.rotation.y),
      Math.cos(goal - v.rotation.y),
    )
    headTurn = T.MathUtils.clamp(delta, -0.63, 0.63)
    alignment = Math.max(0.03, Math.cos(delta))
    v.rotation.y = shortTurn(v.rotation.y, goal, 6.5, dt)
    for (const d of doors) {
      const near = gap(d, p.x, p.z)
      const crosses = cuts(d, p.x, p.z, u, w)
      if (
        (near < 1.1 || d.forced > 0) &&
        d.angle < 1.47 &&
        (crosses || near < 0.43 || d.forced > 0)
      ) {
        if (!d.forced) {
          d.forced = t + 0.64
          environment('latch', volumePan(d.x - x, d.z - z, yaw).pan)
        }
        if (pushBack(d, p, dt)) return
        if (t >= d.forced && d.target !== 1.53) {
          d.quiet = false
          d.target = 1.53
          environment('hinge')
        }
        // Give a door opening toward the visitor room to swing.
        const away = -d.side
        if ((p.x - d.x) * away > 0 && Math.abs(p.x - d.x) < 1.85) {
          const dest = p.x + away * dt * 1.45
          if (nav(dest, p.z)) p.x = dest
        }
        velocity = 0
        animateVisitor(v, dt, t, 0, headTurn, 0.25)
        return
      }
      if (d.angle >= 1.47) d.forced = 0
    }
  }
  velocity = T.MathUtils.damp(velocity, speed * alignment, 5, dt)
  const { travelled } = followRoute(
    p,
    pursuit,
    velocity * dt * Math.max(0.12, alignment),
  )
  const d = Math.hypot(x - p.x, z - p.z)
  if (
    animateVisitor(
      v,
      dt,
      t,
      travelled / Math.max(0.001, dt),
      headTurn + 0.045 * Math.sin(t * 2),
      step === 8 || disengage ? 0 : Math.max(0, 1.45 - d),
    )
  )
    footAtWorld(p.x, p.z, p.x > 3.8 ? 'tile' : 'wood')
  if (
    step !== 8 &&
    !disengage &&
    d < 0.78 &&
    clearPath(p.x, p.z, x, z, canWalk)
  )
    surprise('caught')
}
const doors = createDoors()
props.doors = doors
props.upDoors = upperDoors
let tired = false
let low = 0,
  strafe = 0,
  gait = 0,
  vx = 0,
  vz = 0,
  kick = 0,
  sway = 0,
  stamina = 1
let noise = null,
  notice = 0,
  holdStill = 0,
  disengage = false,
  scan = 0
const pennies = Array.from({ length: 2 }, () => {
  const mesh = new T.Mesh(
    new T.CylinderGeometry(0.026, 0.026, 0.005, 14),
    new T.MeshPhongMaterial({ color: 0xfcd081, shininess: 42 }),
  )
  mesh.visible = false
  scene.add(mesh)
  return { mesh, age: -1 }
})
const coinsLeft = () => pennies.filter((c) => c.age < 0).length
function soundAt(a, b, range, duration = 3) {
  if ((step !== 7 && beat !== 'rescue') || disengage) return
  // The extension masks ordinary footfalls. Nearby impacts, running,
  // door slams and a tossed coin can still redirect the cook.
  if (
    beat === 'rescue' &&
    t < bellUntil &&
    range < 5.1 &&
    Math.hypot(boy.position.x - a, boy.position.z - b) > 1.65
  )
    return
  const p = boy.position
  if (
    Math.hypot(p.x - a, p.z - b) >
    range * transmission(doors, p.x, p.z, a, b)
  )
    return
  noise = { x: a, z: b, until: t + duration }
}
function throwCoin() {
  const coin = pennies.find((c) => c.age < 0)
  if (bracing()) return
  if (!coin || (step !== 7 && beat !== 'rescue') || scare || disengage) return
  const d = T.MathUtils.clamp(5.75 + pitch * 3, 1.2, 6.5)
  let a = x,
    b = z
  for (let r = 0.06; r < d; r += 0.06) {
    const u = x - Math.sin(yaw) * r,
      v = z - Math.cos(yaw) * r
    if (!canWalk(u, v)) break
    a = u
    b = v
  }
  coin.age = 0
  coin.from = cam.position.clone()
  coin.from.y -= 0.23
  coin.to = new T.Vector3(a, 0.018, b)
  coin.mesh.visible = true
  coin.duration = 0.38 + Math.hypot(x - a, z - b) * 0.061
  kick = 1
  refresh()
}
function updateCoins(dt) {
  for (const c of pennies) {
    if (c.age < 0 || c.age > c.duration + 0.46) continue
    const old = c.age
    c.age += dt
    const u = Math.min(1, c.age / c.duration),
      after = c.age - c.duration
    c.mesh.position.lerpVectors(c.from, c.to, u)
    c.mesh.position.y +=
      3.2 * u * (1 - u) +
      Math.max(0, 0.17 - after * 0.42) *
        Math.abs(Math.sin(Math.max(0, after) * 18))
    c.mesh.rotation.x =
      after < 0 ? u * 19 : Math.max(0, 1 - after * 2.35) * Math.sin(after * 46)
    if (old < c.duration && after >= 0) {
      const { x: a, z: b } = c.to
      environment('coin', volumePan(a - x, b - z, yaw).pan)
      soundAt(a, b, 16, 5.3)
    }
  }
}
function visiblePath(a, b, u, v, duck) {
  if (doors.some((d) => cuts(d, a, b, u, v))) return false
  // Standing visitors can see over a table. Crouching gives the table cover.
  return clearPath(a, b, u, v, (i, j) => allowed(i, j, duck ? blocks : []))
}
function useLeaf(d) {
  if (bracing()) return
  letGo()
  if (d.forced > 0) {
    say('Someone was holding it on the other side.', 1.4)
    return
  }
  d.quiet = keys.has('c')
  d.target = d.target > 0.77 ? 0 : 1.53
  environment(
    d.quiet ? 'rustle' : 'hinge',
    volumePan(d.x - x, d.z + 0.766 - z, yaw).pan,
  )
  if (!d.quiet) soundAt(x, z, 6)
  kick = 0.6
}
function hinges(dt) {
  const bodies = [[x, z]]
  if (boy.visible) bodies.push([boy.position.x, boy.position.z])
  for (const d of activeDoors()) {
    const prev = d.angle
    if (
      swing(d, dt, bodies) &&
      !d.quiet &&
      (d.angle === 0 || d.angle === 1.53)
    ) {
      const [a, b] = leaf(d)
      environment('latch', volumePan(a - x, b - z, yaw).pan)
    }
    if (
      !d.forced &&
      prev === d.angle &&
      d.target !== d.angle &&
      gap(d, x, z) < 0.31 &&
      dt > 0 &&
      step !== 8
    )
      say('A step back would give the door room to swing.', 0.8)
  }
}
function doorInReach() {
  if (area !== 'house' || beat === 'run' || step === 8) return null
  let best = 0.69,
    selected = null
  for (const d of activeDoors()) {
    for (const u of [0.26, 0.77, 1.36]) {
      const [a, b] = leaf(d, u)
      const vec = lookVector
        .set(a, 1.22 + (high ? rise : 0), b)
        .sub(cam.position)
      const len = vec.length(),
        score = vec.normalize().dot(cameraDir)
      if (len < 1.92 && score > best) {
        best = score
        selected = d
      }
    }
  }
  return selected
}
function hunt(dt) {
  const p = boy.position,
    dx = x - p.x,
    dz = z - p.z,
    d = Math.hypot(dx, dz)
  const facing =
    (Math.sin(boy.rotation.y) * dx + Math.cos(boy.rotation.y) * dz) /
    Math.max(0.01, d)
  const sees = inView(
    d,
    facing,
    !visiblePath(p.x, p.z, x, z, low > 0.6),
    low > 0.6,
    torchOn,
  )
  boy.visible = true
  props.doorOpen = timer < 2.3 || disengage
  if (disengage) {
    track(boy, dt, 1.67, 1.62, 3.8)
    if (Math.hypot(p.x - 1.62, p.z - 3.8) < 0.25 || timer > 39) {
      props.doorOpen = false
      environment('latch')
      endSearch(false)
    }
    return
  }
  notice = T.MathUtils.clamp(
    notice +
      dt * (sees ? (torchOn || d < 2 ? 4.8 : low > 0.55 ? 0.84 : 2.2) : -1.8),
    0,
    1,
  )
  if (sees && notice > 0.7) {
    if (!lastKnown) {
      replan = 0
      fx('breath')
    }
    lastKnown = [x, z]
    alertUntil = t + 2.9
    noise = null
    holdStill = 0
  } else if (t > alertUntil) lastKnown = null
  if (noise && noise.until < t) noise = null
  if (noise && !lastKnown && !noise.heard) {
    noise.heard = true
    replan = 0
    holdStill = t + 0.27
  }
  if (timer > 25 && !lastKnown && !sees && d > 1.32) {
    disengage = true
    fx('ring')
    replan = 0
    say('The phone rang once. He headed for the door.', 3)
    return
  }
  const route = [
    [1.65, 1.98],
    [-3.13, 1.84],
    [-5.9, 1.84],
    [-6.62, 1.84],
    [-4.6, 1.69],
    [2.24, 1.37],
    [2.48, -1.61],
    [6.25, -1.44],
    [2.34, -1.56],
  ]
  const retreating = t < retreatUntil && !lastKnown
  const target =
    lastKnown ||
    (retreating
      ? retreatTarget
      : noise
        ? [noise.x, noise.z]
        : route[searchIndex])
  if (!lastKnown && Math.hypot(target[0] - p.x, target[1] - p.z) < 0.22) {
    if (retreating) {
      animateVisitor(boy, dt, t, 0, 0.18)
      return
    }
    holdStill = t + (noise ? 2.7 : 0.93)
    if (noise) noise = null
    else searchIndex = (searchIndex + 1) % route.length
    replan = 0
  }
  if (holdStill > t && !lastKnown) {
    velocity *= Math.exp(-10 * dt)
    scan = Math.sin(t * 3.1) * 0.85
    animateVisitor(boy, dt, t, 0, scan)
    if (d < 0.78 && sees) surprise('caught')
    return
  }
  track(
    boy,
    dt,
    lastKnown ? (sees ? 2.96 : 2.08) : noise ? 1.76 : 1.19,
    ...target,
  )
}
function endSearch(hidden) {
  $('slats').hidden = true
  boy.visible = false
  props.doorOpen = false
  if (practicing) {
    popup(
      'escaped',
      'PRACTICE   /   SEARCH OVER',
      'He’s gone.',
      '<p>' +
        (hidden
          ? 'You held your breath behind the slats.'
          : 'You stayed out of sight until the phone rang.') +
        '</p><p>Coins used &nbsp; ' +
        (2 - coinsLeft()) +
        ' / 2</p>',
      [
        ['Try again', practiceHunt],
        ['Title screen', returnToTitle],
      ],
    )
    return
  }
  progress(9)
  save(9)
  if (hidden) {
    x = -6.58
    z = 1.89
    yaw = -pi / 2
    pitch = 0
  }
  say('Someone had set a second plate.', 5)
  messages()
}
function encounter(dt) {
  if (t > beatAt) {
    fx('heart')
    beatAt = t + 0.88
  }
  timer += dt
  if (step === 7) {
    hunt(dt)
    return
  }
  cam.position.set(-7.02, 1.52, 1.85)
  yaw = -pi / 2
  cam.rotation.set(-0.04, yaw, 0, 'YXZ')
  const p = boy.position
  if (!closeLook) {
    if (Math.hypot(p.x + 6.08, p.z - 1.85) > 0.11) {
      track(boy, dt, 1.43, -6.08, 1.85)
      return
    }
    closeLook = t
    timer = 10
  }
  $('breathing').hidden = timer < 10.38 || timer >= 18
  breath = tension(timer, breath, keys.has(' '), dt)
  set(
    'hold',
    keys.has(' ') ? 'KEEP STILL' : 'HOLD SPACE   /   HOLD YOUR BREATH',
  )
  $('noise').style.width = breath * 100 + '%'
  if (breath >= 1) {
    surprise('caught')
    return
  }
  if (timer < 18.2) {
    boy.rotation.y = shortTurn(boy.rotation.y, -pi / 2, 6, dt)
    const lean = T.MathUtils.clamp((timer - 12.4) / 2.9, 0, 1)
    animateVisitor(boy, dt, t, 0, 0.1 * Math.cos(t * 3), lean * 0.64)
    if (timer >= 14 && timer < 16.3)
      say('“Ma said I could have my room back.”', 2)
  } else {
    boy.rotation.y = shortTurn(boy.rotation.y, pi / 2, 5, dt)
    const pace = Math.min(1.48, (timer - 18.2) * 2)
    p.x += pace * dt
    if (animateVisitor(boy, dt, t, pace)) footAtWorld(p.x, p.z)
    if (timer >= 22) {
      endSearch(true)
    }
  }
}
let cinema
// The other set has a real cost even when the doorway is behind us.
// Pad for the moving leaf, including the frame where the origin switches.
const viewVolume = new T.Frustum(),
  clip = new T.Matrix4()
const doorBounds = new T.Box3(
  new T.Vector3(origin.x - 1, 0.0, frontZ - 1.55),
  new T.Vector3(origin.x + 1, 2.86, frontZ + 1.55),
)
const porchBounds = doorBounds
  .clone()
  .translate(new T.Vector3(-origin.x, -origin.y, -origin.z))
function doorwayVisible(bounds) {
  cam.updateMatrixWorld()
  viewVolume.setFromProjectionMatrix(
    clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
  )
  return viewVolume.intersectsBox(bounds)
}
function drawWorld(world, through) {
  if (
    graphics === 'High' &&
    renderer.extensions.has('EXT_color_buffer_float')
  ) {
    cinema ??= filmStack(renderer, cam, outside)
    cinema(world, t, through)
  } else {
    renderer.render(world, cam)
    through?.()
  }
}
function frame(ms) {
  requestAnimationFrame(frame)
  if (mode === 'title' && ms - last < 32 && ms > last) return
  readout(ms - last)
  measure(ms - last)
  if (
    !document.hidden &&
    (mode === 'lane' ||
      mode === 'play' ||
      mode === 'camera' ||
      (mode === 'modal' &&
        ![
          'pause',
          'streetPause',
          'help',
          'opening',
          'practice',
          'finale',
          'preview',
        ].includes(shown)))
  )
    played += Math.max(0, Math.min(1, (ms - last) / 1000))
  let dt = Math.min(0.1, Math.max(0, (ms - last) / 1000))
  last = ms
  if (mode === 'modal' || mode === 'end' || document.hidden) return
  t += dt
  storm = Math.max(0, storm - dt * 2.4)
  if (mode === 'camera') {
    film(dt)
    return
  }
  if (mode === 'title' || mode === 'lane') return lane().frame(renderer, dt, t)
  if (street) {
    street.dispose()
    street = null
  }
  if (memory) return replayDoor(dt)
  {
    if (t > nextStorm) {
      storm = 0.79
      fx('storm')
      nextStorm = t + 23 + Math.random() * 10
    }
    if (t > subUntil) set('sub', '')
    if (area !== 'cellar') frontMotion(dt)
    brace.shock = Math.max(0, brace.shock - 4.6 * dt)
    if (!scare && area === 'house') {
      if (
        hand &&
        (hand.forced || gap(hand, x, z) > 2.08 || !activeDoors().includes(hand))
      )
        letGo()
      hinges(dt)
      updateCoins(dt)
    }
    if (props.eating > 0) {
      const old = props.eating
      props.eating = Math.max(0, old - dt)
      if (Math.floor(old / 1.08) > Math.floor(props.eating / 1.08) && old < 3.2)
        fx('plate')
      if (!props.eating) {
        props.served = false
        next('clear')
        save(3)
        say('Aaj bhi baja diya. Phone lagaaya tak nahi tha.', 3)
      }
    }
    if (!scare) tickStory(dt)
    if (mode !== 'play') return
    if (!transition && !scare) {
      if (step !== 8) move(restTime || props.eating ? 0 : dt)
      if (beat === 'run') chase(dt)
    }
    if (heat > 0) {
      heat -= dt
      if (heat <= 0) {
        heat = 0
        progress(3)
        next('ladle')
        fx('plate')
        say('Hot enough. I needed both hands for the bowl.')
      }
    }
    if (step === 4 && t > ringAt) {
      fx('ring')
      ringAt = t + 3.2
    }
    if (!scare && beat === 'rescue') rescueTick(dt)
    if (memory) return replayDoor(dt)
    if (!scare && (step === 7 || step === 8)) encounter(dt)
    if (step === 7 && !brace.locked)
      set('watcher', listeningForSteps() ? stepCaption() : '')
    if (step === 8) set('watcher', '')
    if (brace.locked && underThreat())
      set(
        'watcher',
        brace.seconds < 0.21
          ? 'THE HANDLE IS TURNING'
          : brace.seconds < 1.03
            ? 'FIRST PUSH   ·   HOLD SPACE'
            : brace.seconds < 1.94
              ? 'SECOND PUSH   ·   KEEP HOLDING'
              : 'ONE MORE   ·   HOLD',
      )
    if (!underThreat() && brace.locked) brace.locked = null
    scareFrame(dt)
  }
  if (still && scare) cam.rotation.z = 0
  const desiredFov = mode === 'play' && keys.has('q') && step !== 8 ? 41 : 68
  if (Math.abs(cam.fov - desiredFov) > 0.01) {
    cam.fov = T.MathUtils.damp(cam.fov, desiredFov, 12, dt)
    cam.updateProjectionMatrix()
  }
  torch.intensity = torchOn ? 6 : 0
  if (mode === 'end' || mode === 'modal') return
  props.viewerX = x
  props.viewerZ = z
  props.viewYaw = yaw
  props.viewPitch = pitch
  props.viewerY = cam.position.y
  props.lit = torchOn
  props.sweepAge = wires[beat] && !high && !flight(x, z) ? sweepAge : 0
  props.onFoot = footAtWorld
  props.signal = step >= 5
  props.above = high
  props.onFlight = area === 'house' && flight(x, z)
  props.inUpperRoom = high && (x > -3.44 || z > -0.42)
  props.detail = graphics === 'High'
  props.shadow =
    graphics === 'High' ||
    (graphics === 'Auto' &&
      (props.shadow === false ? limit >= 1024 : limit >= 816))
  torch.castShadow = props.detail && torchOn
  renderer.shadowMap.enabled = props.shadow

  props.blockStairs = step === 7 || beat === 'run' || beat === 'rescue'
  props.pushDoor = brace.locked ? doors.indexOf(brace.locked) : -1
  props.motion = {
    brace: bracing(),
    shock: still ? 0 : brace.shock,
    holding: hand
      ? 0.89
      : beat === 'rescue' && pressure > 0
        ? 0.68 + 0.22 * pressure
        : 0,
    kick,
    sway: still ? 0 : sway,
    gait: still ? 0 : gait,
    low,
    latch,
    eating: props.eating,
  }
  sway *= Math.exp(-7 * dt)
  kick = Math.max(0, kick - dt * 2.85)
  if (mode === 'play' && area === 'yard') {
    arrived += dt
    outside.update(dt, arrived, opened, storm, false, props)
    porchPanel.visible = entrance.angle < 0.001
    const through = !porchPanel.visible && doorwayVisible(porchBounds)
    if (through)
      home.update(t, dt, step, heat, storm, false, { ...props, shadow: false })
    drawWorld(
      outside.scene,
      !through ? null : () => drawThrough(renderer, cam, scene, true),
    )
    drawHeld(
      renderer,
      scare ? '' : props.item,
      cam.aspect,
      dt,
      walk,
      t,
      props.motion,
    )
    return
  }
  if (mode === 'play' && area === 'cellar') {
    below.update(t, extinguished, false, dt)
    drawWorld(below.scene)
    return
  }
  home.update(t, dt, step, heat, storm, mode === 'title', props)
  const visibleOutside =
    entrance.angle > 0.001 && !high && doorwayVisible(doorBounds)
  if (visibleOutside) {
    porchPanel.visible = false
    outside.update(dt, arrived, opened, storm, false, {
      ...props,
      portal: true,
    })
  }
  drawWorld(
    scene,
    visibleOutside
      ? () => drawThrough(renderer, cam, outside.scene, false)
      : null,
  )
  drawHeld(
    renderer,
    scare ? '' : props.item,
    cam.aspect,
    dt,
    walk,
    t,
    props.motion,
  )
}
requestAnimationFrame(frame)
