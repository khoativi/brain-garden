import { createSeed, seededRandom, type RandomSource } from './random';

export type ContentIdentity = string | readonly string[];
type SignatureParts = readonly string[];
const recent = new Map<string, SignatureParts[]>();
const historyLimit = 5;

function readRecent(key: string): SignatureParts[] {
  const memory = recent.get(key) ?? [];
  try {
    const raw: unknown = JSON.parse(localStorage.getItem('brain-garden:content:' + key) ?? '[]');
    const saved: SignatureParts[] = Array.isArray(raw) ? raw.flatMap(item =>
      typeof item === 'string' ? [[item]] :
        Array.isArray(item) && item.every(part => typeof part === 'string') ? [item as string[]] : []) : [];
    const signatures = new Map<string, SignatureParts>([...saved, ...memory].map(parts => [JSON.stringify(parts), parts] as const));
    return [...signatures.values()].slice(0, historyLimit);
  } catch { return memory; }
}

export function contentSignature(value: unknown): string {
  return JSON.stringify(value);
}

export function generateDistinct<T>(generate: () => T, signature: (value: T) => string, seen: ReadonlySet<string>, maxAttempts = 20): T {
  let value = generate();
  for (let attempt = 1; attempt < maxAttempts && seen.has(signature(value)); attempt++) value = generate();
  return value;
}

function partsOf(identity: ContentIdentity): SignatureParts {
  return typeof identity === 'string' ? [identity] : identity;
}

/** Each component describes a meaningful independent repeat criterion (e.g. card arrangement and sprite set). */
export function prepareReplayContent<T>(key: string, seed: string, fixed: boolean, generate: (random: RandomSource) => T, signature: (value: T) => ContentIdentity) {
  const previous = fixed ? [] : readRecent(key);
  let content = generate(seededRandom(seed));
  let identity = partsOf(signature(content));
  // Repeating a complete board is much worse than reusing a secondary asset set.
  // If all recent asset sets are represented, prefer one different from the immediately preceding session.
  const repeatScore = (parts: SignatureParts) => previous.reduce((score, old, age) =>
    score + parts.reduce((sum, part, index) =>
      sum + (part !== old[index] ? 0 : index === 0 ? 1000 : age === 0 ? 100 : 1), 0), 0);
  let best = { content, seed, identity, score: repeatScore(identity) };
  for (let attempt = 1; !fixed && attempt < 12 && best.score > 0; attempt++) {
    const candidateSeed = createSeed();
    const candidate = generate(seededRandom(candidateSeed));
    const candidateIdentity = partsOf(signature(candidate));
    const score = repeatScore(candidateIdentity);
    if (score < best.score) best = { content: candidate, seed: candidateSeed, identity: candidateIdentity, score };
  }
  ({ content, seed, identity } = best);
  if (!fixed) {
    const next = [identity, ...previous.filter(parts => JSON.stringify(parts) !== JSON.stringify(identity))].slice(0, historyLimit);
    recent.set(key, next);
    try { localStorage.setItem('brain-garden:content:' + key, JSON.stringify(next)); } catch { /* in-memory fallback */ }
  }
  return { content, seed, signature: JSON.stringify(identity) };
}
