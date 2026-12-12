import type { AtmosphereId } from './audio';

export const atmospheres: Record<AtmosphereId, { name: string; image: string }> = {
  city: { name: 'Rainy city', image: 'rainy-city.jpg' },
  afternoon: { name: 'Faded afternoon', image: 'faded-afternoon.jpg' },
  coast: { name: 'Violet coast', image: 'violet-coast.jpg' },
  snow: { name: 'Northern lights', image: 'northern-lights.jpg' },
  desert: { name: 'Painted canyon', image: 'painted-canyon.jpg' },
};

export const atmosphereIds = Object.keys(atmospheres) as AtmosphereId[];
export const sceneImage = (id: AtmosphereId) => import.meta.env.BASE_URL + 'backgrounds/' + atmospheres[id].image;

export const soundControls = [
  { key: 'warmth', label: 'Warmth', low: 'Cool', high: 'Warm' },
  { key: 'darkness', label: 'Darkness', low: 'Light', high: 'Deep' },
  { key: 'movement', label: 'Movement', low: 'Still', high: 'Drifting' },
  { key: 'rain', label: 'Rain', low: 'Clear', high: 'Downpour' },
] as const;

export const synthControls = [
  { key: 'space', label: 'Space', low: 'Close', high: 'Endless', description: 'The depth and reach of the reverb.' },
  { key: 'density', label: 'Density', low: 'Sparse', high: 'Layered', description: 'How many voices and passing notes find their way in.' },
  { key: 'drift', label: 'Drift', low: 'Steady', high: 'Wandering', description: 'Gentle pitch variation and the softness of the tuning.' },
  { key: 'tension', label: 'Harmony', low: 'Simple', high: 'Searching', description: 'The color of the chords, from open intervals to richer extensions.' },
] as const;

export const layerControls = [
  { key: 'bedLevel', label: 'Foundation', low: 'Off', high: 'Full', description: 'Low tones that anchor the composition.' },
  { key: 'padLevel', label: 'Chords', low: 'Off', high: 'Full', description: 'Slow harmonies with a life of their own.' },
  { key: 'detailLevel', label: 'Details', low: 'Off', high: 'Full', description: 'Passing notes, motifs, and quiet replies.' },
  { key: 'textureLevel', label: 'Texture', low: 'Off', high: 'Full', description: 'Air, grain, and shifting spectral color.' },
] as const;

export const pulseControls = [
  { key: 'pulse', label: 'Pulse amount', low: 'Off', high: 'Present', description: 'A soft, repeating rhythm beneath the harmony.' },
  { key: 'tempo', label: 'Pace', low: 'Slow', high: 'Lively', description: 'The speed of the pulse, in beats per minute.' },
  { key: 'bounce', label: 'Bounce', low: 'Even', high: 'Playful', description: 'Uneven spacing and little offbeat replies.' },
] as const;

export const headphoneControls = [
  { key: 'neural', label: 'Neural beats', low: 'Off', high: 'Present', description: 'Gentle swells follow the chords. Movement shapes their pace.' },
  { key: 'binaural', label: 'Headphone beat', low: 'Off', high: 'Present', description: 'A steady pair of tones tuned around the key note.' },
  { key: 'beatRate', label: 'Beat rate', low: 'Slow', high: 'Quick', description: 'The frequency difference between ears for both layers.' },
] as const;
