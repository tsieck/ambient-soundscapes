import { expect, test } from '@playwright/test'
import type { SoundIdentity } from '../src/audio'
import { SOUND_PRESETS } from '../src/sound-presets'

const solo = {
  ...SOUND_PRESETS[0].settings, volume: 1, rain: 0, density: .5, movement: .24,
  bedLevel: 0, padLevel: 0, detailLevel: 0, textureLevel: 0, binaural: 0, pulse: 0, neural: 1,
}

test.beforeEach(async ({ page }) => {
  await page.route('**/__neural-check', route => route.fulfill({
    contentType: 'text/html', body: '<!doctype html><title>Neural render harness</title>',
  }))
  await page.goto('/__neural-check')
})

test('the solo neural layer swells quietly and varies reproducibly with seed and preset', async ({ page }) => {
  const result = await page.evaluate(async settings => {
    const url = '/src/audio.ts'
    const { createSoundscape } = await import(url) as typeof import('../src/audio')
    const rate = 12000
    const render = async (preset: SoundIdentity['preset'], seed: number) => {
      const context = new OfflineAudioContext(2, rate * 16, rate)
      const sound = createSoundscape(context, 'city', settings, context.destination, { preset, seed })
      const buffer = await context.startRendering()
      sound.stop()
      return buffer.getChannelData(0)
    }
    const original = await render('velvet', 4217)
    const difference = (other: Float32Array) => Math.sqrt(original.reduce(
      (sum, sample, i) => sum + (sample - other[i]) ** 2, 0) / original.length)
    const levels = []
    for (let i = 2 * rate; i < original.length; i += rate / 4) {
      const block = original.subarray(i, i + rate / 4)
      levels.push(Math.sqrt(block.reduce((sum, value) => sum + value ** 2, 0) / block.length))
    }
    return {
      peak: original.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0),
      loud: Math.max(...levels), quiet: Math.min(...levels),
      repeat: difference(await render('velvet', 4217)),
      seed: difference(await render('velvet', 7319)),
      preset: difference(await render('tape', 4217)),
    }
  }, solo)
  expect(result.peak).toBeLessThan(.15)
  expect(result.loud).toBeGreaterThan(.002)
  expect(result.quiet).toBeLessThan(result.loud * .25)
  expect(result.repeat).toBeLessThan(.000001)
  expect(result.seed).toBeGreaterThan(.001)
  expect(result.preset).toBeGreaterThan(.001)
})

test('live neural edits move the left and right carriers around the opening chord and fade to silence', async ({ page }) => {
  const result = await page.evaluate(async settings => {
    const url = '/src/audio.ts'
    const { createSoundscape } = await import(url) as typeof import('../src/audio')
    const rate = 12000
    const context = new OfflineAudioContext(2, rate * 34, rate)
    const initial = { ...settings, neural: 0, beatRate: 0 }
    const sound = createSoundscape(context, 'city', initial, context.destination, { preset: 'velvet', seed: 4217 })
    const edits = [context.suspend(2), context.suspend(16), context.suspend(30)]
    const rendering = context.startRendering()
    for (const [index, next] of [{ ...settings, beatRate: 0 }, { ...settings, beatRate: 1 }, initial].entries()) {
      await edits[index]
      sound.update(next)
      await context.resume()
    }
    const buffer = await rendering
    sound.stop()
    const channels = [buffer.getChannelData(0), buffer.getChannelData(1)]
    // Find an audible swell rather than assuming when the seeded pattern plays.
    const measure = (start: number, end: number) => {
      let loudest = 0, at = start * rate
      for (let i = start * rate; i < end * rate; i += rate) {
        const power = channels[0].subarray(i, i + rate).reduce((sum, sample) => sum + sample ** 2, 0)
        if (power > loudest) { loudest = power; at = i }
      }
      return channels.map(samples => {
        const crossings = []
        for (let i = at + 1; i < at + rate; i++) {
          if (samples[i - 1] <= 0 && samples[i] > 0) {
            crossings.push(i - 1 - samples[i - 1] / (samples[i] - samples[i - 1]))
          }
        }
        return (crossings.length - 1) * rate / (crossings.at(-1)! - crossings[0])
      })
    }
    const peak = (samples: Float32Array) => samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0)
    const quiet = channels.map(samples => Math.max(peak(samples.subarray(0, rate)), peak(samples.subarray(33 * rate))))
    return { quiet, slow: measure(4, 16), fast: measure(18, 30) }
  }, solo)
  expect(Math.max(...result.quiet)).toBeLessThan(.000001)
  for (const [[left, right], separation] of [[result.slow, 2], [result.fast, 12]] as const) {
    expect(right - left).toBeCloseTo(separation, 1)
    // Velvet room seed 4217 opens on A-flat major. Allow octave displacement.
    const midi = 69 + 12 * Math.log2((left + right) / (2 * 440))
    expect(midi).toBeCloseTo(Math.round(midi), 1)
    expect([8, 0, 3]).toContain(Math.round(midi) % 12)
  }
})

test('neural is opt-in and returning to zero preserves the next seeded phrases', async ({ page }) => {
  expect(SOUND_PRESETS.every(preset => preset.settings.neural === 0)).toBe(true)
  const result = await page.evaluate(async settings => {
    const url = '/src/audio.ts'
    const { createSoundscape } = await import(url) as typeof import('../src/audio')
    const rate = 12000
    const render = async (edit: boolean) => {
      const context = new OfflineAudioContext(2, rate * 60, rate)
      const sound = createSoundscape(context, 'city', settings, context.destination, { preset: 'velvet', seed: 4217 })
      const stops = [context.suspend(2), context.suspend(14)]
      const rendering = context.startRendering()
      for (const [index, stop] of stops.entries()) {
        await stop
        if (edit) sound.update(index === 0 ? { ...settings, neural: 1 } : settings)
        await context.resume()
      }
      const buffer = await rendering
      sound.stop()
      return buffer.getChannelData(0)
    }
    const baseline = await render(false), edited = await render(true)
    const difference = (start: number, end: number) => {
      let power = 0
      for (let i = start * rate; i < end * rate; i++) power += (baseline[i] - edited[i]) ** 2
      return Math.sqrt(power / ((end - start) * rate))
    }
    return { active: difference(4, 14), later: difference(28, 60) }
  }, { ...SOUND_PRESETS[0].settings, movement: 1, volume: .8, rain: 0 })
  expect(result.active).toBeGreaterThan(.0005)
  expect(result.later).toBeLessThan(.000001)
})
