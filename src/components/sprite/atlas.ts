import { assetUrl } from '../../core/site';

export interface SpriteFrame { x: number; y: number; w: number; h: number }
export interface AtlasManifest {
  version: number; id: string; image: string; width: number; height: number; pixelRatio: number;
  frames: Record<string, SpriteFrame>;
}
interface AtlasIndex { version: number; atlases: Record<string, string> }
const base = assetUrl('assets/sprites/');
let indexPromise: Promise<AtlasIndex> | undefined;
const atlases = new Map<string, Promise<AtlasManifest>>();
const loadedAtlases = new Map<string, { manifest: AtlasManifest; image: HTMLImageElement }>();

export function getLoadedAtlas(id: string) { return loadedAtlases.get(id)?.manifest; }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function positiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}
function coordinate(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}
function parseIndex(value: unknown): AtlasIndex {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.atlases)) {
    throw new Error('Invalid sprite atlas index');
  }
  const entries: Record<string, string> = {};
  for (const [id, file] of Object.entries(value.atlases)) {
    if (typeof file !== 'string' || !/^[a-z0-9][a-z0-9._-]*\.json$/i.test(file)) {
      throw new Error(`Invalid atlas manifest path: ${id}`);
    }
    entries[id] = file;
  }
  return { version: 1, atlases: entries };
}
function parseManifest(value: unknown, expectedId: string): AtlasManifest {
  if (!isRecord(value)) throw new Error('Invalid sprite atlas manifest');
  const { version, id, image, width, height, pixelRatio, frames } = value;
  if (version !== 1 || id !== expectedId || typeof image !== 'string' ||
      !/^[a-z0-9][a-z0-9._-]*\.(webp|png)$/i.test(image) || !positiveInteger(width) ||
      !positiveInteger(height) || !positiveInteger(pixelRatio) || !isRecord(frames)) {
    throw new Error(`Invalid manifest for atlas: ${expectedId}`);
  }
  const parsedFrames: Record<string, SpriteFrame> = {};
  for (const [key, frame] of Object.entries(frames)) {
    if (!isRecord(frame) || !coordinate(frame.x) || !coordinate(frame.y) ||
        !positiveInteger(frame.w) || !positiveInteger(frame.h) ||
        frame.x + frame.w > width || frame.y + frame.h > height) {
      throw new Error(`Invalid frame: ${expectedId}/${key}`);
    }
    parsedFrames[key] = { x: frame.x, y: frame.y, w: frame.w, h: frame.h };
  }
  return { version, id, image, width, height, pixelRatio, frames: parsedFrames };
}
async function fetchJson(url: string, cache?: RequestCache): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(url, { cache, signal: controller.signal });
    if (!response.ok) throw new Error(`Asset unavailable: ${url}`);
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}
export function atlasImageUrl(manifest: AtlasManifest) { return base + manifest.image; }
export function loadAtlas(id: string): Promise<AtlasManifest> {
  const cached = atlases.get(id);
  if (cached) return cached;
  indexPromise ??= fetchJson(base + 'index.json', 'no-cache').then(parseIndex).catch(error => { indexPromise = undefined; throw error; });
  const pending = indexPromise.then(async index => {
    const file = index.atlases[id];
    if (!file) throw new Error(`Unknown atlas: ${id}`);
    return parseManifest(await fetchJson(base + file), id);
  }).then(async manifest => {
    const image = new Image();
    image.src = atlasImageUrl(manifest);
    await image.decode();
    loadedAtlases.set(id, { manifest, image });
    return manifest;
  }).catch(error => { atlases.delete(id); throw error; });
  atlases.set(id, pending);
  return pending;
}
export async function preloadAtlas(id: string) {
  try { await loadAtlas(id); } catch { /* Sprite renders a fallback when unavailable. */ }
}
