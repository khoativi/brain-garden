import { shuffle, type RandomSource } from '../../core/game-engine/random';

export function generateNumberBoard(count: number, random: RandomSource, start = 1, step = 1): readonly number[] {
  if (!Number.isInteger(count) || count < 1 || !Number.isSafeInteger(start) || !Number.isSafeInteger(step) || step < 1) throw new RangeError('Invalid number count');
  return shuffle(Array.from({ length: count }, (_, index) => start + index * step), random);
}
