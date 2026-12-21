export type RandomSource = () => number;

export function createSeed(): string {
  const bytes = crypto.getRandomValues(new Uint32Array(4));
  return Array.from(bytes, value => value.toString(16).padStart(8, '0')).join('');
}

// FNV-1a hashes string seeds; Mulberry32 produces deterministic unsigned 32-bit output.
export function seededRandom(seed: string): RandomSource {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ state >>> 15, state | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

export function randomNumber(min: number, max: number, random: RandomSource = Math.random): number {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max < min || !Number.isFinite(max - min)) {
    throw new RangeError('Invalid random number range');
  }
  return min + random() * (max - min);
}

export function randomInt(min: number, max: number, random: RandomSource = Math.random): number {
  const range = max - min + 1;
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || !Number.isSafeInteger(range) || range < 1) {
    throw new RangeError('Invalid inclusive random integer range');
  }
  return min + Math.floor(random() * range);
}

export function shuffle<T>(items: readonly T[], random: RandomSource = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i, random);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function randomSelection<T>(items: readonly T[], random: RandomSource = Math.random): T {
  if (!items.length) throw new RangeError('Cannot select from an empty collection');
  return items[randomInt(0, items.length - 1, random)];
}

export function uniqueRandomSelection<T>(items: readonly T[], count: number, random: RandomSource = Math.random): T[] {
  const unique = [...new Set(items)];
  if (!Number.isInteger(count) || count < 0 || count > unique.length) {
    throw new RangeError('Invalid unique selection count');
  }
  return shuffle(unique, random).slice(0, count);
}
