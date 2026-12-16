import { expect, test } from '@playwright/test'
import { SOUND_PRESETS } from '../src/sound-presets'

const tide = { ...SOUND_PRESETS.find(p => p.id === 'tide')!.settings, rain: .06, bounce: 0 }

test('six minutes of Duet vary without hard loops or silent windows, including after replanning', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('/')
  const result = await page.evaluate(async settings => {
    const path = '/src/audio.ts'
    const { createSoundscape } = await import(path) as typeof import('../src/audio')
    const rate = 12000
    const limits = { ...settings, volume: 1, rain: 1, movement: 1, space: 1, drift: 1, warmth: 1,
      density: 1, tension: 1, detailLevel: 1, padLevel: 1, bedLevel: 1, textureLevel: 1,
      pulse: 1, tempo: 1, bounce: 1, neural: 1, binaural: 1 }
    const render = async (seed: number, seconds: number, stress: boolean) => {
      const context = new OfflineAudioContext(2, rate * seconds, rate)
      const initial = stress ? { ...limits, darkness: seed === 4217 ? 0 : 1 } : { ...settings, rain: 0 }
      const scene = createSoundscape(context, 'coast', initial, context.destination, { preset: 'tide', seed })
      const edit = context.suspend(11).then(async () => {
        scene.update({ ...initial, movement: .12, density: .67, tension: .9 })
        scene.update(initial)
        await context.resume()
      })
      const data = await context.startRendering()
      await edit
      scene.stop()
      let peak = 0, minRms = Infinity
      const blocks = []
      for (let second = 5; second < seconds; second += 5) {
        const a = data.getChannelData(0), b = data.getChannelData(1)
        const rms = []
        for (let slice = 0; slice < 50; slice++) {
          let sum = 0
          const start = second * rate + slice * rate / 10
          for (let i = start; i < start + rate / 10; i++) {
            peak = Math.max(peak, Math.abs(a[i]), Math.abs(b[i]))
            sum += a[i] ** 2 + b[i] ** 2
          }
          rms.push(Math.sqrt(sum / (rate / 5)))
        }
        minRms = Math.min(minRms, ...rms)
        blocks.push(rms)
      }
      // Compare aligned five-second envelopes, excluding weather noise from
      // the long render. A short PCM loop can sound identical across blocks.
      let closest = Infinity
      blocks.forEach((block, i) => {
        for (const earlier of blocks.slice(0, i)) {
          const difference = block.reduce((sum, x, j) => sum + (x - earlier[j]) ** 2, 0)
          closest = Math.min(closest, Math.sqrt(difference / block.length))
        }
      })
      return { seed, peak, minRms, closest, blocks: blocks.length }
    }
    return [await render(4217, 360, false), await render(4217, 40, true), await render(8127, 40, true)]
  }, tide)
  console.log('Duet long and extreme mixes', result)
  for (const mix of result) {
    expect(mix.peak).toBeLessThan(.95)
    expect(mix.minRms).toBeGreaterThan(.0001)
    expect(mix.closest).toBeGreaterThan(.0001)
  }
})

test('live changes are smooth, audible and reversible while both clocks continue', async ({ page }) => {
  await page.goto('/')
  const results = await page.evaluate(async settings => {
    const path = '/src/audio.ts'
    const { createSoundscape } = await import(path) as typeof import('../src/audio')
    const rate = 16000
    const render = async (switching: boolean) => {
      const context = new OfflineAudioContext(2, rate * 45, rate)
      const sound = createSoundscape(context, 'coast', settings, context.destination,
        { preset: 'tide', seed: 4217, arrangement: 'original' })
      const changes: [number, () => void][] = [
        [3, () => sound.setDuet(true)],
        [8, () => sound.update({ ...settings, pulse: .5 })],
        [13, () => sound.setDuet(false)], [13.22, () => sound.setDuet(true)],
        [17, () => sound.update(settings)], [19, () => sound.setDuet(false)],
      ]
      const pending = switching ? changes.map(async ([time, edit]) => {
        await context.suspend(time)
        edit()
        await context.resume()
      }) : []
      const data = await context.startRendering()
      await Promise.all(pending)
      sound.stop()
      return [data.getChannelData(0), data.getChannelData(1)]
    }
    const before = await render(false), after = await render(true)
    const window = (from: number, to: number) => {
      let power = 0, peak = 0, step = 0
      after.forEach((samples, c) => {
        for (let i = from * rate; i < to * rate; i++) {
          power += (samples[i] - before[c][i]) ** 2
          peak = Math.max(peak, Math.abs(samples[i]))
          step = Math.max(step, Math.abs(samples[i] - (samples[i - 1] ?? 0)))
        }
      })
      return { peak, step, difference: Math.sqrt(power / (2 * rate * (to - from))) }
    }
    return { start: window(0, 3), playing: window(5, 19), end: window(34, 45), full: window(0, 45) }
  }, tide)
  console.log('Duet transitions', results)
  expect(results.start.difference).toBeLessThan(.000001)
  expect(results.playing.difference).toBeGreaterThan(.001)
  expect(results.end.difference).toBeLessThan(.00001)
  expect(results.full.peak).toBeLessThan(.9)
  expect(results.full.step).toBeLessThan(.055)
})

test('session pulse rises, recedes, and returns without restarting the accompaniment', async ({ page }) => {
  await page.goto('/')
  const levels = await page.evaluate(async settings => {
    const path = '/src/audio.ts'
    const { createSoundscape } = await import(path) as typeof import('../src/audio')
    const rate = 12000
    const context = new OfflineAudioContext(2, rate * 105, rate)
    const sound = createSoundscape(context, 'coast', {
      ...settings, pulse: .5, space: 0, rain: 0, bedLevel: 0, padLevel: 0, detailLevel: 0, textureLevel: 0,
    }, context.destination, { preset: 'tide', seed: 4217 })
    const data = (await context.startRendering()).getChannelData(0)
    sound.stop()
    return [3, 23, 57, 91].map(sec => {
      let energy = 0
      for (let i = sec * rate; i < (sec + 4) * rate; i++) energy += data[i] ** 2
      return Math.sqrt(energy / (4 * rate))
    })
  }, tide)
  console.log('Isolated pulse RMS', levels)
  expect(levels[1]).toBeGreaterThan(levels[0] * 1.3)
  expect(levels[2]).toBeGreaterThan(0)
  expect(Math.min(levels[1], levels[3])).toBeGreaterThan(levels[2] * 2)
})
