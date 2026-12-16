// A second orchestration of the existing Distant tide score. Both read the
// same notes, rests and checkpoints. No new random draws or per-note sources.
interface Graph {
  context: BaseAudioContext
  keep: <T extends AudioNode>(node: T) => T
  gain: (level: number) => GainNode
  start: <T extends AudioScheduledSourceNode>(source: T) => T
  music: AudioNode
  roomInput: AudioNode
  drift: AudioNode
  startedAt: number
}

interface Gesture {
  time: number
  length: number
  frequency: number
  amplitude: number
  spectral: number
  pan: number
  answering: boolean
  last: boolean
}

export function createDuet({ context, keep, gain, start, music, roomInput, drift, startedAt }: Graph) {
  const close = gain(0), distant = gain(0)
  close.connect(music)
  distant.connect(roomInput)
  function source(partials: number[]) {
    const oscillator = keep(context.createOscillator())
    oscillator.setPeriodicWave(context.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials)))
    drift.connect(oscillator.detune)
    return start(oscillator)
  }

  function voice() {
    const key = source([0, 1, .17, .072, .021])
    const hammer = source([0, 0, .44, .33, .15, .08, .04])
    const hum = source([0, 1, .48, .34, .25, .19, .12, .09, .06, .035])
    const body = gain(0), touch = gain(0), breath = gain(0)
    const left = keep(context.createStereoPanner()), right = keep(context.createStereoPanner())
    const send = gain(0), replySend = gain(0)
    const vowel = keep(context.createBiquadFilter())
    vowel.type = 'peaking'
    vowel.Q.value = 1.85
    vowel.gain.value = 7
    key.connect(body).connect(left)
    hammer.connect(touch).connect(left)
    left.connect(close)
    left.connect(send).connect(distant)
    hum.connect(vowel).connect(breath).connect(right)
    right.connect(close)
    right.connect(replySend).connect(distant)

    const parameters = [body.gain, touch.gain, breath.gain, send.gain, replySend.gain,
      vowel.frequency, hum.detune, key.frequency, hammer.frequency, hum.frequency, left.pan, right.pan]
    function articulate({ time, length, frequency, amplitude, spectral, pan, answering, last }: Gesture) {
      const age = time - startedAt
      // Two slow, out-of-phase changes of perspective. The same pitches
      // return with different touch, distance and emphasis on the reply.
      const near = .5 + .5 * Math.cos(age * 2 * Math.PI / 83.2)
      const pressure = .5 + .5 * Math.sin(age * 2 * Math.PI / 127.1)
      const strength = amplitude * (.68 + near * .48) * (answering ? .46 : 1)
      const swell = amplitude * (.69 + .37 * pressure) * (answering ? 1.5 : last ? .86 : 0)
      const arrival = answering ? .19 : .31
      const curve = (param: AudioParam, ...points: [number, number][]) => ({
        param, points: points.map(([fraction, value]) => ({ time: time + fraction * length, value })),
      })
      // The key loses its harder partials in the first fraction of a second.
      // On a cadence its lower octave opens like a vowel after the key decays.
      return [
        curve(key.frequency, [0, frequency]), curve(hammer.frequency, [0, frequency * 1.0018]),
        curve(hum.frequency, [0, frequency > 300 ? frequency * .5 : frequency]),
        curve(left.pan, [0, pan]), curve(right.pan, [0, Math.abs(pan) * .85]),
        curve(body.gain, [0, 0], [.045 / length, strength], [.032, strength * .61],
          [.125, strength * .28], [.3, strength * .09], [.54, 0]),
        curve(touch.gain, [0, 0], [.013 / length, strength * spectral * (.12 + .22 * near)],
          [.16 / length, strength * .042], [.53 / length, 0]),
        curve(hum.detune, [0, -16], [arrival, 3], [.62, -2], [1, 0]),
        curve(vowel.frequency, [0, 355], [arrival + .08, 530 + 255 * pressure], [.76, 445], [1, 345]),
        curve(breath.gain, [0, 0], [answering ? .025 : .087, 0], [arrival, swell],
          [.51, swell * .65], [.72, swell * .27], [1, 0]),
        curve(send.gain, [0, 1.04 - .8 * near], [.28, 1.33]),
        curve(replySend.gain, [0, .44], [.67, .88 + .65 * near], [1, 1.4]),
      ]
    }
    return { parameters, articulate }
  }

  // Attenuate the existing musical pulse before its dry and room paths.
  // Its gate and tempo still belong to Rhythm. Elapsed audio time is the
  // only session input. The contour keeps moving during rests and edits.
  const pulse = gain(0)
  const contour = keep(context.createConstantSource())
  contour.connect(pulse)
  contour.offset.setValueAtTime(-.72, startedAt)
  start(contour)
  let nextCrest = startedAt + 25
  let turn = 0
  function schedulePulse(until: number) {
    while (nextCrest < until + 70) {
      contour.offset.linearRampToValueAtTime(-.21 + .11 * Math.sin(turn * 2.3), nextCrest)
      contour.offset.linearRampToValueAtTime(-.82, nextCrest + 29 + 5 * Math.cos(turn * 1.7))
      nextCrest += 68 + 9 * Math.sin(turn * 1.4)
      turn++
    }
  }

  return { voice, close, distant, pulse, schedulePulse }
}

export type DuetVoice = ReturnType<ReturnType<typeof createDuet>['voice']>
