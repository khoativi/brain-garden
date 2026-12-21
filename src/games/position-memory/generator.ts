import { generateDistinct, contentSignature } from '../../core/game-engine/replay';
import { uniqueRandomSelection, type RandomSource } from '../../core/game-engine/random';

export function generatePositionRounds(cellCount: number, markedCells: number, rounds: number, random: RandomSource): readonly (readonly number[])[] {
  if (!Number.isInteger(cellCount) || cellCount < 1 || !Number.isInteger(rounds) || rounds < 1) throw new RangeError('Invalid position board configuration');
  const indices = Array.from({ length: cellCount }, (_, index) => index);
  const seen = new Set<string>();
  let previous: readonly number[] | undefined;
  return Array.from({ length: rounds }, () => {
    let positions = generateDistinct(() => uniqueRandomSelection(indices, markedCells, random).sort((a, b) => a - b), contentSignature, seen);
    if (previous && contentSignature(previous) === contentSignature(positions) && markedCells > 0 && markedCells < cellCount) {
      const unused = indices.filter(index => !positions.includes(index));
      positions = [...positions.slice(1), uniqueRandomSelection(unused, 1, random)[0]].sort((a, b) => a - b);
    }
    previous = positions;
    seen.add(contentSignature(positions));
    return positions;
  });
}
