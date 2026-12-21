import { randomInt, randomSelection, shuffle, type RandomSource } from '../../core/game-engine/random';
import type { MemorySprite } from '../memory-cards/sprites';
import type { oddOneOutLevels } from './config';

type Variation = (typeof oddOneOutLevels)[keyof typeof oddOneOutLevels]['variation'];
type Pair = readonly [MemorySprite, MemorySprite];

const pairs = {
  shape: [['banana', 'cat'], ['star', 'grape'], ['watermelon', 'rabbit'], ['flower', 'orange'], ['fox', 'apple']],
  color: [['apple', 'pear'], ['orange', 'grape'], ['cat', 'rabbit'], ['flower', 'star'], ['cherry', 'watermelon']],
  detail: [['cat', 'cat-gray'], ['cat', 'fox'], ['apple', 'cherry'], ['apple', 'orange'], ['fox', 'cat-gray']],
} as const satisfies Record<string, readonly Pair[]>;
const directionalSprites: readonly MemorySprite[] = ['banana', 'cat', 'fox', 'rabbit', 'pear'];

export interface OddQuestion {
  sprites: readonly MemorySprite[];
  rotations: readonly number[];
  oddIndex: number;
}

function generateQuestion(cellCount: number, variation: Variation, rotationDegrees: number, oddIndex: number, random: RandomSource): OddQuestion {
  const kind = variation === 'mixed' ? randomSelection(['detail', 'rotation'] as const, random) : variation;
  if (kind === 'rotation' || kind === 'fine') {
    const sprite = randomSelection(directionalSprites, random);
    const base = randomSelection([-30, 0, 30], random);
    const angle = (rotationDegrees || (kind === 'fine' ? 25 : 65)) * (randomInt(0, 1, random) ? 1 : -1);
    return { sprites: Array<MemorySprite>(cellCount).fill(sprite), rotations: Array.from({ length: cellCount }, (_, index) => base + (index === oddIndex ? angle : 0)), oddIndex };
  }
  const pair = randomSelection<readonly [MemorySprite, MemorySprite]>(pairs[kind], random);
  const direction = randomInt(0, 1, random);
  return {
    sprites: Array.from({ length: cellCount }, (_, index) => index === oddIndex ? pair[1 - direction] : pair[direction]),
    rotations: Array<number>(cellCount).fill(0),
    oddIndex,
  };
}

export function generateOddQuestions(cellCount: number, rounds: number, variation: Variation, random: RandomSource, rotationDegrees = 0): readonly OddQuestion[] {
  if (!Number.isInteger(cellCount) || cellCount < 2 || !Number.isInteger(rounds) || rounds < 1) throw new RangeError('Invalid question configuration');
  const questions: OddQuestion[] = [];
  const indices = Array.from({ length: cellCount }, (_, index) => index);
  while (questions.length < rounds) {
    const positions = shuffle(indices, random);
    if (questions.length && positions[0] === questions.at(-1)!.oddIndex) {
      [positions[0], positions[1]] = [positions[1], positions[0]];
    }
    for (const oddIndex of positions) {
      questions.push(generateQuestion(cellCount, variation, rotationDegrees, oddIndex, random));
      if (questions.length === rounds) break;
    }
  }
  return questions;
}
