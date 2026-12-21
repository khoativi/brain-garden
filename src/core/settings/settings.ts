import { signal } from '@preact/signals';
import { readSettings, writeSettings } from '../storage/settingsRepository';

export interface Settings {
  soundEnabled: boolean;
  soundVolume: number;
  musicEnabled: boolean;
  musicVolume: number;
  theme: 'garden' | 'night' | 'sunset';
  textScale: 'small' | 'normal' | 'large';
  reducedMotion: boolean;
}

const defaults: Settings = {
  soundEnabled: true, soundVolume: .45, musicEnabled: false, musicVolume: .35,
  theme: 'garden', textScale: 'normal', reducedMotion: false,
};

function normalize(value: Partial<Settings> = {}): Settings {
  const volume = (number: unknown, fallback: number) => typeof number === 'number' && Number.isFinite(number) ? Math.min(1, Math.max(0, number)) : fallback;
  return {
    soundEnabled: typeof value.soundEnabled === 'boolean' ? value.soundEnabled : defaults.soundEnabled,
    soundVolume: volume(value.soundVolume, defaults.soundVolume),
    musicEnabled: typeof value.musicEnabled === 'boolean' ? value.musicEnabled : defaults.musicEnabled,
    musicVolume: volume(value.musicVolume, defaults.musicVolume),
    theme: value.theme === 'night' || value.theme === 'sunset' ? value.theme : defaults.theme,
    textScale: value.textScale === 'small' || value.textScale === 'large' ? value.textScale : defaults.textScale,
    reducedMotion: typeof value.reducedMotion === 'boolean' ? value.reducedMotion : defaults.reducedMotion,
  };
}

export const settings = signal<Settings>({ ...defaults });
export const settingsStatus = signal<'loading' | 'ready' | 'saving' | 'error'>('loading');
let initialized = false;
let initialization: Promise<void> | undefined;
let earlyChanges: Partial<Settings> = {};
let revision = 0;
let savedRevision = 0;
let writing: Promise<boolean> | undefined;

export function initializeSettings(): Promise<void> {
  initialization ??= readSettings().then(value => {
    settings.value = normalize({ ...value, ...earlyChanges });
    settingsStatus.value = 'ready';
  }, error => {
    console.warn('BrainGarden settings read failed', error);
    settingsStatus.value = 'error';
  }).finally(() => { initialized = true; earlyChanges = {}; });
  return initialization;
}

export async function flushSettings(): Promise<boolean> {
  await initializeSettings();
  if (writing) return writing;
  if (savedRevision === revision) {
    if (settingsStatus.peek() === 'ready') return true;
    initialization = undefined;
    initialized = false;
    await initializeSettings();
    if (savedRevision === revision) return settingsStatus.peek() === 'ready';
    if (writing) return writing;
  }
  settingsStatus.value = 'saving';
  // Serialize changes and coalesce any new slider values while an earlier write is pending.
  writing = (async () => {
    try {
      while (savedRevision < revision) {
        const currentRevision = revision;
        await writeSettings(settings.peek());
        savedRevision = currentRevision;
      }
      settingsStatus.value = 'ready';
      return true;
    } catch (error) {
      console.warn('BrainGarden settings write failed', error);
      settingsStatus.value = 'error';
      return false;
    }
  })().finally(() => { writing = undefined; });
  return writing;
}

export function updateSettings(patch: Partial<Settings>) {
  if (!initialized) earlyChanges = { ...earlyChanges, ...patch };
  settings.value = normalize({ ...settings.peek(), ...patch });
  revision++;
  void flushSettings();
}
