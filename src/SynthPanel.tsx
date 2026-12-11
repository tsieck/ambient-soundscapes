import type { CSSProperties } from 'react';
import { X } from '@phosphor-icons/react';
import type { SoundSettings } from './audio';
import { headphoneControls, layerControls, pulseControls, synthControls } from './presets';
import { beatRateToHz, tempoToBpm } from './rhythm';
import './synth.css';

interface SynthPanelProps {
  settings: SoundSettings;
  seed: number;
  onChange: (key: keyof SoundSettings, value: number) => void;
  onClose: () => void;
}

const sections = [
  { title: 'Layers', controls: layerControls },
  { title: 'Tone', controls: synthControls },
  { title: 'Rhythm', controls: pulseControls },
  { title: 'Headphones', controls: headphoneControls },
];

function formatSetting(key: keyof SoundSettings, value: number) {
  if (key === 'tempo') {
    const bpm = Math.round(tempoToBpm(value));
    return { display: `${bpm} BPM`, spoken: `${bpm} beats per minute` };
  }
  if (key === 'beatRate') {
    const hz = Number(beatRateToHz(value).toFixed(1));
    return { display: `${hz} Hz`, spoken: `${hz} hertz` };
  }
  const off = value === 0 && (key === 'pulse' || key === 'binaural');
  const display = off ? 'Off' : `${Math.round(value * 100)}%`;
  return { display, spoken: display };
}

export default function SynthPanel({ settings, seed, onChange, onClose }: SynthPanelProps) {
  return <section className="synth-panel" id="synth-panel" aria-labelledby="synth-title">
    <div className="synth-heading">
      <h2 id="synth-title">Synth</h2>
      <span>VARIATION {seed.toString(16).padStart(8, '0').toUpperCase()}</span>
      <button className="icon-button" aria-label="Close synth panel" onClick={onClose}><X size={19} /></button>
    </div>
    {sections.map(({ title, controls }) => <div className="synth-section" key={title}>
      <h3>{title}</h3>
      <div className={controls === pulseControls ? 'synth-controls synth-pulse' : 'synth-controls'}>
        {controls.map(({ key, label, low, high, description }) => {
          const value = settings[key];
          const { display, spoken } = formatSetting(key, value);
          return <div key={key} title={low + ' – ' + high}>
            <div className="synth-label">
              <label htmlFor={key}>{label}</label>
              <output htmlFor={key} aria-live="off">{display}</output>
            </div>
            <input id={key} type="range" min="0" max="100" step="1" value={Math.round(value * 100)}
              onChange={e => onChange(key, e.target.valueAsNumber / 100)}
              aria-valuetext={spoken} aria-describedby={`${key}-help`}
              style={{ '--fill': `${value * 100}%` } as CSSProperties} />
            <p id={`${key}-help`}>{description}</p>
          </div>;
        })}
        {controls === headphoneControls && <p className="synth-note">
          A binaural beat pairs slightly different tones in the left and right ears.
          Use stereo headphones to hear the effect.
        </p>}
      </div>
    </div>)}
  </section>;
}
