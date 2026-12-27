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
const renderer = new T.WebGLRenderer({ canvas: $('world'), antialias: true })
function resize() {
  cam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
  let scale = Math.min(devicePixelRatio, 1440 / innerWidth)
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
const set = (id, v) => ($(id).textContent = v)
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
const backupKey = 'omp.v2.checkpoint'
function save(n) {
  try {
    localStorage.setItem(backupKey, JSON.stringify({ step: n, seen, visited }))
  } catch {}
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(backupKey))
    if (data && [0, 5, 7, 9].includes(data.step)) return data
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
  keys.clear()
  const world =
    where === 'yard' ? outside.scene : where === 'cellar' ? below.scene : scene
  world.add(torch, torch.target)
  torchOn = where === 'cellar'
  say('')
  refresh()
}
function objective() {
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
  if (step === 9) return 'Leave, serve him, or unlock the kitchen floor hatch.'
  return tasks[step]
}
function action() {
  if (area === 'yard') return opened ? 'porch' : 'gate'
  if (area === 'cellar') return sequence[extinguished] || 'ledger'
  return step === 5 && seen !== 7 ? 'monitor' : actions[step]
}
function refresh() {
  set(
    'time',
    area === 'yard'
      ? 'KAIRI BEND   /   10:12 PM'
      : area === 'cellar'
        ? 'COLD STORE   /   11:06 PM'
        : 'NO. 6    /    ' + times[step] + ' PM',
  )
  set('task', objective())
  set('focus', '')
}
function allTargets() {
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
      'That raincoat was in my wardrobe.',
      'That room is under our kitchen. There’s a ring in the floor.',
    ][feed],
  )
  set(
    'count',
    seen === 7
      ? 'All feeds checked. Read Nani’s book.'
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
    save(5)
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
    home.update(t, dt, step, 0, 0, false)
    boy.visible = true
    boy.position.set(1.69, 0, -0.54)
    boy.rotation.set(0, -0.77 + 0.08 * Math.sin(t), 0)
  }
  if (feed === 2) below.update(t, 0, true)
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
    say('The padlock was still warm.')
    return
  }
  if (k === 'letter')
    return popup(
      'notice',
      'NIGHT KITCHEN   /   HOUSEHOLD 06',
      'Final collection',
      '<p>Two meals supplied. One vessel outstanding.</p><p>Please leave the kitchen light on until the collector arrives. Do not send the boy out alone.</p><p><i>Signed in the space for the customer was my name.</i></p>',
      [['Put it back', resume]],
      'paper',
    )
  if (k === 'porch') {
    spawn('house', 1.64, 2.32, pi, -0.09)
    progress(0)
    save(0)
    fx('gate')
    messages()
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
            finish('release')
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
    '<p>WASD to walk. Hold Shift to hurry. Use the mouse to look or drag if the cursor is free. Arrow keys also turn and tilt. Hold Q for a closer look.</p><p>Aim the dot at an object and press E. Look down at low objects. Press M for Ma’s texts, H for a hint, F for the torch and P to pause.</p><p>CCTV uses 1–3 to switch channels and E to exit. In the wardrobe, hold Space when the visitor gets close. Progress saves at key scenes if browser storage is available.</p>',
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
      ['Restart', () => location.reload()],
    ],
  )
}
function sound() {
  set('sound', toggle() ? 'Sound off' : 'Sound on')
}
$('sound').onclick = sound
$('help').onclick = help
function messages() {
  if (area === 'yard') {
    $('dot').hidden = true
    return popup(
      'sms',
      'INBOX / 10:12 PM',
      'Ma',
      '<p>I left the gate unlocked. Check the mailbox if the Kitchen sent anything.</p><p>Go straight up the path. Take the brass key out of your pocket before you get soaked.</p>',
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
    '<p>I was twenty when we sold my grandmother’s house. Ma had broken her wrist, so I went up alone to pack the last few boxes.</p><p>The taxi driver stopped at our gate. “Your brother still working nights?”</p><p>I was an only child.</p>',
    [
      [
        'Step out of the taxi',
        () => {
          resume()
          fx('taxi')
          say(
            'He didn’t wait for me to answer.  [ W ]  Walk   ·   [ E ]  Use',
            5,
          )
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
          if (step === 5) progress(6)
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
  pursuit = []
  hunting = false
  replan = 0
  footAt = 0
  heardUntil = 0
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
  if (!focus || heat > 0) return
  let a = focus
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
  if (step === 5 && seen !== 7 && a === 'book')
    return say(
      'The monitor beside the front door had started buzzing. I had to check it first.',
    )
  if (step === 9 && (a === 'door' || a === 'second')) {
    finish(a)
    return
  }
  if (a === 'book' && [5, 6, 9].includes(step)) {
    readBook()
    return
  }
  if (a !== actions[step]) {
    say(
      {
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
      progress(1)
      say(
        'The bolt stuck, just like I remembered.\nThe kitchen was on my right as I came in.',
      )
      break
    case 1:
      progress(2)
      say('One portion. Ma had packed a whole lemon with it.')
      break
    case 2:
      heat = 3.6
      fx('heat')
      say('I waited for the first bubbles.', 3.4)
      break
    case 3:
      progress(4)
      ringAt = t + 1
      fx('plate')
      say('I was halfway through dinner when the phone rang.')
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
      timer = 9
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
  let [title, a, b] = lost
    ? [
        'He found me.',
        '“Ma said I could have my room back.”',
        step === 8
          ? 'Hold Space until the visitor steps away.'
          : 'Hide in the wardrobe before he reaches the bedroom.',
      ]
    : ending[which]
  fx(lost ? 'alarm' : 'plate')
  set(
    'eyebrow',
    lost
      ? '10:54 PM    /    BEDROOM'
      : 'ENDING    ' +
          { door: 'I', second: 'II', release: 'III' }[which] +
          ' / III',
  )
  set('desc', a + '\n\n' + b)
  $('desc').style.whiteSpace = 'pre-line'
  document.querySelector('h1').textContent = title
  set('begin', lost ? 'Retry from the bedroom' : 'Play again')
  $('begin').onclick = lost
    ? () => {
        $('menu').hidden = true
        $('hud').hidden = false
        danger()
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
    if (k === 'm' && step !== 7) messages()
    if (k === 'h') hint()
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
    if (area === 'house' && (a > 3.8 !== x > 3.8 || a < -3.8 !== x < -3.8))
      continue
    let vector = new T.Vector3(a, b, c).sub(cam.position),
      d = vector.length(),
      score = cameraDir.dot(vector.normalize())
    if (
      d > (name === 'closet' ? 2.38 : 2.12) ||
      score < (name === 'closet' ? 0.77 : 0.906)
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
  set('focus', heat > 0 ? 'Heating…' : focus ? '[ E ]  ' + label : '')
}
function hint() {
  const target = area === 'house' && step === 9 && x > 3.8 ? 'hatch' : action()
  if (area === 'cellar' && extinguished < 3)
    return say(
      'Last camera first.  ' +
        sequence.map((m) => m.toUpperCase()).join('  →  '),
      4,
    )
  if (!target) return
  if (area === 'yard' && opened && z >= 9.4 && Math.abs(x) > 0.87)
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
  say(label + '  ·  ' + msg, 2.4)
}
function move(dt) {
  let held = (k) => Number(keys.has(k))
  turn(
    (held('arrowright') - held('arrowleft')) * dt * 1.9,
    (held('arrowdown') - held('arrowup')) * dt * 1.34,
  )
  let a = held('w') - held('s'),
    b = held('d') - held('a'),
    speed = keys.has('shift') ? 3.4 : 2.02
  let d = (dt * speed) / Math.max(1, Math.hypot(a, b)),
    u = x + d * (b * Math.cos(yaw) - a * Math.sin(yaw)),
    v = z - d * (a * Math.cos(yaw) + b * Math.sin(yaw))
  let oldX = x,
    oldZ = z
  if (canWalk(u, z)) x = u
  if (canWalk(x, v)) z = v
  if (oldX !== x || oldZ !== z) {
    if (keys.has('shift') && step === 7) heardUntil = t + 0.5
    walk += dt * speed * 5
    if (t - lastStep > 1 / speed) {
      fx('step')
      lastStep = t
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
  hunting = false,
  heardUntil = 0,
  footAt = 0
function pursue(dt) {
  const p = boy.position,
    d = Math.hypot(p.x - x, p.z - z)
  if (d < 0.77) {
    finish('caught')
    return true
  }
  const sees = d < (torchOn ? 7.5 : 4.7) && clearPath(p.x, p.z, x, z, canWalk)
  const hears = t < heardUntil && d < 8.5
  if (!hunting && (sees || hears || timer > 10)) {
    hunting = true
    say(
      hears
        ? 'He heard me running.'
        : sees
          ? 'He saw me.'
          : 'The footsteps were getting closer.',
      2,
    )
  }
  if (t > footAt) {
    footAt = t + (hunting ? 0.38 : 0.69)
    const pan = Math.sin(Math.atan2(p.x - x, z - p.z) + yaw)
    fx('visitor', pan, Math.min(1, 3 / Math.max(1, d)))
  }
  if (!hunting) return false
  if (t >= replan || !pursuit.length) {
    pursuit = searchRoute(p.x, p.z, x, z, canWalk)
    replan = t + 0.36
  }
  let remaining = dt * (sees || hears ? 2.59 : 1.65)
  while (pursuit.length && remaining > 0) {
    const [a, b] = pursuit[0],
      length = Math.hypot(a - p.x, b - p.z)
    if (length < 0.001) {
      pursuit.shift()
      continue
    }
    const step = Math.min(remaining, length),
      angle = Math.atan2(a - p.x, b - p.z)
    p.x += Math.sin(angle) * step
    p.z += Math.cos(angle) * step
    boy.rotation.y = angle
    remaining -= step
    if (length <= step) pursuit.shift()
  }
  boy.visible = true
  if (Math.hypot(p.x - x, p.z - z) < 0.77) finish('caught')
  return true
}

function encounter(dt) {
  if (t > beatAt) {
    fx('heart')
    beatAt = t + 0.84
  }
  timer += dt
  if (step === 7 && pursue(dt)) return
  const route = [
    [0, 1.62, 3.78],
    [3.7, 1.62, 1.85],
    [9, -3.86, 1.85],
    [14, -6.09, 1.85],
    [18, -6.09, 1.85],
    [22, -3, 1.85],
  ]
  if (step === 8) {
    cam.position.set(-7.02, 1.52, 1.85)
    cam.rotation.set(-0.04, -pi / 2, 0, 'YXZ')

    $('breathing').hidden = timer < 11 || timer >= 18
    breath = tension(timer, breath, keys.has(' '), dt)
    set(
      'hold',
      keys.has(' ') ? 'KEEP STILL' : 'HOLD SPACE   /   HOLD YOUR BREATH',
    )
    $('noise').style.width = breath * 100 + '%'
    if (breath >= 1) {
      finish('caught')
      return
    }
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
      return
    }
    if (timer >= 14 && timer < 18)
      say('“Ma said I could have my room back.”', 3)
  }
  let i = route.findIndex(([time]) => time > timer)
  if (i < 1) return
  let [t0, x0, z0] = route[i - 1],
    [t1, x1, z1] = route[i],
    v = (timer - t0) / (t1 - t0)
  boy.visible = true
  boy.position.set(
    x0 + (x1 - x0) * v,
    0.015 * Math.cos(t * 12),
    z0 + (z1 - z0) * v,
  )
  boy.rotation.y = i === 1 ? pi : i === 5 ? pi / 2 : -pi / 2
  if (i === 4) boy.rotation.z = 0.113 * Math.sin(t * 2)
  else boy.rotation.z = 0
}
function frame(ms) {
  requestAnimationFrame(frame)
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
    if (step !== 8) move(dt)
    if (heat > 0) {
      heat -= dt
      if (heat <= 0) {
        heat = 0
        progress(3)
        fx('plate')
        say('I carried it to the table by the big window. Look down to eat.')
      }
    }
    if (step === 4 && t > ringAt) {
      fx('ring')
      ringAt = t + 3.2
    }
    if (step === 7 || step === 8) encounter(dt)
  }
  const desiredFov = mode === 'play' && keys.has('q') && step !== 8 ? 41 : 68
  if (Math.abs(cam.fov - desiredFov) > 0.01) {
    cam.fov = T.MathUtils.damp(cam.fov, desiredFov, 12, dt)
    cam.updateProjectionMatrix()
  }
  torch.intensity = torchOn ? 6 : 0
  if (mode === 'play' && area === 'yard') {
    arrived += dt
    outside.update(dt, arrived, opened, storm, false)
    renderer.render(outside.scene, cam)
    return
  }
  if (mode === 'play' && area === 'cellar') {
    below.update(t, extinguished, false)
    renderer.render(below.scene, cam)
    return
  }
  home.update(t, dt, step, heat, storm, mode === 'title')
  renderer.render(scene, cam)
}
requestAnimationFrame(frame)
