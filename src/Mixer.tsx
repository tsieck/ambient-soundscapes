import type { CSSProperties } from 'react';
import {
  ArrowCounterClockwise, CaretDown, CloudRain, Moon, SlidersHorizontal, Sun, Wind,
  WaveSine, Pulse, WaveSawtooth,
} from '@phosphor-icons/react';
import { atmospheres, soundControls } from './presets';
import type { AtmosphereId, SoundSettings } from './audio';

const icons = { warmth: Sun, darkness: Moon, movement: Wind, rain: CloudRain };
const rhythms = [
  { mode: 'floating', label: 'Floating', Icon: WaveSine },
  { mode: 'pulse', label: 'Pulse', Icon: Pulse },
  { mode: 'bounce', label: 'Bounce', Icon: WaveSawtooth },
] as const;

interface MixerProps {
  settings: SoundSettings;
  atmosphere: AtmosphereId;
  busy: boolean;
  studioOpen: boolean;
  onChange: (key: keyof SoundSettings, value: number) => void;
  onScene: (id: AtmosphereId) => void;
  onRhythm: (mode: typeof rhythms[number]['mode']) => void;
  onReset: () => void;
  onToggle: () => void;
}

export default function Mixer({ settings, atmosphere, busy, studioOpen, onChange, onScene, onRhythm, onReset, onToggle }: MixerProps) {
  const rhythm = settings.pulse === 0 ? 'floating' : settings.bounce > .35 ? 'bounce' : 'pulse';
  return <section className="mixer" aria-label="Shape your atmosphere">
    <div className="sliders">
      {soundControls.map(({ key, label, low, high }) => {
        const Icon = icons[key];
        const level = Math.round(settings[key] * 100);
        return <div key={key} title={low + ' – ' + high}>
          <div className="slider-label">
            <label htmlFor={key}><Icon size={19} />{label}</label>
            <output htmlFor={key} aria-live="off">{level}%</output>
          </div>
          <input type="range" id={key} value={level} aria-valuetext={level + ' percent'}
            style={{ '--fill': level + '%' } as CSSProperties}
            onChange={e => onChange(key, e.target.valueAsNumber / 100)} />
        </div>;
      })}
    </div>
    <div className="mixer-actions">
      <div className="scenes" role="group" aria-label="Landscape">
        {(Object.keys(atmospheres) as AtmosphereId[]).map(id =>
          <button key={id} aria-pressed={id === atmosphere} onClick={() => onScene(id)} disabled={busy}>
            <span className={`place-thumb thumb-${id}`} />
            {atmospheres[id].name}
          </button>)}
      </div>
      <div className="rhythm" role="group" aria-label="Rhythm">
        {rhythms.map(({ mode, label, Icon }) =>
          <button key={mode} onClick={() => onRhythm(mode)} aria-pressed={rhythm === mode} disabled={busy}>
            <Icon size={17} />{label}
          </button>)}
      </div>
      <div className="mixer-tools">
        <button className="text-button" disabled={busy} onClick={onReset} title="Restore this preset’s sound settings">
          <ArrowCounterClockwise size={16} />Reset
        </button>
        <button className="pill" id="synth-toggle" onClick={onToggle} aria-expanded={studioOpen}
          aria-label={studioOpen ? 'Close the synth' : 'Open the synth'} aria-controls="synth-panel">
          <SlidersHorizontal size={18} />Synth<CaretDown size={12} className={studioOpen ? 'rotate-180' : ''} />
        </button>
      </div>
    </div>
  </section>;
}
