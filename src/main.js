import { firstPerson } from './held'
import { animateVisitor } from './visitor'
import {
  beats,
  lines,
  whispers,
  belowLines,
  turnKey,
  volumePan,
  shortTurn,
  followRoute,
  shorten,
} from './chapters'
import { foot, environment } from './sound'
import * as T from 'three'
import { yard, cellar } from './locations'
import {
  searchRoute,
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
  try {
    localStorage.setItem('omp.quality', graphics)
  } catch {}
  limit = 1152
  samples = 0
  resize()
  showQuality()
}
function showQuality() {
  set('quality', 'Graphics · ' + graphics)
}
function measure(ms) {
  if (graphics !== 'Auto' || ms < 1 || ms > 150 || mode !== 'play' || scare)
    return
  avg = avg * 0.945 + ms * 0.055
  if (++samples < 100) return
  samples = 0
  const old = limit
  if (avg > 23) limit = Math.max(720, limit - 144)
  else if (avg < 17.6) limit = Math.min(1440, limit + 144)
  if (limit !== old) resize()
}
function resize() {
  cam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
  let cap = graphics === 'Low' ? 800 : graphics === 'High' ? 1600 : limit
  let scale = Math.min(
    devicePixelRatio,
    cap / innerWidth,
    (cap * 0.68) / innerHeight,
  )
  renderer.setSize(innerWidth * scale, innerHeight * scale, false)
}
window.onresize = resize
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
function title(t) {
  cam.position.set(-1.5 + Math.sin(t * 0.21) * 0.048, 1.36, 2.22)
  cam.lookAt(-0.63, 1.26, -0.57)
}
import { start, fx, toggle } from './sound'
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
const torch = new T.SpotLight(0xffead2, 0, 10, 0.47, 0.76, 1.48)
scene.add(torch, torch.target)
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
  endingChoice = '',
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
  foot(material, pan, level * gain, true)
}
function surprise(kind) {
  if (scare) return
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
  const reach = (a ? 0.218 : 0.294) + 1.23 * Math.exp(-elapsed * 15)
  v.visible = true
  v.position.set(0, 0, 0)
  v.rotation.copy(cam.rotation)
  animateVisitor(v, dt, t, 0, 0.03, 1)
  const mask = v
    .getObjectByName('head')
    .localToWorld(new T.Vector3(0, 0, 0.216))
  v.position.copy(cam.position).addScaledVector(target, reach).sub(mask)
  cam.rotation.z = 0.028 * Math.cos(elapsed * 49) * scare.left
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
function respond(a) {
  if (!beat) return false
  if (beat === 'run') {
    if (area === 'house' && a === 'door') {
      props.doorOpen = true
      environment('hinge')
      delay(0.78, () => {
        boy.visible = false
        opened = false
        runTime = 0
        spawn('yard', 0, 1.38, Math.PI, -0.1)
        say('The cab! Open the gate and get in!', 2.5)
      })
    } else if (area === 'yard' && a === 'gate' && !opened) {
      say('Hold E. The key is sticking!', 1.4)
    } else if (area === 'yard' && a === 'taxi' && opened) {
      fx('taxi')
      finish(endingChoice)
    }
    return true
  }
  if (a !== action()) return true
  switch (beat) {
    case 'pack':
      environment('rustle')
      next('store', 'box')
      say(
        'Tea tins, receipts, her old reading glasses. Almost nothing weighed anything.',
      )
      break
    case 'store':
      environment('rustle')
      props.packed = true
      next('cricket')
      say(
        'Ma had packed a whole cake. The score was still tied when I left the bus stand.',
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
      say('I finally sat down to eat.')
      break
    case 'clear':
      props.cleared = true
      props.served = false
      fx('plate')
      environment('scrape', -0.58)
      next('rinse', 'dish')
      say('I could hear the upstairs neighbours dragging a chair.')
      break
    case 'rinse':
      props.tap = true
      environment('splash')
      next('leak')
      say('Then I remembered. We were the top floor.')
      break
    case 'leak':
      props.tap = false
      props.radio = false
      next('listen')
      wetTimer = 0.01
      listenTime = 0
      environment('latch')
      say('Someone was crossing the verandah.')
      break
    case 'listen':
      say('Stay near the door and hold R to listen.', 2)
      break
    case 'check':
      props.radio = true
      props.pastWindow = true
      props.flicker = 1.4
      next('blackout')
      environment('crash')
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
        '<p>Two journeys in seat 14, nine weeks apart. On the back of the first ticket Ma had written, “He slept all the way up.”</p><p>On the second, “This one cries at the bends, too.”</p><p>Between the tickets was a photograph of me in the kitchen. In the reflection of the oven door a second boy was holding the camera.</p>',
        [
          [
            'Put the tickets away',
            () => {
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
      next('')
      props.flicker = 1.5
      props.hatchBang = 1
      delay(0.53, () => {
        environment('crash', -0.25)
        say('“Three. Thank you.” His voice was right behind my ear.', 5)
      })
      break
    case 'key':
      startEscape()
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
    const active = keys.has('r') && near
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
    if (wetTimer > 0 && since >= wetTimer) {
      footAtWorld(
        4.3 - Math.min(5, Math.round(wetTimer / 0.68)) * 0.54,
        4.14,
        'wood',
        1.23,
      )
      wetTimer = wetTimer > 3 ? 0 : wetTimer + 0.68
    }
    const near = Math.hypot(x - 1.55, z - 4.02) < 2.05
    if (keys.has('r') && near) {
      listenTime += dt
      props.rattle = listenTime > 13.8
      const n = Math.floor(listenTime / 2.97)
      if (n >= whispers.length) {
        $('listening').hidden = true
        props.rattle = false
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
  if (beat === 'leak' && since > 2.4) {
    environment('splash')
    since = 0
  }
  if (beat === 'check' && since > 1 && t > cueTime) {
    cueTime = t + 5
    fx('knock')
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
  if (beat === 'inspect' && since > 1.85 && t > cueTime) {
    footAtWorld(-5.3, 1.34)
    cueTime = t + 3.3
  }
}
function endRest() {
  restTime = 0
  next('fridge')
  say(
    'The lights across the valley were going out one at a time. Dinner first.',
  )
}
function choose(which) {
  endingChoice = which
  if (area === 'cellar') spawn('house', 4.82, -1.35, Math.PI / 2, -0.04)
  next('key', which === 'release' ? 'paper' : '')
  save(9)
  fx('sms')
  popup(
    'cab',
    '11:12 PM   /   UNKNOWN NUMBER',
    'The driver',
    '<p>“Your mum paid for the ride back. I’m at the gate. Don’t stop for anyone in a mask.”</p><p>' +
      {
        release:
          'The boy passed me both halves of the receipt. “I’ll keep them downstairs.”',
        door: 'The door opened an inch. A loop of red wire ran from the latch to the kitchen.',
        second:
          'He broke the roti in two and gave me the bigger half. Then he shoved my chair back. “They saw us both. Go.”',
      }[which] +
      '</p><p>I needed the gate key on the TV stand. Once I picked it up I’d have to run.</p>',
    [['Find the key', resume]],
  )
}
function startEscape() {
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
  spawn('house', -1.12, 2.74, -1.96, -0.08)
  next('run', 'key')
  runTime = 0
  boy.visible = true
  boy.position.set(-5.24, 0, 1.87)
  boy.rotation.y = Math.PI / 2
  runner.visible = false
  fx('knock')
  say('SHIFT to run. E at the front door!', 2.15)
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
    if (runTime > 0.8) track(boy, dt, 2.24, x, z)
  } else {
    if (!opened) {
      const engaged = keys.has('e') && focus === 'gate'
      const old = latch
      latch = turnKey(latch, engaged, dt)
      if (engaged && Math.floor(old * 4) !== Math.floor(latch * 4))
        environment('latch')
      $('listening').hidden = latch <= 0
      set('listenLabel', 'TURNING THE GATE KEY')
      $('listenFill').style.width = latch * 100 + '%'
      if (latch >= 1) {
        opened = true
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
    const through = runner.position.z > 9.55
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
function save(n) {
  try {
    localStorage.setItem(
      backupKey,
      JSON.stringify({ step: n, seen, visited, beat, endingChoice }),
    )
  } catch {}
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(backupKey))
    if (data && [0, 3, 5, 7, 9].includes(data.step)) return data
  } catch {}
}
function spawn(where, a, b, angle = 0, tilt = -0.07) {
  area = where
  x = a
  z = b
  yaw = angle
  pitch = tilt
  walk = 0
  focus = ''
  if (beat !== 'run' || where !== 'yard') keys.clear()
  const world =
    where === 'yard' ? outside.scene : where === 'cellar' ? below.scene : scene
  world.add(torch, torch.target)
  torchOn = where === 'cellar'
  say('')
  refresh()
}
function objective() {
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
  if (area === 'cellar')
    return extinguished === 3
      ? 'Open the ledger on the central plinth.'
      : 'Put out the three candles in reverse camera order.   ' +
          extinguished +
          ' / 3'
  if (step === 5 && seen !== 7)
    return 'Check the CCTV monitor beside the front door.'
  if (step === 9)
    return 'Try the front door, serve him, or unlock the kitchen hatch.'
  return tasks[step]
}
function action() {
  if (beat === 'run')
    return area === 'house' ? 'door' : opened ? 'taxi' : 'gate'
  if (beats[beat]) return beats[beat][0]
  if (area === 'yard') return opened ? 'porch' : 'gate'
  if (area === 'cellar') return sequence[extinguished] || 'ledger'
  return step === 5 && seen !== 7 ? 'monitor' : actions[step]
}
function refresh() {
  set(
    'time',
    beat === 'run' || beat === 'key'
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
  set('focus', '')
}
function allTargets() {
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
      : 0
}
function canWalk(a, b) {
  return area === 'yard'
    ? yardAllowed(a, b, opened)
    : area === 'cellar'
      ? cellarAllowed(a, b)
      : allowed(a, b, blocks)
}
function openFeed(n) {
  feed = (n + feeds.length) % feeds.length
  const channel = feeds[feed]
  mode = 'camera'
  keys.clear()
  unlock()
  $('hud').hidden = true
  $('camera').hidden = false
  document.body.classList.add('watching')
  securityCam.position.set(...channel.from)
  securityCam.lookAt(...channel.at)
  seen |= 1 << feed
  freeze = 0.24
  fx('static')
  set('channel', 'CAM 0' + (feed + 1) + '   /   ' + channel.name.toUpperCase())
  set('mark', channel.mark.toUpperCase())
  set(
    'watch',
    [
      'Three people outside. I never heard the gate.',
      'That coat was hanging in my wardrobe.',
      'That room is under our kitchen. There’s a ring in the floor.',
    ][feed],
  )
  set(
    'count',
    seen === 7
      ? 'All feeds checked. Look in the box on the bed.'
      : 'Check all three feeds   ·   ' +
          seen.toString(2).replaceAll('0', '').length +
          ' / 3',
  )
  if (step === 9)
    set('count', 'Nani’s note   /   Put out the lights in reverse order.')
}
function closeFeed() {
  $('camera').hidden = true
  document.body.classList.remove('watching')
  $('hud').hidden = false
  fx('click')
  if (step === 5) {
    if (seen === 7 && !beat && !props.inspected) {
      next('inspect')
      props.flicker = 1
      surprise('monitor')
    }
    save(5)
    if (!scare)
      say(
        seen === 7
          ? 'The man in the dining room was gone. I hadn’t heard him leave.'
          : 'I needed to check the other feeds.',
        4,
      )
  }
  refresh()
  resume()
}
$('switch').onclick = () => openFeed(feed + 1)
$('back').onclick = closeFeed
function film(dt) {
  const recording = [outside.scene, scene, below.scene][feed]
  if (feed === 0) outside.update(dt, 10, true, 0, true)
  if (feed === 1) {
    home.update(t, dt, step, 0, 0, false, props)
    boy.visible = true
    animateVisitor(boy, dt, t, 0, 0.32 * Math.sin(t))
    boy.position.set(1.69, 0, -0.54)
    boy.rotation.set(0, -0.77 + 0.08 * Math.sin(t), 0)
  }
  if (feed === 2) below.update(t, 0, true, dt)
  freeze = Math.max(0, freeze - dt)
  $('burst').style.opacity = freeze * 3
  const secs = Math.floor(t) % 60
  set(
    'stamp',
    '19 / 07 / 08     ' +
      (step === 9 ? '23:02:' : '22:41:') +
      String(secs).padStart(2, '0'),
  )
  securityCam.aspect = cam.aspect
  securityCam.updateProjectionMatrix()
  torch.intensity = 0
  renderer.render(recording, securityCam)
  boy.visible = false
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
  if (k === 'porch') {
    props.doorOpen = true
    environment('hinge')
    delay(0.94, () => {
      spawn('house', 1.64, 2.32, pi, -0.09)
      props.doorOpen = false
      environment('latch')
      progress(0)
      save(0)
      messages()
    })
  }
}
function cellarAction(k) {
  if (k === 'stairs') {
    spawn('house', 4.79, -1.73, pi, -0.59)
    fx('gate')
    say('I could still leave through the front door.')
    return
  }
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
    popup(
      'release',
      '19 JULY 1989   /   COPY 02',
      'No balance due',
      '<p>Two photos. The same gap between our teeth. In one, a little hand was reaching past the camera.</p><p>Someone behind me took the other end of the paper.</p>',
      [
        [
          'Tear the slips together',
          () => {
            $('overlay').hidden = true
            choose('release')
          },
        ],
        ['Leave them', resume],
      ],
      'paper',
    )
    return
  }
  const next = snuff(extinguished, k)
  if (next === extinguished) return say('The wick was cold.')
  extinguished = next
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
  seen = data.seen || 0
  visited = data.visited || false
  spawn('house', 1.64, 2.32, pi, -0.09)
  props.inspected = data.step === 5 && seen === 7 && data.beat !== 'inspect'
  props.cleared = data.step >= 5
  props.packed = data.step >= 3
  props.tracks = data.step >= 5
  endingChoice = data.endingChoice || ''
  if (data.beat === 'run' && endingChoice) return startEscape()
  if (data.step === 9 && data.beat === 'key') {
    beat = 'key'
    props.item = endingChoice === 'release' ? 'paper' : ''
  }
  if (data.step === 5 && data.beat === 'inspect') beat = 'inspect'
  if (data.step === 3) {
    beat = 'clear'
    spawn('house', -0.46, 1.36, 0, -0.53)
  }
  if (data.step === 7) return danger()
  if (data.step === 5) spawn('house', 0.87, 2.04, 2.24, -0.22)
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
    '<p>WASD to walk. Hold Shift to hurry. Use the mouse to look or drag if the cursor is free. Arrow keys also turn and tilt. Hold Q for a closer look.</p><p>Aim the dot at an object and press E. Look down at low objects. Press M for Ma’s texts, H for a hint, F for the torch and P to pause.</p><p>Hold R near the door or hatch to listen when prompted. CCTV uses 1–3 to switch channels and E to exit. In the wardrobe, hold Space when the visitor gets close. Progress saves at key scenes if browser storage is available.</p>',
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
function pause() {
  popup(
    'pause',
    $('time').textContent,
    'Paused',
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
      ['Title screen', () => location.reload()],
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
  if (area === 'yard') {
    $('dot').hidden = true
    return popup(
      'sms',
      'INBOX / 10:12 PM',
      'Ma',
      '<p>I left the gate unlocked. It sticks in the rain.</p><p>Go straight up the path. Take the brass key out of your pocket before you get soaked.</p>',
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
function startGame() {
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
  spawn('yard', 0, 12.98, 0.11, 0.064)
  popup(
    'opening',
    '19 JULY 2008    /    KAIRI BEND',
    'One night at Nani’s',
    '<p>I was twenty when we sold my grandmother’s house. Ma had broken her wrist, so I went up alone to pack the last few boxes.</p><p>The driver helped me with the bags. He used to bring Nani her newspaper. He still called her house “the one with the best view”.</p><p>I had all night. I thought I’d listen to the end of the match.</p>',
    [
      [
        'Step out of the taxi',
        () => {
          resume()
          fx('taxi')
          say('One last night here.  [ W ]  Walk   ·   [ E ]  Use', 5)
        },
      ],
    ],
  )
}
$('begin').onclick = startGame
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
        '<p>July 1989 — Kabir, age one. Lost in the flood.</p><p>September 1989 — Replacement collected. Mother’s note in blue ink.</p><p><i>He won’t sleep unless I leave the kitchen light on. I think I’ll keep him.</i></p><p>Yesterday — Original recovered. Return the loan.</p><p>There’s a brass key under the slips. Someone is turning a key in the front door.</p>',
        [['Take the key and hide', danger]],
        'paper',
      )
    }
  }
}
function danger() {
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
  x = -6.12
  z = 1.08
  yaw = 2.14
  pitch = -0.12
  timer = 0
  beatAt = 0
  torchOn = false
  $('slats').hidden = true
  progress(7)
  resume()
  fx('knock')
  say('The wardrobe. Right in front of me.  [ E ]', 3)
}
function interact() {
  if (transition || scare) return
  if (restTime) {
    endRest()
    return
  }
  if (!focus || heat > 0) return
  let a = focus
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
    save(9)
    spawn('cellar', 0, 6.31, 0, -0.44)
    fx('gate')
    if (first)
      return popup(
        'cellar',
        'COLD STORE   /   BACK OF THE KEY TAG',
        'In Nani’s handwriting',
        '<p>If they come to take you, put out the three witnesses. Follow the camera marks in reverse. Then tear up the ledger slips.</p><p>You can return upstairs at any time. The steps are behind you.</p>',
        [['Go down', resume]],
        'paper',
      )
    return
  }
  if (step === 9 && a === 'tin')
    return say('The empty tin smelled of cardamom.')
  if (step === 5 && seen !== 7 && a === 'book')
    return say(
      'The monitor beside the front door had started buzzing. I had to check it first.',
    )
  if (step === 9 && (a === 'door' || a === 'second')) {
    choose(a)
    return
  }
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
      fx('plate')
      next('clear')
      save(3)
      say('Perfect. I even ate the last bit of rice stuck to the rim.')
      break
    case 4:
      fx('knock')
      popup(
        'call',
        'LANDLINE    /    10:38 PM',
        '“Meri plate kahaan hai?”',
        '<p>Where’s my plate?</p><p>I knew that little whistle between the front teeth. I heard it every time someone played a recording of me.</p><p>Three taps on the dining room window. Then the kitchen light went out.</p>',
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
      progress(8)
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
function finish(which) {
  mode = 'end'
  $('slats').hidden = true
  $('breathing').hidden = true
  $('continue').hidden = true
  if (which !== 'caught') {
    try {
      localStorage.removeItem(backupKey)
    } catch {}
  }
  unlock()
  $('hud').hidden = true
  $('menu').hidden = false
  $('menu').className = 'end'
  let lost = which === 'caught'
  loss = lost && beat === 'run'
  let [title, a, b] = lost
    ? [
        'He found me.',
        loss ? 'He caught up with me.' : '“Ma said I could have my room back.”',
        loss
          ? 'Hold Shift to run. Press E at the door, hold E at the gate, then press E at the taxi.'
          : step === 8
            ? 'Hold Space until the visitor steps away.'
            : 'Hide in the wardrobe before he reaches the bedroom.',
      ]
    : ending[which]
  fx(lost ? 'alarm' : 'plate')
  set(
    'eyebrow',
    lost
      ? loss
        ? '11:12 PM    /    THE LAST RIDE'
        : '10:54 PM    /    BEDROOM'
      : 'ENDING    ' +
          { door: 'I', second: 'II', release: 'III' }[which] +
          ' / III',
  )
  set('desc', a + '\n\n' + b)
  $('desc').style.whiteSpace = 'pre-line'
  document.querySelector('h1').textContent = title
  set(
    'begin',
    lost
      ? loss
        ? 'Retry the escape'
        : 'Retry from the bedroom'
      : 'Play again',
  )
  $('begin').onclick = lost
    ? () => {
        $('menu').hidden = true
        $('hud').hidden = false
        if (loss) startEscape()
        else danger()
      }
    : () => location.reload()
}
function turn(a, b) {
  yaw -= a
  pitch = T.MathUtils.clamp(pitch - b, -1.29, 1.27)
}
document.addEventListener('mousemove', (e) => {
  if (
    performance.now() >= ignoreUntil &&
    Math.abs(e.movementX) < 300 &&
    Math.abs(e.movementY) < 230 &&
    mode === 'play' &&
    step !== 8 &&
    (document.pointerLockElement || e.buttons === 1)
  )
    turn(e.movementX * 0.0023, e.movementY * 0.0023)
})
$('world').onclick = () => {
  if (mode === 'play' && !document.pointerLockElement) lock()
}
document.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase()
  if (e.code === 'Space' && mode === 'play') e.preventDefault()
  if (e.repeat) return
  if (mode === 'camera') {
    if (k === 'escape' || k === 'e') closeFeed()
    else if (k === 'arrowright' || k === 'd') openFeed(feed + 1)
    else if (k === 'arrowleft' || k === 'a') openFeed(feed - 1)
    else if (/^[1-3]$/.test(k)) openFeed(Number(k) - 1)
    return
  }
  if (mode === 'modal') {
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
      shown !== 'tin' &&
      document.activeElement.tagName !== 'BUTTON'
    )
      $('sheet').querySelector('button')?.click()
    return
  }
  if (mode !== 'play') return
  keys.add(k)
  if (k === 'p' || k === 'escape') pause()
  else if (step !== 8) {
    if (k === 'e') {
      aim()
      interact()
    }
    if (
      k === 'm' &&
      step !== 7 &&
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
document.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
window.onblur = () => {
  keys.clear()
  if (mode === 'camera') {
    closeFeed()
    unlock()
  }
  if (mode === 'play') pause()
}
function aim() {
  cam.getWorldDirection(cameraDir)
  let best = -1
  focus = ''
  for (const [name, [a, b, c]] of Object.entries(allTargets())) {
    if (name === 'second' && step < 9) continue
    if (
      name === 'parcel' &&
      (props.packed || props.item === 'box') &&
      beat !== 'key'
    )
      continue
    if (name === 'plate' && props.cleared) continue
    if (beat && name !== action()) continue
    if (area === 'house' && (a > 3.8 !== x > 3.8 || a < -3.8 !== x < -3.8))
      continue
    let vector = new T.Vector3(a, b, c).sub(cam.position),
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
            : name === action()
              ? 0.865
              : 0.906)
    )
      continue
    score += (name === action() ? 0.05 : 0) - d * 0.022
    if (score > best) {
      focus = name
      best = score
    }
  }
  let label =
    area === 'house' && focus === actions[step]
      ? labels[step]
      : focus === 'second'
        ? 'Serve him'
        : focus === 'hatch' && step === 9
          ? 'Unlock the cold store'
          : focus === 'gate' && opened
            ? 'Iron gate'
            : allTargets()[focus]?.[3]
  if (focus === action() && beats[beat]) label = beats[beat][2]
  if (beat === 'run' && area === 'house') label = 'Push the door open'
  set(
    'focus',
    restTime || transition || scare
      ? ''
      : heat > 0
        ? 'Heating…'
        : focus
          ? (beat === 'listen' || beat === 'below') && focus === action()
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
  const target =
    area === 'house' && step === 9 && !beat && x > 3.8 ? 'hatch' : action()
  if (area === 'cellar' && extinguished < 3)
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
  let [a, b, c, label] = allTargets()[target]
  if (area === 'house') {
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
    (beats[beat]?.[2] && a === allTargets()[target][0]
      ? beats[beat][2]
      : label) +
      '  ·  ' +
      ((beat === 'listen' || beat === 'below') && msg === 'Press E'
        ? 'Hold R'
        : msg),
    2.4,
  )
}
function move(dt) {
  let held = (k) => Number(keys.has(k))
  turn(
    (held('arrowright') - held('arrowleft')) * dt * 1.9,
    (held('arrowdown') - held('arrowup')) * dt * 1.34,
  )
  let a = held('w') - held('s'),
    b = held('d') - held('a'),
    speed = keys.has('shift') ? (beat === 'run' ? 4.4 : 3.4) : 2.02
  let d = (dt * speed) / Math.max(1, Math.hypot(a, b)),
    u = x + d * (b * Math.cos(yaw) - a * Math.sin(yaw)),
    v = z - d * (a * Math.cos(yaw) + b * Math.sin(yaw))
  let oldX = x,
    oldZ = z
  if (canWalk(u, z)) x = u
  if (canWalk(x, v)) z = v
  if (oldX !== x || oldZ !== z) {
    if (keys.has('shift') && step === 7) heardUntil = t + 0.5
    let distance = Math.hypot(x - oldX, z - oldZ)
    travel += distance
    walk += distance * 5
    const surface =
      area === 'yard'
        ? z < 2
          ? 'wood'
          : 'gravel'
        : area === 'cellar'
          ? z > 3
            ? 'wood'
            : 'stone'
          : x > 3.8
            ? 'tile'
            : Math.abs(x) < 1.78 && z < 1.64 && z > -2.72
              ? 'rug'
              : 'wood'
    if (travel > (speed > 3 ? 0.84 : 0.665)) {
      travel = 0
      lastStep = 1 - lastStep
      foot(surface, lastStep ? 0.17 : -0.17, speed > 3 ? 1.12 : 0.83)
    }
  }
  cam.position.set(
    x,
    1.58 + floorHeight() + 0.022 * Math.sin(walk) + 0.006 * Math.sin(t * 2),
    z,
  )
  cam.rotation.set(pitch, yaw, 0, 'YXZ')
  aim()
  torch.position.copy(cam.position)
  torch.target.position.copy(cam.position).add(cameraDir)
}
let pursuit = [],
  replan = 0,
  heardUntil = 0,
  alertUntil = 0,
  lastKnown = null,
  velocity = 0,
  searchIndex = 0,
  closeLook = 0
function resetHunter() {
  pursuit = []
  replan = 0
  heardUntil = 0
  alertUntil = 0
  lastKnown = null
  velocity = 0
  searchIndex = 0
  closeLook = 0
}
function track(v, dt, speed, a, b) {
  const p = v.position
  if (t >= replan || (!pursuit.length && Math.hypot(a - p.x, b - p.z) > 0.45)) {
    pursuit = shorten(
      searchRoute(p.x, p.z, a, b, canWalk),
      p.x,
      p.z,
      clearPath,
      canWalk,
    )
    replan = t + 0.29
  }
  velocity = T.MathUtils.damp(velocity, speed, 5, dt)
  const { travelled, heading } = followRoute(p, pursuit, velocity * dt)
  if (heading !== undefined)
    v.rotation.y = shortTurn(v.rotation.y, heading, 9, dt)
  const d = Math.hypot(x - p.x, z - p.z)
  if (
    animateVisitor(
      v,
      dt,
      t,
      travelled / Math.max(0.001, dt),
      0.06 * Math.sin(t * 2),
      Math.max(0, 1.5 - d),
    )
  )
    footAtWorld(p.x, p.z, p.x > 3.8 ? 'tile' : 'wood')
  if (step !== 8 && d < 0.78 && clearPath(p.x, p.z, x, z, canWalk))
    surprise('caught')
}
function hunt(dt) {
  const p = boy.position,
    dx = x - p.x,
    dz = z - p.z,
    d = Math.hypot(dx, dz)
  const facing =
    (Math.sin(boy.rotation.y) * dx + Math.cos(boy.rotation.y) * dz) /
    Math.max(0.01, d)
  const sees =
    (facing > 0.26 || d < 1.42 || torchOn) &&
    d < (torchOn ? 8 : 5.75) &&
    clearPath(p.x, p.z, x, z, canWalk)
  const hears = t < heardUntil && d < 7
  boy.visible = true
  if (sees || hears) {
    if (t > alertUntil) {
      say(hears ? 'He heard me.' : 'He turned towards me.', 1.75)
      replan = 0
    }
    lastKnown = [x, z]
    alertUntil = t + 2.42
  }
  const path = [
    [1.68, 1.89],
    [-3.13, 1.84],
    [-5.97, 1.84],
    [-6.62, 1.84],
    [-4.6, 1.69],
    [2.24, 1.37],
    [2.48, -1.61],
    [6.25, -1.44],
    [2.34, -1.56],
  ]
  if (t > alertUntil) lastKnown = null
  let target = lastKnown || path[searchIndex]
  if (!lastKnown && Math.hypot(target[0] - p.x, target[1] - p.z) < 0.19) {
    searchIndex = (searchIndex + 1) % path.length
    target = path[searchIndex]
    replan = 0
  }
  track(boy, dt, lastKnown ? (sees ? 2.85 : 1.98) : 1.22, ...target)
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
      $('slats').hidden = true
      boy.visible = false
      progress(9)
      save(9)
      x = -6.58
      z = 1.89
      yaw = -pi / 2
      pitch = 0
      say('When I came out, someone had set a second plate.')
      messages()
    }
  }
}
function frame(ms) {
  requestAnimationFrame(frame)
  if ((mode === 'title' || mode === 'camera') && ms - last < 32 && ms > last)
    return
  measure(ms - last)
  let dt = Math.min(0.1, Math.max(0, (ms - last) / 1000))
  last = ms
  if (mode === 'modal' || mode === 'end') return
  t += dt
  storm = Math.max(0, storm - dt * 2.4)
  if (mode === 'camera') {
    film(dt)
    return
  }
  if (mode === 'title') {
    title(t)
  } else {
    if (t > nextStorm) {
      storm = 0.79
      fx('storm')
      nextStorm = t + 23 + Math.random() * 10
    }
    if (t > subUntil) set('sub', '')
    if (!scare) tickStory(dt)
    if (mode !== 'play') return
    if (!transition && !scare) {
      if (step !== 8) move(restTime ? 0 : dt)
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
    if (!scare && (step === 7 || step === 8)) encounter(dt)
    scareFrame(dt)
  }
  const desiredFov = mode === 'play' && keys.has('q') && step !== 8 ? 41 : 68
  if (Math.abs(cam.fov - desiredFov) > 0.01) {
    cam.fov = T.MathUtils.damp(cam.fov, desiredFov, 12, dt)
    cam.updateProjectionMatrix()
  }
  torch.intensity = torchOn ? 6 : 0
  if (mode === 'end' || mode === 'modal') return
  if (mode === 'play' && area === 'yard') {
    arrived += dt
    outside.update(dt, arrived, opened, storm, false, props)
    renderer.render(outside.scene, cam)
    drawHeld(renderer, scare ? '' : props.item, cam.aspect, dt, walk, t)
    return
  }
  if (mode === 'play' && area === 'cellar') {
    below.update(t, extinguished, false, dt)
    renderer.render(below.scene, cam)
    return
  }
  home.update(t, dt, step, heat, storm, mode === 'title', props)
  renderer.render(scene, cam)
  drawHeld(renderer, scare ? '' : props.item, cam.aspect, dt, walk, t)
}
requestAnimationFrame(frame)
