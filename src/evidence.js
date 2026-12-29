// Rotate the brass badge, then rub the soot off the back. Keyboard
// alternatives reach the same two states without pointer precision.
export function examineBadge(popup, sound, done, original) {
  popup(
    'evidence',
    original
      ? 'KAIRI BEND PRIMARY   /   FOUND UPSTAIRS'
      : 'INSIDE THE LEDGER   /   DUPLICATE TAG',
    'A name under the soot',
    '<div class="inspect-tag"><div class="metal-tag"><div><small>KAIRI BEND PRIMARY</small><strong>CLASS II</strong><i>19 · VII · 89</i></div><div class="reverse"><small>IF THEY ASK FOR MY NAME</small><strong>NEEL</strong><i>Say yours first.</i><canvas width="480" height="192"></canvas></div></div></div><p id="instruction" aria-live="polite"></p>',
    [
      ['Turn over', () => rotate(!back)],
      ['Wipe', () => wipe()],
      ['Read the ledger', done],
    ],
    'examine',
  )
  const box = document.querySelector('.inspect-tag'),
    tag = box.firstElementChild,
    canvas = box.querySelector('canvas'),
    ctx = canvas.getContext('2d'),
    [turn, wash, read] = document.querySelectorAll('#sheet button'),
    label = document.getElementById('instruction')
  let back = false,
    clean = false,
    down = null,
    marks = new Set()
  ctx.fillStyle = '#31251b'
  ctx.fillRect(0, 0, 480, 192)
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 ? '#6d514042' : '#160d0b60'
    ctx.fillRect(
      Math.random() * 480,
      Math.random() * 192,
      Math.random() * 15,
      2,
    )
  }
  function rotate(to) {
    back = to
    tag.style.transform = 'rotateY(' + (back ? 180 : 0) + 'deg)'
    label.textContent = clean
      ? 'Two boys. One name on both receipts.'
      : back
        ? 'Rub across the brass, or choose Wipe.'
        : 'Drag sideways to turn it, or use the button.'
    wash.hidden = !back || clean
    turn.hidden = clean
    read.hidden = !clean
  }
  function wipe() {
    if (clean || !back) return
    clean = true
    canvas.style.opacity = 0
    sound('rustle')
    rotate(true)
    read.focus()
  }
  box.onpointerdown = (e) => {
    box.setPointerCapture(e.pointerId)
    down = e.clientX
  }
  box.onpointermove = (e) => {
    if (down === null || clean) return
    if (!back) {
      const amount = Math.max(-1, Math.min(1, (e.clientX - down) / 140))
      tag.style.transform = 'rotateY(' + amount * 180 + 'deg)'
      return
    }
    const r = box.getBoundingClientRect()
    const x = ((e.clientX - r.left) * 480) / r.width,
      y = ((e.clientY - r.top) * 192) / r.height
    if (x < 0 || x > 480 || y < 0 || y > 192) return
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(x, y, 42, 0, Math.PI * 2)
    ctx.fill()
    marks.add(Math.floor(x / 48) + 10 * Math.floor(y / 48))
    if (marks.size >= 8) wipe()
  }
  box.onpointerup = (e) => {
    if (!back && down !== null) rotate(Math.abs(e.clientX - down) > 58)
    down = null
  }
  box.onpointercancel = () => {
    down = null
    rotate(back)
  }
  rotate(false)
  turn.focus()
}
