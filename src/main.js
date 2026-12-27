import * as T from 'three'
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
  set('time', 'NO. 6    /    ' + times[step] + ' PM')
  set('task', tasks[step])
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
    '<p>WASD to walk. Hold Shift to hurry. Use the mouse to look or drag if the cursor is free. Arrow keys also turn and tilt.</p><p>Aim the dot at an object and press E. Look down at low objects. Press M for Ma’s texts, H for a hint, F for the torch and P to pause.</p><p>Take your time until you hear a key in the door.</p>',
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
    'NO. 6    /    ' + times[step] + ' PM',
    'Paused',
    '<p>' + tasks[step] + '</p>',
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
  progress(0)
  popup(
    'opening',
    '19 JULY 2008    /    KAIRI BEND',
    'One night at Nani’s',
    '<p>I was twenty when we sold my grandmother’s house. Ma had broken her wrist, so I went up alone to pack the last few boxes.</p><p>As I got out, the taxi driver asked if my brother still worked nights.</p><p>I was an only child.</p>',
    [['Read Ma’s texts', messages]],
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
      say('I held the handles together from inside.')
      break
  }
}
function finish(which) {
  mode = 'end'
  unlock()
  $('hud').hidden = true
  $('menu').hidden = false
  $('menu').className = 'end'
  let lost = which === 'caught'
  let [title, a, b] = lost
    ? [
        'He found me.',
        '“Ma said I could have my room back.”',
        'Hide in the wardrobe before he reaches the bedroom.',
      ]
    : ending[which]
  fx(lost ? 'alarm' : 'plate')
  set(
    'eyebrow',
    lost
      ? '10:54 PM    /    BEDROOM'
      : which === 'door'
        ? 'ENDING   I / II'
        : 'ENDING   II / II',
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
  if (e.repeat) return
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
  if (mode === 'play') pause()
}
function aim() {
  cam.getWorldDirection(cameraDir)
  let best = -1
  focus = ''
  for (const [name, [a, b, c]] of Object.entries(targets)) {
    if (name === 'second' && step < 9) continue
    if (a > 3.8 !== x > 3.8 || a < -3.8 !== x < -3.8) continue
    let vector = new T.Vector3(a, b, c).sub(cam.position),
      d = vector.length(),
      score = cameraDir.dot(vector.normalize())
    if (
      d > (name === 'closet' ? 2.38 : 2.12) ||
      score < (name === 'closet' ? 0.77 : 0.906)
    )
      continue
    score += (name === actions[step] ? 0.05 : 0) - d * 0.022
    if (score > best) {
      focus = name
      best = score
    }
  }
  let label =
    focus === actions[step]
      ? labels[step]
      : focus === 'second'
        ? 'Serve him'
        : targets[focus]?.[3]
  set('focus', heat ? 'Heating…' : focus ? '[ E ]  ' + label : '')
}
function hint() {
  const target = actions[step]
  if (!target) return
  let [a, b, c, label] = targets[target]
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
  const angle = Math.atan2(x - a, z - c) - yaw
  const dir = Math.atan2(Math.sin(angle), Math.cos(angle))
  const dist = Math.hypot(x - a, z - c)
  const tilt = Math.atan2(b - 1.58, dist) - pitch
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
          : 'Press E'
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
  if (allowed(u, z, blocks)) x = u
  if (allowed(x, v, blocks)) z = v
  if (a || b) {
    walk += dt * speed * 5
    if (t - lastStep > 1 / speed) {
      fx('step')
      lastStep = t
    }
  }
  cam.position.set(
    x,
    1.58 + 0.022 * Math.sin(walk) + 0.006 * Math.sin(t * 2),
    z,
  )
  cam.rotation.set(pitch, yaw, 0, 'YXZ')
  aim()
  torch.position.copy(cam.position)
  torch.target.position.copy(cam.position).add(cameraDir)
}
function encounter(dt) {
  if (t > beatAt) {
    fx('heart')
    beatAt = t + 0.84
  }
  timer += dt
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

    if (timer >= 22) {
      $('slats').hidden = true
      boy.visible = false
      progress(9)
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
  } else if (
    timer >= 14 ||
    Math.hypot(boy.position.x - x, boy.position.z - z) < 0.82
  ) {
    finish('caught')
    return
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
  torch.intensity = torchOn ? 6 : 0
  home.update(t, dt, step, heat, storm, mode === 'title')
  renderer.render(scene, cam)
}
requestAnimationFrame(frame)
