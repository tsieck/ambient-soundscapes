import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, ReactNode } from 'react';
import {
  ArrowCounterClockwise, BookmarkSimple, CaretDown, CaretLeft, CaretRight, Check, CornersIn,
  CornersOut, BookmarksSimple, Pause, Play, Plus, Shuffle, SpeakerHigh, SpeakerSlash, SquaresFour, Trash, X,
} from '@phosphor-icons/react';
import { AmbientEngine } from './audio';
import type { AtmosphereId, SoundIdentity, SoundSettings } from './audio';
import AtmosphereScene from './AtmosphereScene';
import Mixer from './Mixer';
import SynthPanel from './SynthPanel';
import Waveform from './Waveform';
import { atmospheres, sceneImage } from './presets';
import { generateVariation, SOUND_PRESETS } from './sound-presets';
import type { SoundPresetId } from './sound-presets';
import { loadCurrent, loadSaved, saveCurrent, savePlaces, SAVED_KEY } from './storage';
import type { CurrentPlace, Place } from './storage';

const dialogOpeners = new WeakMap<HTMLDialogElement, HTMLElement | null>();

function Dialog({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [opener] = useState(() => {
    const focused = document.activeElement;
    if (!(focused instanceof HTMLElement)) return null;
    const priorDialog = focused.closest('dialog');
    return priorDialog ? dialogOpeners.get(priorDialog) ?? null : focused;
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    dialogOpeners.set(element, opener);
    element.showModal();
    element.querySelector<HTMLInputElement>('input')?.focus();
    return () => {
      // Native close restores focus; removing a submitted dialog does not.
      // Keep StrictMode's connected cleanup from closing the live dialog.
      if (!element.isConnected && opener?.isConnected) opener.focus();
    };
  }, [opener]);
  return <dialog ref={ref} className={`place-dialog ${wide ? 'wide-dialog' : ''}`} onClose={onClose}
    onClick={e => { if (e.target === e.currentTarget) ref.current?.close(); }} aria-labelledby="dialog-title">
    <div className="dialog-content">
      <div className="mb-7 flex items-center justify-between gap-6">
        <h2 id="dialog-title" className="text-2xl tracking-tight">{title}</h2>
        <button className="icon-button" onClick={() => ref.current?.close()} aria-label="Close dialog"><X size={20} /></button>
      </div>
      {children}
    </div>
  </dialog>;
}

function App() {
  const [current, setCurrent] = useState(loadCurrent);
  const { atmosphere, identity } = current;
  const isTide = identity.preset === 'tide';
  const duet = isTide && identity.arrangement !== 'original';
  const soundPreset = SOUND_PRESETS.find(p => p.id === identity.preset) ?? SOUND_PRESETS[0];
  const settings = useMemo(() => ({ ...soundPreset.settings, ...current.settings }), [soundPreset, current.settings]);
  const [saved, setSaved] = useState(loadSaved);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const [dialog, setDialog] = useState<'save' | 'library' | 'sounds' | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [history, setHistory] = useState<CurrentPlace[]>([]);
  const [placeName, setPlaceName] = useState('');
  const [savedId, setSavedId] = useState<string | null>(null);
  const savedName = saved.find(place => place.id === savedId)?.name;
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);
  const engineRef = useRef<AmbientEngine | null>(null);
  const shell = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef<HTMLButtonElement>(null);
  const preMute = useRef(settings.volume || .5);

  useEffect(() => {
    const syncSaved = (event: StorageEvent) => { if (event.key === SAVED_KEY || event.key === null) setSaved(loadSaved()); };
    window.addEventListener('storage', syncSaved);
    return () => window.removeEventListener('storage', syncSaved);
  }, []);

  useEffect(() => () => { void engineRef.current?.dispose(); engineRef.current = null; }, []);
  useEffect(() => {
    engineRef.current?.update(settings);
    if (!saveCurrent({ ...current, settings })) setNotice('Browser storage is unavailable. Your changes will last for this visit.');
  }, [current, settings]);
  useEffect(() => {
    if (!playing) return;
    const start = Date.now();
    const prior = seconds;
    const timer = window.setInterval(() => setSeconds(prior + Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(timer);
    // Keep the session clock anchored to each play/pause transition.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const leaveImmersive = useCallback(() => {
    setImmersive(false);
    requestAnimationFrame(() => restoreFocus.current?.focus());
  }, []);

  useEffect(() => {
    const controls = shell.current;
    if (!immersive || !playing || !controls) return;
    let timer: number;
    const reveal = () => {
      window.clearTimeout(timer);
      controls.classList.remove('resting');
      timer = window.setTimeout(() => controls.classList.add('resting'), 4500);
    };
    reveal();
    window.addEventListener('pointermove', reveal);
    window.addEventListener('pointerdown', reveal);
    window.addEventListener('keydown', reveal);
    return () => {
      window.clearTimeout(timer);
      controls.classList.remove('resting');
      window.removeEventListener('pointermove', reveal);
      window.removeEventListener('pointerdown', reveal);
      window.removeEventListener('keydown', reveal);
    };
  }, [immersive, playing]);

  const togglePlayback = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const engine = engineRef.current ?? (engineRef.current = new AmbientEngine());
      if (playing && engine.getContextState() === 'running') {
        await engine.pause();
        setPlaying(false);
      } else {
        await engine.play(atmosphere, settings, identity);
        setPlaying(true);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Audio could not start. Please try listening again.');
      setPlaying(false);
    } finally { setBusy(false); }
  }, [atmosphere, settings, identity, playing, busy]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.code === 'Escape' && immersive && !dialog) { leaveImmersive(); return; }
      if (dialog || /INPUT|TEXTAREA|SELECT|BUTTON/.test(target.tagName) || target.isContentEditable) return;
      if (event.code === 'Space') { event.preventDefault(); void togglePlayback(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog, immersive, leaveImmersive, togglePlayback]);

  const changeSetting = (key: keyof SoundSettings, value: number) => {
    setCurrent(old => ({ ...old, settings: { ...old.settings, [key]: value } }));
    if (key !== 'volume') setSavedId(null);
  };
  const chooseAtmosphere = (id: AtmosphereId, custom?: SoundSettings, placeId?: string, sound: SoundIdentity = identity) => {
    const next = custom ? { ...custom } : { ...settings };
    setCurrent({ atmosphere: id, settings: next, identity: sound });
    if (playing) engineRef.current?.setAtmosphere(id, next, sound);
    setSavedId(placeId ?? null);
    setError('');
    setNotice('');
  };
  const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
  const applySound = (sound: SoundIdentity, next: SoundSettings) => {
    setHistory(old => [...old.slice(-7), current]);
    setCurrent({ atmosphere, settings: next, identity: sound });
    setNotice('');
    if (playing) engineRef.current?.setSound(sound, next);
    setSavedId(null);
    setError('');
  };
  const chooseSound = (id: SoundPresetId) => {
    const selected = SOUND_PRESETS.find(p => p.id === id)!;
    const sound: SoundIdentity = { preset: id, seed: newSeed() };
    if (id === 'tide') sound.arrangement = 'duet';
    applySound(sound, preserveListeningSettings(selected.settings));
    setDialog(null);
  };
  const chooseArrangement = (arrangement: 'original' | 'duet') => {
    if (!isTide || identity.arrangement === arrangement) return;
    const sound = { ...identity, arrangement };
    setCurrent({ ...current, identity: sound });
    if (playing) engineRef.current?.setSound(sound, settings);
    setSavedId(null);
    setNotice('');
  };
  const preserveListeningSettings = (next: SoundSettings): SoundSettings => ({
    ...next, volume: settings.volume, rain: settings.rain,
    pulse: settings.pulse, tempo: settings.tempo, bounce: settings.bounce,
    binaural: settings.binaural, neural: settings.neural, beatRate: settings.beatRate,
  });
  const randomize = () => {
    const variation = generateVariation(identity.preset, newSeed());
    applySound({ ...identity, seed: variation.identity.seed }, preserveListeningSettings(variation.settings));
    setNotice(`A new variation of ${soundPreset.name.toLowerCase()}.`);
  };
  const chooseRhythm = (mode: 'floating' | 'pulse' | 'bounce') => {
    const next = mode === 'floating' ? { pulse: 0 } : mode === 'pulse' ? { pulse: .5, bounce: 0 } : { pulse: .65, bounce: .7 };
    setCurrent(old => ({ ...old, settings: { ...old.settings, ...next } }));
    setSavedId(null);
  };
  const previousVariation = () => {
    const prior = history[history.length - 1];
    if (!prior) return;
    setHistory(old => old.slice(0, -1));
    chooseAtmosphere(prior.atmosphere, { ...prior.settings, volume: settings.volume }, undefined, prior.identity);
    setNotice('Previous variation restored.');
  };
  const resetSound = () => {
    setCurrent(old => ({ ...old, settings: { ...soundPreset.settings, volume: old.settings.volume, rain: old.settings.rain } }));
    setSavedId(null);
    setError('');
  };
  const openSave = () => { setError(''); setPlaceName(savedName || `${soundPreset.name}, my way`); setDialog('save'); };
  const savePlace = (e: FormEvent) => {
    e.preventDefault();
    const name = placeName.trim();
    if (!name) return;
    if (saved.length >= 50) { setError('Your shelf is full. Remove a saved place to make room for another.'); return; }
    const id = crypto.randomUUID();
    const next = [...saved, { id, name, atmosphere, settings: { ...settings }, identity: { ...identity } }];
    if (!savePlaces(next)) { setError('Your browser could not save this place. Check that browser storage is allowed.'); return; }
    setSaved(next);
    setSavedId(id);
    setDialog(null);
    setNotice(`“${name}” saved on this device.`);
  };
  const removePlace = (place: Place) => {
    const next = saved.filter(p => p.id !== place.id);
    if (!savePlaces(next)) { setError('Your browser could not update your saved places.'); return; }
    setSaved(next);
    setNotice(`“${place.name}” removed.`);
  };
  const muted = settings.volume === 0;
  const toggleMute = () => {
    if (muted) changeSetting('volume', preMute.current);
    else { preMute.current = settings.volume; changeSetting('volume', 0); }
  };

  const currentIndex = SOUND_PRESETS.indexOf(soundPreset);
  const stepPreset = (delta: number) => {
    chooseSound(SOUND_PRESETS[(currentIndex + delta + SOUND_PRESETS.length) % SOUND_PRESETS.length].id);
  };
  const toggleStudio = () => {
    setStudioOpen(!studioOpen);
    requestAnimationFrame(() => {
      const toggle = document.getElementById('synth-toggle');
      if (studioOpen) toggle?.focus({ preventScroll: true });
      (studioOpen ? toggle : document.getElementById('synth-panel'))?.scrollIntoView({
        block: studioOpen ? 'nearest' : 'start',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    });
  };
  const timer = <time className="session-time" dateTime={`PT${seconds}S`}>
    {Math.floor(seconds / 60).toString().padStart(2, '0')}:{(seconds % 60).toString().padStart(2, '0')}
  </time>;
  const playIcon = playing ? <Pause size={28} weight="fill" /> : <Play size={28} weight="fill" className="ml-1" />;
  const playLabel = playing ? 'Pause soundscape' : 'Play soundscape';

  return <div className={`stillroom theme-${atmosphere} ${immersive ? 'immersive' : ''}`}>
    <AtmosphereScene atmosphere={atmosphere} rain={settings.rain} darkness={settings.darkness} movement={settings.movement} playing={playing} />
    <div className="scene-shade" aria-hidden="true" />
    <div className="app-shell" ref={shell}>
      <header className="app-header">
        <a href="./" className="brand" aria-label="Stillroom home">
          <svg viewBox="0 0 40 34" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <path d="M1 20h38M3 16a17.5 17.5 0 0 1 34 0M8 16a12.6 12.6 0 0 1 24 0M13 16a8 8 0 0 1 14 0M7 25h26M13 30h14"/>
          </svg>
          Stillroom
        </a>
        {!immersive ? <nav aria-label="Your soundscape">
          <div className="volume">
            {(playing || seconds > 0) && timer}
            <button className="icon-button" onClick={toggleMute} aria-label={muted ? 'Unmute sound' : 'Mute sound'}>
              {muted ? <SpeakerSlash size={21} /> : <SpeakerHigh size={21} />}
            </button>
            <input aria-label="Master volume" type="range" value={Math.round(settings.volume * 100)}
              onChange={e => changeSetting('volume', e.target.valueAsNumber / 100)}
              style={{ '--fill': settings.volume * 100 + '%' } as CSSProperties} />
          </div>
          <span className="divider" />
          <button className="text-button library-button" aria-label="Saved places" onClick={() => { setError(''); setDialog('library'); }}>
            <BookmarksSimple size={19} /><span>Saved places</span>
          </button>
          <button ref={restoreFocus} className="pill focus-toggle" onClick={() => { setNotice(''); setImmersive(true); }} aria-label="Just listen">
            <CornersOut size={18} /><span>Just listen</span>
          </button>
        </nav> : <button className="pill" onClick={leaveImmersive} autoFocus><CornersIn size={18} />Show controls</button>}
      </header>

      {immersive ? <main className="focus-stage">
        <button className="mini-player" onClick={togglePlayback} disabled={busy} aria-label={playLabel}>
          {playIcon} {soundPreset.name} {timer}
        </button>
      </main> : <>
        <main className="player">
          <div className={isTide ? 'tide-tools' : 'contents'}>
            <button className="pill preset-opener" aria-label="Choose sound preset" aria-haspopup="dialog"
              disabled={busy} onClick={() => setDialog('sounds')}>
              <SquaresFour size={16} />{SOUND_PRESETS.length} PRESETS<CaretDown size={13} />
            </button>
            {isTide && <div className="arrangement-switch" role="group" aria-label="Distant tide arrangement">
              <button aria-pressed={!duet} disabled={busy} onClick={() => chooseArrangement('original')}>Original</button>
              <button aria-pressed={duet} disabled={busy} onClick={() => chooseArrangement('duet')}>Duet</button>
            </div>}
          </div>
          <div className="preset-title">
            <button className="icon-button" aria-label="Previous preset" title="Previous preset" disabled={busy} onClick={() => stepPreset(-1)}>
              <CaretLeft size={26} weight="light" />
            </button>
            <h1 key={soundPreset.id} className={soundPreset.name.length >= 12 ? 'long-title' : undefined}>{soundPreset.name}</h1>
            <button className="icon-button" aria-label="Next preset" title="Next preset" disabled={busy} onClick={() => stepPreset(1)}>
              <CaretRight size={26} weight="light" />
            </button>
          </div>
          <p className="description" aria-live="polite"><span className="sr-only">{soundPreset.name}. </span>
            {isTide && !duet ? 'Long harmonic swells through soft, shifting air.'
              : duet && settings.pulse > 0 ? 'Soft keys and a distant voice over a rising and falling pulse.'
              : soundPreset.description}
          </p>
          <div className="transport">
            <Waveform engine={engineRef.current} playing={playing} seed={identity.seed} />
            <button className="play" disabled={busy} aria-label={playLabel} title={playLabel + ' (Space)'} onClick={togglePlayback}>
              {playIcon}
            </button>
          </div>
          <div className="player-tools">
            <div className="variation-tools">
              <button className="text-button" onClick={randomize} disabled={busy} title={`Create a variation of ${soundPreset.name}`}>
                <Shuffle size={19} />New variation
              </button>
              {history.length > 0 && <button className="icon-button undo" onClick={previousVariation} disabled={busy} aria-label="Previous variation" title="Previous variation">
                <ArrowCounterClockwise size={17} />
              </button>}
            </div>
            <span className="divider" />
            <button className="text-button" onClick={openSave} aria-label="Save this place" title={savedName ?? 'Save this place'}>
              <BookmarkSimple size={19} weight={savedName ? 'fill' : 'regular'} />{savedName ? 'Saved' : 'Save place'}
            </button>
          </div>
        </main>
        <Mixer settings={settings} atmosphere={atmosphere} studioOpen={studioOpen} busy={busy} onChange={changeSetting}
          onRhythm={chooseRhythm} onScene={chooseAtmosphere} onReset={resetSound} onToggle={toggleStudio} />
        {studioOpen && <SynthPanel settings={settings} seed={identity.seed} onChange={changeSetting} onClose={toggleStudio} />}
      </>}
    </div>
    {error && !dialog && <p className="toast visible inline-error" role="alert">{error}</p>}
    <span className="sr-only" role="status">
      {playing ? (muted ? 'Playing, muted' : 'Playing') : seconds ? 'Paused' : ''}
    </span>
    <div className={`toast ${notice && !error ? 'visible' : ''}`} role="status">{notice}</div>

    {dialog === 'sounds' && <Dialog wide title="Sound presets" onClose={() => setDialog(null)}>
      <div className="sound-library">
        {SOUND_PRESETS.map((sound, index) => <button key={sound.id} disabled={busy}
          aria-pressed={identity.preset === sound.id} onClick={() => chooseSound(sound.id)}>
          <span className="sound-index">{(index + 1).toString().padStart(2, '0')}</span>
          <span className="preset-name">{sound.name}</span>
          {identity.preset === sound.id && <Check size={17} />}
          <span className="preset-detail">{sound.description}</span>
        </button>)}
      </div>
    </Dialog>}
    {dialog === 'save' && <Dialog title="Save this place" onClose={() => { setDialog(null); setError(''); }}>
      <form onSubmit={savePlace}>
        <p className="dialog-note mb-7">Your sound, variation, settings and landscape will be saved in this browser.</p>
        <label className="mb-2 block text-sm" htmlFor="place-name">Name your place</label>
        <input autoFocus id="place-name" className="name-input w-full" maxLength={48} required value={placeName} onChange={e => setPlaceName(e.target.value)} />
        {error && <p className="inline-error mt-4" role="alert">{error}</p>}
        <button className="listen-button mt-6 flex w-full items-center justify-center gap-2" disabled={!placeName.trim()}><BookmarkSimple size={17} />Save place</button>
      </form>
    </Dialog>}
    {dialog === 'library' && <Dialog title="Your saved places" onClose={() => { setDialog(null); setError(''); }}>
      <p className="dialog-note mb-6">Choose a place to restore its sound and landscape.</p>
      {saved.length === 0 ? <div className="empty-shelf py-8 text-center"><BookmarkSimple size={32} className="mx-auto mb-4" weight="thin" /><p>No places saved yet.</p><button className="text-button mx-auto mt-4" onClick={openSave}><Plus size={15} />Save your first place</button></div>
        : <div className="saved-list">{saved.map(place => <div className="saved-place flex items-center gap-3" key={place.id}>
          <button disabled={busy} className="flex min-w-0 flex-1 items-center gap-4 text-left" onClick={() => { setHistory(old => [...old.slice(-7), current]); chooseAtmosphere(place.atmosphere, place.settings, place.id, place.identity); setDialog(null); setNotice(`“${place.name}” restored.`); }}>
            <img className="place-thumb" src={sceneImage(place.atmosphere)} alt="" />
            <span className="min-w-0"><span className="block truncate text-sm">{place.name}</span><span className="place-detail">
              {SOUND_PRESETS.find(p => p.id === place.identity.preset)?.name}
              {place.identity.preset === 'tide' && (place.identity.arrangement === 'original' ? ' · Original' : ' · Duet')}
              {' · '}{atmospheres[place.atmosphere].name}
            </span></span>
          </button>
          <button className="icon-button" onClick={() => removePlace(place)} aria-label={`Delete ${place.name}`}><Trash size={17} /></button>
        </div>)}</div>}
      {error && <p className="inline-error mt-4" role="alert">{error}</p>}
    </Dialog>}
  </div>;
}

export default App;
