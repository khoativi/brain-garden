import { loadAtlas } from '../components/sprite/atlas';
import { audioSources } from './audio/sources';
import { games } from './game-registry/registry';
import { initializeSettings } from './settings/settings';
import { assetUrl } from './site';
import { storageState } from './storage/repository';

export type StartupTask = (signal: AbortSignal) => Promise<unknown>;
const loadedImages = new Map<string, HTMLImageElement>();

async function loadImage(path: string) {
  const url = assetUrl(path);
  if (loadedImages.has(url)) return;
  const image = new Image();
  image.src = url;
  await image.decode();
  loadedImages.set(url, image);
}

function waitForStorage(signal: AbortSignal) {
  if (signal.aborted) return Promise.reject(signal.reason);
  if (storageState.peek() !== 'loading') return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const unsubscribe = storageState.subscribe(state => {
      if (state !== 'loading') { cleanup(); resolve(); }
    });
    function cleanup() {
      unsubscribe();
      signal.removeEventListener('abort', onAbort);
    }
    function onAbort() { cleanup(); reject(signal.reason); }
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export function createStartupTasks(): StartupTask[] {
  const atlases = new Set(['common', 'controls', 'effects', 'thumbnails', ...games.flatMap(game => game.atlases)]);
  const sounds = [...Object.values(audioSources.effects), audioSources.music].filter((url): url is string => Boolean(url));
  return [
    () => initializeSettings(),
    waitForStorage,
    async () => {
      await document.fonts.load('800 1rem "Nunito Variable"', 'BrainGarden Mỗi ngày luyện tập trí não 0123456789');
      await document.fonts.ready;
    },
    ...['brand/logo.svg', 'assets/backgrounds/garden.webp', 'assets/backgrounds/night.webp', 'assets/backgrounds/sunset.webp'].map(path => () => loadImage(path)),
    ...[...atlases].map(id => () => loadAtlas(id)),
    ...games.map(game => () => game.loadView()),
    ...sounds.map(url => async (signal: AbortSignal) => {
      const response = await fetch(url, { cache: 'force-cache', signal });
      if (!response.ok) throw new Error(`Audio unavailable: ${url}`);
      await response.arrayBuffer();
    }),
  ];
}

/** Bound individual requests so an unavailable asset cannot block the app indefinitely. */
export async function runStartupTask(task: StartupTask, signal: AbortSignal) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal.addEventListener('abort', cancel, { once: true });
  if (signal.aborted) cancel();
  const timer = window.setTimeout(cancel, 20_000);
  try {
    const cancelled = new Promise<never>((_, reject) => {
      if (controller.signal.aborted) reject(controller.signal.reason);
      else controller.signal.addEventListener('abort', () => reject(controller.signal.reason), { once: true });
    });
    await Promise.race([cancelled, task(controller.signal)]);
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
  }
}
