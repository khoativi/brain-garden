import { shuffle, type RandomSource } from '../../core/game-engine/random';
import { memorySprites, type MemorySprite } from './sprites';

export function generateMemoryDeck(cardCount: number, random: RandomSource, similarity: string = "mixed"): MemorySprite[] {
  if (!Number.isInteger(cardCount) || cardCount < 2 || cardCount > memorySprites.length * 2 || cardCount % 2) throw new RangeError('Invalid card count');
  const groups: readonly (readonly MemorySprite[])[] = [
    ['apple', 'cherry', 'orange', 'pear', 'watermelon', 'grape', 'banana'],
    ['cat', 'cat-gray', 'fox', 'rabbit'],
    ['flower', 'star'],
  ];
  const count = cardCount / 2;
  const pool = similarity === 'similar'
    ? shuffle(groups, random).flatMap(group => shuffle(group, random))
    : (() => {
      const shuffled = groups.map(group => shuffle(group, random));
      return Array.from({ length: 7 }, (_, index) => shuffled.flatMap(group => group[index] ? [group[index]] : [])).flat();
    })();
  const sprites = pool.slice(0, count);
  return shuffle(sprites.flatMap(sprite => [sprite, sprite]), random);
}
