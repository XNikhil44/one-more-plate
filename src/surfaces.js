import * as T from 'three'
let seed = 3102
export const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
export function draw(fn, w = 512, h = w) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const c = cv.getContext('2d', { willReadFrequently: true })
  fn(c, w, h)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
const tau = Math.PI * 2
function noise(c, d = 28) {
  let { width: w, height: h } = c.canvas,
    im = c.getImageData(0, 0, w, h)
  for (let i = 0; i < im.data.length; i += 4) {
    let a = (random() - 0.5) * d
    for (let j = 0; j < 3; j++) im.data[i + j] += a
  }
  c.putImageData(im, 0, 0)
}
function disk(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}
export function timber(floor = false) {
  return draw((c) => {
    c.fillStyle = '#36231d'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 8; i++) {
      let y = i * 64
      c.fillStyle = ['#80523a', '#734632', '#70412f', '#8f5a3d'][
        Math.floor(random() * 4)
      ]
      c.fillRect(0, y, 512, floor ? 62 : 64)
      for (let k = 0; k < 160; k++) {
        let a = random() * 512,
          b = y + random() * 62
        c.strokeStyle = random() > 0.6 ? '#ffd39021' : '#170a0442'
        c.lineWidth = random() * 1.4
        c.beginPath()
        c.moveTo(a - 140, b)
        c.bezierCurveTo(a, b - 5, a, b + 4, a + random() * 210, b)
        c.stroke()
      }
      if (floor) {
        c.fillStyle = '#241817'
        let a = random() * 500
        c.fillRect(a, y, 2, 63)
        disk(c, a + 7, y + 9, 1.8, '#150e0c')
        disk(c, a + 7, y + 51, 1.8, '#150e0c')
      }
    }
    noise(c, 32)
  })
}
export const paper = draw((c) => {
  c.fillStyle = '#afa18a'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 1200; i++) {
    disk(c, random() * 512, random() * 512, random() * 23, '#48230009')
  }
  for (let x = 0; x <= 512; x += 64)
    for (let y = 0; y <= 512; y += 128) {
      c.save()
      c.translate(x, y + (x % 128))
      for (let sign of [-1, 1]) {
        c.scale(-1, 1)
        c.beginPath()
        c.moveTo(0, -57)
        c.bezierCurveTo(0, -38, 58, -12, 0, 48)
        c.bezierCurveTo(46, -10, 0, -37, 0, -57)
        c.fillStyle = '#66534285'
        c.fill()
        for (let i = 0; i < 4; i++) {
          c.beginPath()
          c.ellipse(6, i * 9 - 16, 3, 10, 0.6, 0, tau)
          c.fill()
        }
      }
      disk(c, 0, 27, 3, '#774531')
      c.restore()
    }
  noise(c, 44)
})
export const tile = draw((c) => {
  c.fillStyle = '#574f46'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      c.fillStyle = (i + j) % 2 ? '#687877' : '#d6cfaf'
      c.fillRect(i * 64, j * 64, 61, 61)
    }
  noise(c)
})
export const rug = draw((c) => {
  c.fillStyle = '#73261d'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 9; i++) {
    let s = i * 6
    c.strokeStyle = ['#dab176', '#241d23', '#993f2b'][i % 3]
    c.lineWidth = i === 4 ? 9 : 3
    c.strokeRect(s, s, 512 - s * 2, 512 - s * 2)
  }
  function lozenge(x, y, r, col) {
    c.beginPath()
    c.moveTo(x - r, y)
    c.lineTo(x, y - r)
    c.lineTo(x + r, y)
    c.lineTo(x, y + r)
    c.fillStyle = col
    c.fill()
  }
  for (let x = 64; x < 470; x += 24)
    for (let y = 64; y < 470; y += 24) {
      lozenge(x, y, 8, '#bd8144')
      lozenge(x, y, 5, '#38222a')
    }
  for (let i = 0; i < 14; i++) {
    let s = 189 - i * 13
    lozenge(256, 256, s, ['#271f28', '#dbaa73', '#7a2924', '#3e2026'][i % 4])
    for (let j = -4; j <= 4; j++) {
      for (let k of [-1, 1])
        lozenge(
          256 + (j * s) / 5,
          256 + k * (s - (Math.abs(j) * s) / 5),
          6,
          '#d8965d',
        )
    }
  }
  noise(c, 62)
})
export function view(night = false, aspect = 1) {
  return draw((c) => {
    let g = c.createLinearGradient(0, 0, 0, 512)
    g.addColorStop(0, night ? '#142333' : '#6e5546')
    g.addColorStop(0.6, night ? '#7898ab' : '#f8c586')
    g.addColorStop(1, '#524436')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    c.save()
    c.translate(330, 180)
    c.scale(1 / aspect, 1)
    disk(c, 0, 0, 40, night ? '#b7ccda' : '#ffe0a6')
    c.restore()
    for (let n = 0; n < 4; n++) {
      c.fillStyle = (
        night
          ? ['#42576a', '#263a49', '#1a2834', '#0c1922']
          : ['#ad815d', '#80604d', '#463432', '#251c20']
      )[n]
      let offset = random() * 4
      for (let i = 0; i < 512; i++) {
        let y =
          240 +
          n * 56 +
          35 * Math.sin(i * 0.013 + offset) +
          18 * Math.sin(i * 0.023 + offset) +
          random() * 6
        c.fillRect(i, y, 1, 512 - y)
        if (i % 11 === 0 && n > 0) {
          let h = 15 + random() * n * n * 22
          for (let j = 0; j < 10; j++) {
            let a = y - h + h * j * 0.08,
              b = h * (j + 1) * 0.016
            c.beginPath()
            c.moveTo(i, a)
            c.lineTo(i - b, a + h * 0.27)
            c.lineTo(i, a + h * 0.22)
            c.lineTo(i + b, a + h * 0.27)
            c.fill()
          }
        }
      }
    }
    for (let i = 0; i < 14; i++)
      disk(
        c,
        295 + random() * 110,
        340 + random() * 24,
        random() * 2,
        '#efbe7c',
      )
    if (night) {
      for (let i = 0; i < 2500; i++) {
        let x = random() * 512,
          y = random() * 512
        disk(c, x, y, random() * 2, '#b8d2df44')
        c.fillStyle = '#b8d2df24'
        c.fillRect(x, y, 1, random() * 12)
      }
    }
    noise(c, night ? 14 : 32)
  })
}
export const blur = draw((c) => {
  let g = c.createRadialGradient(256, 256, 0, 256, 256, 256)
  for (let [x, a] of [
    [0, 1],
    [0.25, 0.65],
    [0.6, 0.18],
    [1, 0],
  ])
    g.addColorStop(x, 'rgba(255,255,255,' + a + ')')
  c.fillStyle = g
  c.fillRect(0, 0, 512, 512)
})
export const clockFace = draw((c) => {
  disk(c, 256, 256, 252, '#e0c794')
  c.fillStyle = '#22140e'
  c.textAlign = 'center'
  c.font = '52px Georgia'
  for (let i = 1; i <= 12; i++)
    c.fillText(
      i,
      256 + 197 * Math.sin((i * tau) / 12),
      275 - 197 * Math.cos((i * tau) / 12),
    )
  c.lineWidth = 12
  c.beginPath()
  c.moveTo(149, 200)
  c.lineTo(256, 256)
  c.lineTo(372, 128)
  c.stroke()
  noise(c)
})
