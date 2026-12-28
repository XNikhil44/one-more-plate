import monsoon from '../assets/monsoon.mp3'
import rain from '../assets/rain.mp3'
import impact from '../assets/impact.mp3'

// Three movements of the same original recording. Fade across cuts so
// the MP3 decoder and playback latency cannot put the drums under dialogue.
const cues = {
  dread: [0.25, 19.75, 0.51],
  rite: [21.1, 35.52, 0.68],
  chase: [37.4, 50.7, 0.92],
}
let ctx,
  bus,
  weather,
  hit,
  album,
  requested = '',
  current = null
export function atmosphere(context, output, air) {
  ctx = context
  bus = output
  weather = ctx.createBiquadFilter()
  weather.connect(air)
  function load(data, ready) {
    ctx
      .decodeAudioData(
        Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer,
      )
      .then(ready)
      .catch(() => {}) // synthesized ambience stays available
  }
  load(impact, (b) => (hit = b))
  load(monsoon, (b) => {
    // Blend the end of each movement into its opening quarter second.
    for (const [begin, end] of Object.values(cues)) {
      const count = Math.round(b.sampleRate * 0.25)
      for (let ch = 0; ch < b.numberOfChannels; ch++) {
        const pcm = b.getChannelData(ch)
        const a = Math.round(begin * b.sampleRate),
          z = Math.round(end * b.sampleRate) - count
        for (let i = 0; i < count; i++) {
          const u = i / count
          pcm[z + i] = pcm[z + i] * (1 - u) + pcm[a + i] * u
        }
      }
    }
    album = b
    score(requested)
  })
  load(rain, (b) => {
    const src = ctx.createBufferSource()
    src.buffer = b
    src.loop = true
    src.connect(weather)
    src.start()
  })
}
export function weatherFilter(area) {
  weather.frequency.setTargetAtTime(
    area === 'yard' ? 13700 : area === 'house' ? 1620 : 520,
    ctx.currentTime,
    0.24,
  )
}
export function sting() {
  if (!hit) return
  const src = ctx.createBufferSource()
  src.buffer = hit
  src.connect(bus)
  src.start()
}
export function score(name) {
  requested = name
  if (!album || current?.name === name) return
  const now = ctx.currentTime
  if (current) {
    const { level, src } = current
    level.gain.cancelScheduledValues(now)
    level.gain.setTargetAtTime(0, now, 0.18)
    src.stop(now + 1.25)
    current = null
  }
  if (!cues[name]) return
  const [begin, end, gain] = cues[name]
  const src = ctx.createBufferSource(),
    level = ctx.createGain()
  src.buffer = album
  src.loop = true
  src.loopStart = begin + 0.25
  src.loopEnd = end
  level.gain.value = 0
  src.connect(level).connect(bus)
  level.gain.setTargetAtTime(gain, now, name === 'chase' ? 0.12 : 0.78)
  src.start(now, begin)
  current = { name, src, level }
}
