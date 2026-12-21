import { shuffle, type RandomSource } from '../../core/game-engine/random';

export interface Choices<T> {
  options: readonly T[];
  correctIndex: number;
}

export function makeChoices<T>(correct: T, distractors: readonly T[], random: RandomSource, key: (value: T) => string): Choices<T> {
  const seen = new Set([key(correct)]);
  const wrong = shuffle(distractors, random).filter(value => {
    const id = key(value);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  }).slice(0, 3);
  if (wrong.length !== 3) throw new Error('A question requires three distinct distractors');
  const options = shuffle([correct, ...wrong], random);
  return { options, correctIndex: options.findIndex(option => key(option) === key(correct)) };
}

/** Prefer plausible nearby values, filling any gaps without leaving the permitted integer range. */
export function numericChoices(correct: number, candidates: readonly number[], min: number, max: number, random: RandomSource): Choices<number> {
  if (!Number.isInteger(correct) || correct < min || correct > max || max - min < 3) throw new RangeError('Invalid answer range');
  const suitable = [...new Set(candidates.filter(value => Number.isInteger(value) && value >= min && value <= max && value !== correct))];
  for (let offset = 1; suitable.length < 3 && offset <= max - min; offset++) {
    for (const value of [correct - offset, correct + offset]) {
      if (value >= min && value <= max && !suitable.includes(value)) suitable.push(value);
    }
  }
  return makeChoices(correct, suitable, random, String);
}
