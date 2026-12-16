# Stillroom

**An unfolding ambient instrument for the browser.**

[Listen to Stillroom](https://tsieck.github.io/ambient-soundscapes/)

Stillroom composes gentle, evolving music as you listen: warm foundations, slow
harmonies, recurring figures, and shifting air. Choose a sound, find a variation,
and shape it into somewhere you want to stay. Keep it floating, introduce a soft
pulse, or give it a little bounce.

The project explores the qualities that make long ambient listening compelling:
recognizable material, patient change, space between gestures, and detail that
rewards attention without constantly asking for it. Its musical direction draws
on research into Brian Eno's generative systems and the work of Sarah Davachi,
Pauline Oliveros, and Steve Roach. A cinematic family also explores the expressive
synth brass and spacious electronic color associated with Vangelis. The
implementation is an original instrument, with its own authored palettes and
composition rules.

No installation or account is needed. Sound is synthesized on your device using
Web Audio. The interface pairs the instrument with five illustrated landscapes
and keeps the deeper controls within reach.

## Start listening

1. Open [Stillroom](https://tsieck.github.io/ambient-soundscapes/) and choose a
   preset from the **15 presets** selector above its name. The arrows on either
   side of the title step through the presets.
2. Select **Play** between the two waves. Playback starts only after your
   interaction. The waves respond to the sound as the composition unfolds.
3. Adjust **Warmth**, **Darkness**, **Movement**, and **Rain**. Give each sound
   time to develop: its phrases and color changes unfold over different timescales.
4. Try **New variation** to explore another composition within that preset.
   **Previous variation** returns to a recent discovery.
5. Open **Synth** for the layer mixer, harmony, space, rhythm, and headphone
   controls. Choose **Save place** when you find a combination you like.

**Tape afternoon** is a useful starting point for warm, articulated listening;
**Open horizon** emphasizes spacious harmony. For a more buoyant combination,
try **Tape afternoon → Bounce**.

**Distant tide** starts in **Duet**, where soft keys trade phrases with a
synthesized voice. Choose **Original** for long bowed swells. You can switch
mid-phrase without restarting the music. Try **Pulse** in Duet to hear a
gentle beat rise and recede over the course of the performance.

**Midnight sea** offers a deeper, quieter take on long swells.
**Neon skyline** pairs expressive brass with distant glass
notes for a darker cinematic atmosphere; **Last light** brings that brass into
warmer harmony with soft electric keys.

For something intimate and a little whimsical, try **Paper lanterns**: soft,
piano-like keys tracing small melodies against a warm backdrop. **Daydream**
answers with rounded bell notes, gently wavering pads, and lilting figures.

Use the landscape thumbnails to switch between **Rainy city**, **Faded
afternoon**, **Violet coast**, **Northern lights**, and **Painted canyon**.
The same composition keeps playing. Hover or focus a thumbnail to see its name.

For a first listen with stereo headphones, try [Pale aurora with Neural beats](#try-pale-aurora-with-neural-beats).

**Just listen** hides the mixer and leaves a small player. During playback,
the remaining controls fade away after a few seconds. Move the pointer, tap
the landscape or press Tab to reveal them. Choose **Show controls** or press
Escape to return to the mixer. Space toggles playback outside dialogs and
interactive controls. The weather and waveform respect reduced motion.

## Fifteen sound palettes

Each preset selects an instrument architecture, harmonic vocabulary, motif, and
starting mix. Variations explore a bounded range around that identity. The table
describes the authored starting points; your settings can take them elsewhere.

| Preset | Instruments | Starting character |
| --- | --- | --- |
| **Velvet room** | Subtractive pads and rounded plucks | Warm, softly filtered chords; restrained detail and motion. |
| **Tape afternoon** | Subtractive pads and electric keys | Mellow, prominent keys with pronounced tuning drift and a relatively close room. |
| **Glass garden** | Organ-like pads and FM keys | Bright, sparse glass tones with little pitch drift and a long, open space. |
| **Quiet orbit** | Organ pads and low-ratio FM detail | Dark, bass-led harmony, sparse detail, and deep reverberation. |
| **Slow bloom** | Bowed pads and bowed detail | Dense, warm chord layers with gradual attacks and more internal motion. |
| **Open horizon** | Organ pads and soft plucks | Open intervals, restrained harmonic tension, and plenty of space around sustained tones. |
| **Ember glow** | Subtractive pads and rounded plucks | Low, resonant warmth with slow motion and a strong foundation. |
| **Distant tide** | Bowed pads with two arrangements | Duet pairs soft keys with a voice-like reply. Original keeps the bowed details. |
| **Morning mist** | Organ pads and bowed detail | Sparse pitched material within a prominent, diffuse texture layer. |
| **Pale aurora** | FM pads and FM detail | Cool upper tones, richer harmonic color, and an active, spacious mix. |
| **Neon skyline** | Expressive synth brass and FM bells | Deep bass, broad brass swells, distant glass notes, and darker harmonic color. |
| **Midnight sea** | Bowed pads and rounded plucks | A deeper, more spacious relative of Distant tide, with sparse detail and a moving texture bed. |
| **Last light** | Expressive synth brass and electric keys | Warm, wistful brass harmony with soft keys and gentle motion. |
| **Paper lanterns** | Soft piano-like keys and warm pads | Intimate, prominent keys, small recurring melodies, and a quiet sustained backdrop. |
| **Daydream** | Rounded bell keys and wavering pads | Light, lilting melodic figures with a warm music-box character and gentle motion. |

The palettes are defined in [sound-presets.ts](src/sound-presets.ts) and
[audio.ts](src/audio.ts). All begin with the optional pulse and both headphone layers
off. When you switch presets or generate variations, your current volume, rain,
rhythm, and headphone settings stay in place.

## Shape the sound

### Main controls

| Control | What it changes |
| --- | --- |
| **Warmth** | The weight and warmth of the lower sound. |
| **Darkness** | The overall brightness, from lighter upper detail to a deeper, filtered tone. |
| **Movement** | Slow musical and timbral motion, including the depth of individual voices' color changes. |
| **Rain** | The level of procedural rain and the intensity of the weather. Northern lights shows falling snow. |
| **Master volume** | The complete output: music, rain, pulse, and headphone tones. The speaker button mutes and restores the previous level. |

### Inside the synth

The four layers have independent levels, so you can pare the instrument down to
a foundation, foreground the keys, or listen to the shifting texture by itself.

| Layer | Musical role |
| --- | --- |
| **Foundation** | Low tones, pedal notes, and occasional fifths that anchor the composition. |
| **Chords** | Overlapping harmonies with slow entries, sustained common tones, and changing internal color. |
| **Details** | Short recurring figures, passing tones, and quiet replies with intentional rests. |
| **Texture** | Three overlapping clouds of resonant noise, shaped into moving bands of sound. |

| Control | What it changes |
| --- | --- |
| **Space** | How much new sound enters the room and echo. Different layers retain their own sense of distance. |
| **Density** | The activity of the arrangement, including the voices and passing notes that enter. |
| **Drift** | Gentle pitch variation, detuning, and tape-like instability. |
| **Harmony** | Chord color, from simpler open intervals toward richer extensions. |

**Reset** restores the selected preset's original synth settings while keeping
volume and rain. This also turns off its optional pulse and headphone layers.

### How the beats work

Stillroom gives you a musical rhythm and two optional headphone layers.
You can use any of them with all 15 presets. Both headphone layers start off.

| Control | What you hear |
| --- | --- |
| **Floating** | The music unfolds without a regular pulse. Any headphone layers you’ve enabled keep playing. |
| **Pulse** | Soft, evenly spaced notes mark the beat in the key of the piece. |
| **Bounce** | Quieter notes answer between beats, with a little swing. |
| **Neural beats** | Gentle swells trace the preset’s melodic pattern using notes from the current chord. The starting note and accents vary as the piece develops. |
| **Headphone beat** | A steady pair of tones stays centered on the home note of the key as the chords change. |

Open **Synth → Rhythm** to adjust **Pulse amount**, **Pace** (48–108 beats
per minute), and **Bounce**. The groove can move quickly while the chords
still change slowly.

### What a binaural beat sounds like

With stereo headphones, each ear hears a slightly different tone. For example,
when Neural beats picks an A at 220 Hz, the left ear might hear **217 Hz** and
the right ear **223 Hz**. The 6 Hz difference can sound like a gentle flutter
six times a second.

**Beat rate** sets that difference for both headphone layers, from 2 to 12 Hz.
It starts at 6 Hz. **Movement** controls a slower change you can hear in
Neural beats. Each note swells and fades over roughly five to nine seconds.
Raise Movement to bring the swells closer together in upcoming phrases.

You may recognize parts of this range from EEG terminology. Roughly 2–4 Hz
falls in the delta band, 4–8 Hz in theta, and 8–12 Hz in alpha. These labels
describe frequency ranges. Choosing a rate doesn’t mean your brain activity
will follow it. Evidence for reliable effects on sleep, focus, or relaxation
is inconclusive. See the [research notes](docs/rhythm-spatial-research.md).

### Try Pale aurora with Neural beats

1. Put on stereo headphones. Choose **Northern lights** and the **Pale aurora** preset.
2. Select **Floating**, set **Movement** to **30%**, and start playback.
3. Turn on **Neural beats** in the mixer. The first click sets it to 45%.
4. In **Synth → Headphones**, lower **Neural beats** to **35%**, set **Beat rate**
   to **6 Hz**, and leave **Headphone beat** off.

Listen for the flutter inside each slow swell. After a few phrases, toggle
**Neural beats** off and back on to hear what it adds while the music continues.

## Variations, continuity, and saved places

A variation is a recipe: a preset, a 32-bit seed, and a set of controls. The seed
determines musical choices within the selected palette. The same recipe and
engine version reproduce the planned composition; new engine versions can
change its sound. The hexadecimal variation identifier appears inside the synth.

**New variation** changes the seed and explores settings near the preset's
character. The previous-variation button keeps up to eight earlier places during
the current visit. Restoring one brings back its preset, seed, landscape, and
other settings, while preserving the current master volume.

Ordinary adjustments keep the performance running. Tone, layer levels, effects,
and volume blend smoothly. Changes to the musical arrangement enter at the next
phrase boundary, with existing notes allowed to complete their envelopes. Pace
and bounce changes enter at the next usable beat. Switching the landscape keeps
the musical identity; a new preset or variation crossfades to a new composition.

Pause fades the sound down, releases the performance, and suspends the audio
context. Listening again starts the recipe from its opening. A saved place
likewise stores the recipe, rather than a recording or a position on a timeline.

**Saved places** remember the Distant tide arrangement. Places saved before
Duet keep the Original sound. New variations keep the selected arrangement.

Saved places retain the preset, seed, complete settings, and landscape in
this browser. You can name and delete them, with room for 50 places. The current
configuration is also remembered between visits. Saves from the earlier
two-atmosphere prototype are validated and migrated; missing newer controls
receive defaults, with pulse and headphone tones off.

## How the music develops

The score balances recurring material with change at several scales:

- **A shared harmonic world.** Foundation, chords, and details work within a
  seeded scale and palette. Voice leading favors connected chord movement;
  common tones can continue across harmonic boundaries.
- **Patient harmonic regions.** Harmony can dwell while the arrangement changes
  around it. Pedal tones and staggered entries provide continuity.
- **Independent melodic strands.** Figures recur on their own long cycles,
  retaining recognizable contours. Foreground reservations let an answering
  figure wait or leave a rest when another gesture needs space.
- **Chapters.** Groups of phrases adjust register, tone, and layer activity,
  making room for both fuller passages and periods of relative quiet.
- **Color inside held notes.** Each pad and texture voice has an independent,
  seeded slow cycle. Overtones, filter color, FM depth, or resonant bandwidth
  evolve while the note continues. These cycles carry on across note boundaries
  and live edits.
- **Recognizable placement.** Melodic strands keep a home position in stereo,
  with restrained variation around it, while layer-specific room sends create
  foreground and background depth.

The design aims for music that remains interesting over time without treating
every moment as a new event. Listening judgment remains part of development;
determinism and signal measurements alone cannot establish musical quality.

## Sound engine

The engine uses native Web Audio oscillators, envelopes, filters, panners, delay,
and convolution. Seventeen pitched ambient voice slots are reused: four for
foundation, eight for chords, and five for details. Three resonant-noise voices
form the texture pool. The pulse has six reusable voices. Each headphone layer
uses two separately routed sine oscillators.

On Distant tide, each detail slot also drives a [soft key and a synthesized
vowel](src/duet.ts). Both arrangements follow the same seeded notes and rests.
The switch blends their levels, leaving the ongoing reverb tail intact.
Duet shapes the level of Pulse and Bounce over elapsed playback time. Both
headphone layers remain independent of that change.

Subtractive, expressive brass, organ-like, bowed-envelope, soft-key, electric-key,
and two-operator FM architectures give the presets different articulation and
spectra. Paper lanterns separates a brief, bright strike from a rounder, decaying
body. The two whimsical palettes use shorter melodic figures with a gentle lilt
and deliberate rests, independent of the optional rhythm layer. Eleven slow
oscillators provide independent color movement for the sustained pad and texture
voices. Their random sequence is separate from composition and weather, so
adding or adjusting this behavior does not consume musical random decisions.

Rain is generated from noise and many quiet resonant droplets. Its long buffers
are built locally and looped; the musical composition is scheduled independently.
No prerecorded song or streamed audio is required.

```text
Foundation / Chords / Details / Texture / Pulse
  ├─ direct tone shaping ──────────────────────────┐
  └─ layer-specific room feeds → Space → reverb ───┤
Details → Space-controlled send → filtered echo ───┤
Procedural rain ──────────────────────────────────┤
Steady and generative headphone tones ────────────┤
                                                  ↓
                           subsonic filter → compressor → volume → output
```

The foundation and pulse feed less of the room, chords sit deeper, and texture
feeds more. The room's fixed, deterministic 5.7-second stereo response combines
asymmetric early reflections with a diffuse tail. Its upper-frequency component
decays faster than its lower body, so the room softens as it fades. Construction
happens once per audio context; live controls do not rebuild the impulse.

Space changes the sends into reverb and echo. The dry level, effect returns, and
delay feedback remain fixed, preserving already-decaying tails during an edit.
Unchanged control values leave existing smoothing ramps alone.

Musical events are scheduled against the audio clock. Live playback maintains a
30-minute lookahead and refreshes it every 20 seconds. Phrase checkpoints retain
the random state, strand reservations, and other composition state needed to
replan future material while preserving the current performance. Preset changes
reuse cached buffers and allow at most two scene graphs during a crossfade.

This approach accommodates ordinary background timer throttling. Device sleep,
mobile screen locking, and browser audio policies can still suspend the audio
context. Uninterrupted lock-screen playback is not guaranteed. The automated
browser tests run in Chromium; mobile viewport checks are separate from physical
phone audio testing.

## Research and artwork

The research notes distinguish source findings, authored implementation choices,
and listening criteria:

| Notes | Focus |
| --- | --- |
| [Ambient composition](docs/ambient-research.md) | Eno, generative systems, independent layers, harmonic patience, and musical continuity. |
| [Ambient depth](docs/ambient-depth-research.md) | Davachi, Oliveros, and Roach; sustained tone, attentive listening, ensemble interaction, and timbral motion. |
| [Rhythm and headphone beats](docs/rhythm-spatial-research.md) | Groove, selective syncopation, separate binaural routing, and audio-clock scheduling. |
| [Spatial depth](docs/spatial-depth-research.md) | Early reflections, frequency-dependent decay, and the room implementation. |
| [Cinematic presets](docs/cinematic-presets-research.md) | Expressive synth brass, spacious electronic orchestration, and three complementary palettes. |
| [Whimsical presets](docs/whimsical-presets-research.md) | Intimate keys, rounded bells, and small melodic figures with room to breathe. |
| [Background artwork](docs/background-art.md) | Illustrated landscapes, composition notes and local asset paths. |

The landscapes are generated scenes, with interface animation layered over local
JPEG assets. They depict imagined places rather than documented locations.

## Data and privacy

The application has no account system, backend database, analytics, tracking, or
external API integrations. JavaScript, fonts, icons, and artwork are served as
part of the site; audio synthesis and save handling run locally in the browser.
Loading the hosted site still makes the normal requests needed to retrieve its
files from GitHub Pages.

Current settings and saved places use `localStorage`. They stay with the current
browser and site origin; there is no cloud synchronization or built-in export.
Clearing site data removes them. If storage is unavailable, the interface explains
the limitation and lets you continue listening for the current visit. Local
development and the public site have separate saved-place libraries.

## Develop locally

Requires Node.js **22.12 or newer** and a modern browser with Web Audio support.

```sh
npm ci
npm run dev
```

Open the localhost address printed by Vite, normally `http://127.0.0.1:5173/`.

```sh
npm test
npm run build
npm run preview
```

On macOS, the test configuration uses an installed Google Chrome when available.
Otherwise install Playwright Chromium before running the tests:

```sh
npx playwright install chromium
```

`PLAYWRIGHT_CHROMIUM_EXECUTABLE` can select a different compatible executable.
The tests start the development server automatically when one is not already
running on port 5173. `npm run build` checks TypeScript and builds the static
site into `dist/`; `npm run preview` serves that production build locally.

### Project map

| Path | Responsibility |
| --- | --- |
| [src/App.tsx](src/App.tsx) | Listening interface, live settings, variations, and saved-place dialogs. |
| [src/Mixer.tsx](src/Mixer.tsx), [src/SynthPanel.tsx](src/SynthPanel.tsx) | Main mixer and detailed synth controls. |
| [src/Waveform.tsx](src/Waveform.tsx) | Spectrum-responsive animation around the play button. |
| [src/audio.ts](src/audio.ts) | Synthesis, generative score, phrase checkpoints, mixing, and playback lifecycle. |
| [src/rhythm.ts](src/rhythm.ts) | Pulse patterns, beat scheduling, and both stereo headphone layers. |
| [src/room.ts](src/room.ts) | Deterministic stereo room response. |
| [src/sound-presets.ts](src/sound-presets.ts) | Fifteen starting palettes and bounded variation generation. |
| [src/presets.ts](src/presets.ts) | Landscape definitions and control labels. |
| [src/storage.ts](src/storage.ts) | Local save validation, migration, and persistence. |
| [src/AtmosphereScene.tsx](src/AtmosphereScene.tsx) | Landscape presentation and animation. |
| [src/index.css](src/index.css), [src/scene.css](src/scene.css) | Interface and landscape styling. |
| [tests](tests) | Browser interaction and rendered-audio regression coverage. |
| [docs](docs) | Research, implementation rationale, artwork, and listening notes. |
| [scripts/render-auditions.mjs](scripts/render-auditions.mjs) | Optional offline before-and-after listening tool. |
| [.github/workflows/pages.yml](.github/workflows/pages.yml) | Manual test, build, and GitHub Pages release workflow. |

Built with React, TypeScript, Vite, Tailwind CSS, Phosphor icons, DM Sans and Newsreader.
The audio engine uses the browser's native Web Audio API.

### Verification

Playwright exercises real browser audio and the interface. The suite covers
seeded reproducibility, audible preset differences, long-form harmonic movement,
layer independence, finite output and headroom, zero-volume silence, voice cleanup,
and pause/switch races. Focused rendered-audio tests check uninterrupted held
notes, musical edits restored before a phrase boundary, foreground spacing and
stereo identity, rhythmic timing and swing, headphone separation, and room decay
across sample rates.

Interface tests cover storage migration and failures, save/restore/delete,
keyboard navigation, continuous updates, and narrow layouts. These checks support
listening sessions on actual speakers and headphones; they do not replace them.

### Optional before-and-after listening tool

The comparison renderer is a development utility, separate from the published
Stillroom instrument. It creates matched-volume WAV pairs and a small local A/B
page for Tape afternoon, Open horizon, and a Bounce example.

It requires a baseline directory containing the earlier `audio.ts` and all of
that version's runtime imports. Temporary snapshots from a development session
are not included in the repository and may no longer exist. Preserve a suitable
baseline before changing the engine, then supply its directory explicitly:

```sh
node scripts/render-auditions.mjs --before /path/to/baseline --check
node scripts/render-auditions.mjs --before /path/to/baseline --out /tmp/stillroom-auditions
```

The output includes 32 kHz stereo WAVs, an HTML comparison page, and a report with
settings, seeds, bundle hashes, and level measurements. Both versions receive the
current preset settings. Full-clip RMS matching reduces loudness bias, with a
shared lower target if needed to preserve peak headroom. It is not perceptual
LUFS matching. See the [audition guide](docs/audition-guide.md) for the complete
method and local serving instructions. Generated audio stays outside the repo.

## License

Stillroom is available under the [MIT License](LICENSE). You may use, modify,
redistribute, and use it commercially, provided you retain the copyright and
license notice. The software is provided without warranty. Third-party
dependencies retain their own licenses.

Technical references: [Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
and [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
