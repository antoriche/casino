let ctx: AudioContext | null = null
let muted = false

try {
  muted = localStorage.getItem('dgd-muted') === '1'
} catch {
  muted = false
}

function audio(): AudioContext | null {
  if (muted) return null
  if (!ctx) {
    try {
      ctx = new AudioContext()
    } catch {
      return null
    }
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, duration: number, type: OscillatorType, gain = 0.08, delay = 0) {
  const ac = audio()
  if (!ac) return
  const osc = ac.createOscillator()
  const amp = ac.createGain()
  const start = ac.currentTime + delay
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  amp.gain.setValueAtTime(gain, start)
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(amp)
  amp.connect(ac.destination)
  osc.start(start)
  osc.stop(start + duration)
}

export const sfx = {
  isMuted() {
    return muted
  },
  setMuted(value: boolean) {
    muted = value
    try {
      localStorage.setItem('dgd-muted', value ? '1' : '0')
    } catch {
      /* storage unavailable */
    }
  },
  click() {
    tone(440, 0.06, 'square', 0.05)
  },
  reelStop() {
    tone(220, 0.08, 'triangle', 0.06)
  },
  win() {
    tone(523, 0.12, 'triangle', 0.07)
    tone(659, 0.12, 'triangle', 0.07, 0.09)
    tone(784, 0.2, 'triangle', 0.07, 0.18)
  },
  bigWin() {
    ;[523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.08, i * 0.1))
  },
  lose() {
    tone(330, 0.15, 'sawtooth', 0.05)
    tone(220, 0.25, 'sawtooth', 0.05, 0.12)
  },
  coin() {
    tone(1319, 0.08, 'square', 0.05)
    tone(1760, 0.1, 'square', 0.05, 0.06)
  }
}
