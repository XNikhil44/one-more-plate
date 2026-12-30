import { bazaar } from './bazaar'
import {
  newWalk,
  moveLane,
  enterFourteen,
  laneHeight,
  nearLane,
  tapCan,
} from './lane'
import { foot, fx, environment, acoustics } from './sound'

const $ = (id) => document.getElementById(id)
const goals = [
  'Walk into Bend Stores. Talk to the man at the counter.',
  'Read the drawing. Try the shutter beside the shop.',
  'Go down the steps.',
  'Talk to the man below the stairs.',
  'Look at the drawing again.',
  'Open the green door marked 14.',
]
const hints = [
  'WASD to walk. Mouse or arrow keys to look. Face the shopkeeper and press E.',
  'Press M to read the drawing. Go to the shutter on the right of the shop. Press E twice quickly, wait one second, then press E again.',
  'Go through the raised shutter and follow the amber lights down.',
  'Walk closer to the old man in the passage. Look at him and press E.',
  'Press M. Look at the names on the page.',
  'Walk to the end of the passage and press E.',
]
export function walk({
  keys,
  lock,
  unlock,
  exit,
  pause,
  begin,
  settings,
  through,
}) {
  const street = bazaar(),
    p = newWalk(),
    echoSteps = []
  let title = true,
    dialog = false,
    time = 0,
    until = 0,
    frozen = false,
    lastWidth = 0,
    lastHeight = 0,
    side = 1,
    shop = false,
    reply = 0,
    stillTime = 0,
    echoed = false
  const note = (text, n = 5) => {
    $('laneLine').textContent = text
    until = time + n
  }
  function close() {
    dialog = false
    keys.clear()
    $('laneChoice').replaceChildren()
    $('sketch').hidden = true
    $('laneChoice').hidden = true
    note('', 0)
  }
  function ask(line, choices) {
    dialog = true
    frozen = false
    p.vx = p.vz = 0
    unlock()
    keys.clear()
    note(line, Infinity)
    $('laneHint').textContent = ''
    let list = $('laneChoice')
    list.hidden = false
    list.replaceChildren()
    choices.forEach(([label, act], i) => {
      let b = document.createElement('button')
      b.textContent = i + 1 + '   ' + label
      b.onclick = () => {
        close()
        act?.()
        if (!dialog) lock()
      }
      list.append(b)
    })
  }
  function read() {
    const last = p.stage === 4
    p.read = true
    environment('rustle')
    $('sketch').src = street.map
    $('sketch').hidden = false
    ask(
      last
        ? 'Neeche chhote se N par maine ungli rakhi. Saamne chappal ki awaaz band ho gayi.'
        : 'Ghar mera tha. Par meri drawing mein neeche jaane ki seedhi nahi thi.',
      [
        [
          last ? 'Kaagaz neeche karo' : 'Fold drawing',
          () => {
            if (last) {
              p.stage = 5
              fx('gate', -0.4, 0.64)
              note(
                'Gali khaali thi. Peechhe se chappal ghaseetne ki awaaz aayi.',
              )
            }
          },
        ],
      ],
    )
  }
  function talk() {
    if (p.stage > 0)
      return note(
        'Iqbal   “Ritu upar hai. Light dekho. Usi tarah shutter pe bajaana.”',
      )
    ask('Iqbal   “Arre, Kabir! Do santre? Ek thanda, ek baahar ka?”', [
      ['Bas ek. Aaj akela hoon.', () => second('alone')],
      ['Doosra kiske liye?', () => second('who')],
    ])
  }
  function second(answer) {
    p.answer = answer
    ask(
      answer === 'alone'
        ? 'Iqbal   “Haan. Pichhli baar bhi yahi bola tha. Phir waapas aaya tha.”'
        : 'Iqbal   “Jiske daant mein dard tha. Tu dono ko thanda lene hi nahi deta tha.”',
      [
        [
          'Mujhe yaad nahi.',
          () =>
            ask(
              'Iqbal   “Yeh mere fridge pe tha. Tum dono ki drawing. Ritu ko upar se light dene bolta hoon.”',
              [
                [
                  'Take the can and drawing',
                  () => {
                    p.stage = 1
                    environment('coin')
                    note(
                      'Main paanch saal ka tha. Mujhe yaad tha, maine ye poora sheher akele banaaya tha.',
                      7,
                    )
                  },
                ],
              ],
            ),
        ],
      ],
    )
  }
  function interact() {
    switch (nearLane(p)) {
      case 'counter':
        return talk()
      case 'shutter':
        if (!p.stage) return note('Band hai. Baju waali dukaan abhi khuli hai.')
        if (!p.read) return read()
        p.taps = tapCan(p.taps, time)
        environment('tap')
        if (p.taps.length === 3) {
          p.stage = 2
          environment('rail')
          note(
            'Ritu   “Kabir, ek baar ruk ke dekh. Tere peechhe bhi koi utar raha hai.”',
            7,
          )
        } else
          note(
            p.taps.length === 2
              ? '••    Wait a second, then tap once.'
              : '•    One more, quickly.',
            3,
          )
        return
      case 'man':
        return ask('Buzurg   “Tu us raat darwaaza pakad ke kyun khada raha?”', [
          [
            'Main toh bachcha tha.',
            () =>
              ask('Buzurg   “Woh bhi.”', [
                [
                  'Aap kaun ho?',
                  () => {
                    p.stage = 4
                    note('Buzurg   “Neeche dekh. Uski likhaai pehchaanta hai?”')
                  },
                ],
              ]),
          ],
          [
            'Kaunsa darwaaza?',
            () => {
              p.stage = 4
              note(
                'Buzurg   “Wahi jiski kundi tune andar banaayi thi. Neeche dekh.”',
              )
            },
          ],
        ])
      case 'home':
        p.entry = { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch }
        keys.clear()
        $('lane').hidden = true
        environment('latch')
        environment('hinge', 0.26)
        return
      default:
        note(hints[p.stage])
    }
  }
  function key(k) {
    if (dialog) {
      if (k === 'm' && $('sketch').hidden) return
      if (['e', 'm', 'escape', 'enter', '1', '2', '3'].includes(k))
        $('laneChoice').children[k === '2' ? 1 : k === '3' ? 2 : 0]?.click()
      return
    }
    if (k === 'p' || k === 'escape') {
      keys.clear()
      pause()
      return
    }
    if (p.entry) return
    if (k === 'e') return interact()
    if (k === 'h') return note(hints[p.stage], 8)
    if (k === 'm')
      return p.stage
        ? read()
        : note(
            'Ma   “Kal chaabiyan deni hain. Nani ke ghar se bas mera dibba le aana.”',
          )
    if (k === 'q' && p.stage && !p.drink) {
      p.drink = 1
      environment('soda')
      if (!p.sipped) {
        p.sipped = true
        reply = 1.5
      }
    }
    keys.add(k)
  }
  function turn(dx, dy) {
    if (dialog || p.entry) return
    p.yaw -= dx
    p.pitch = Math.max(-1.25, Math.min(1.25, p.pitch - dy))
  }
  function update(dt) {
    time += dt
    let axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b))
    turn(
      axis('arrowright', 'arrowleft') * dt * 1.95,
      axis('arrowdown', 'arrowup') * dt * 1.3,
    )
    const d = moveLane(p, axis('d', 'a'), axis('w', 's'), keys.has('shift'), dt)
    const step = p.steps
    p.steps += d / 0.86
    p.height = laneHeight(p.z)
    p.bob = Math.sin(p.steps * Math.PI) * Math.min(1, d / Math.max(0.0001, dt))
    if (Math.floor(step) !== Math.floor(p.steps)) {
      side *= -1
      foot(shop ? 'tile' : 'stone', side * 0.16, 0.84)
      if (p.stage === 2 && p.z < -5.8) echoSteps.push(time + 0.23)
    }
    if (echoSteps.length && echoSteps[0] <= time) {
      echoSteps.shift()
      foot('wood', -0.55, 0.59, true)
    }
    if (shop !== (p.z < -3 && p.x < 0.49)) {
      shop = !shop
      acoustics(shop ? 'house' : 'yard')
      if (shop) environment('glass')
    }
    if (reply > 0 && (reply -= dt) <= 0) {
      p.echo = true
      environment('soda', -0.84)
      note('Maine ek hi can khola tha. Doosra mere peechhe khula.')
    }
    if (p.stage === 2 && !echoed && p.z < -6.2 && p.z > -9.8) {
      stillTime = d < dt * 0.12 ? stillTime + dt : 0
      if (stillTime > 0.31) {
        echoed = true
        echoSteps.push(time + 0.11, time + 0.62)
        note('Main ruk gaya. Ek jodi chappal do kadam aur chali.')
      }
    }
    if (p.stage === 2 && p.z < -9.8) {
      p.stage = 3
      fx('breath', 0.28)
      if (!echoed) {
        note('Woh saamne khade the. Phir mere peechhe kaun chal raha tha?')
        echoSteps.push(time + 0.34, time + 0.79)
      }
    }
    if (p.stage >= 2) p.lift = Math.min(1, p.lift + dt * 0.71)
    if (
      p.stage === 1 &&
      p.taps.length > 0 &&
      time - p.taps.at(-1) > (p.taps.length === 1 ? 0.74 : 3.5)
    ) {
      p.taps = []
      if (nearLane(p) === 'shutter')
        note('Phir se. Do jaldi, thoda ruk ke ek.', 2.8)
    }
    p.drink = Math.max(0, p.drink - dt * 0.86)
    if (time > until && $('laneLine').textContent)
      $('laneLine').textContent = ''
    let hint = {
      counter: 'E   Iqbal',
      shutter: !p.stage
        ? 'E   Shutter'
        : !p.read
          ? 'M   Drawing'
          : p.taps.length === 2
            ? 'E   • •    /    ○'
            : p.taps.length === 1
              ? 'E   • ○    /    ○'
              : 'E   ○ ○    /    ○',
      man: 'E   Baat karo',
      home: 'E   14 • Kairi Bend',
    }[nearLane(p)]
    if ($('laneHint').textContent !== (hint || ''))
      $('laneHint').textContent = hint || ''
    if ($('laneTask').textContent !== goals[p.stage])
      $('laneTask').textContent = goals[p.stage]
    if ($('laneKeys').dataset.step !== String(p.stage)) {
      $('laneKeys').dataset.step = p.stage
      $('laneKeys').textContent =
        (p.stage ? 'M   Drawing     Q   Sip' : 'M   SMS') +
        '     H   Hint     P   Pause'
    }
  }
  return {
    p,
    get frozen() {
      return dialog
    },
    key,
    turn,
    start() {
      title = false
      Object.assign(p, newWalk())
      begin()
      lock()
      keys.clear()
      $('menu').hidden = true
      $('lane').hidden = false
      acoustics('yard')
      fx('taxi')
      note(
        'Nani ke jaane ke baad, raat ke nau baje main bus stand ka enquiry number milaata tha.',
        6,
      )
    },
    frame(renderer, dt, t) {
      if (title) {
        p.x = -0.98
        p.z = 10.5
        p.yaw = 0.267 + 0.018 * Math.sin(t * 0.31)
        p.pitch = 0.082
      } else if (p.entry) {
        if (enterFourteen(p, dt)) {
          street.dispose()
          exit(p)
          return
        }
      } else if (!dialog) {
        let before = time
        update(dt)
        if (before < 6.2 && time >= 6.2 && !p.stage && !shop)
          note('Koi toh poochhta tha, “Kahaan jaana hai?”')
      } else {
        // Dialogue and the paper map are DOM overlays over a paused world.
        // Retain the last canvas frame unless a resize cleared its backing store.
        const canvas = renderer.domElement
        if (
          frozen &&
          canvas.width === lastWidth &&
          canvas.height === lastHeight
        )
          return
        frozen = true
        lastWidth = canvas.width
        lastHeight = canvas.height
      }
      street.render(
        renderer,
        p,
        dialog ? 0 : dt,
        title ? t : time,
        settings(),
        through,
      )
    },
    dispose: street.dispose,
  }
}
