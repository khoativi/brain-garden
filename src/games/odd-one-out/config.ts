import type { GameContract } from '../../core/game-engine/contracts';

export const oddOneOutLevels = {
  1: { rows: 3, columns: 3, rounds: 6, variation: "shape", rotationDegrees: 0, feedbackMs: 850 },
  2: { rows: 3, columns: 3, rounds: 8, variation: "shape", rotationDegrees: 0, feedbackMs: 850 },
  3: { rows: 3, columns: 4, rounds: 8, variation: "color", rotationDegrees: 0, feedbackMs: 850 },
  4: { rows: 4, columns: 4, rounds: 8, variation: "color", rotationDegrees: 0, feedbackMs: 850 },
  5: { rows: 4, columns: 4, rounds: 10, variation: "rotation", rotationDegrees: 65, feedbackMs: 850 },
  6: { rows: 4, columns: 4, rounds: 10, variation: "mixed", rotationDegrees: 55, feedbackMs: 850 },
  7: { rows: 5, columns: 5, rounds: 10, variation: "detail", rotationDegrees: 0, feedbackMs: 850 },
  8: { rows: 5, columns: 5, rounds: 11, variation: "rotation", rotationDegrees: 45, feedbackMs: 850 },
  9: { rows: 5, columns: 5, rounds: 12, variation: "mixed", rotationDegrees: 35, feedbackMs: 850 },
  10: { rows: 5, columns: 5, rounds: 14, variation: "fine", rotationDegrees: 25, feedbackMs: 850 },
} as const;

export const oddOneOutContract = {
  gameId: 'odd-one-out',
  rulesVersion: 3,
  levels: oddOneOutLevels,
  initialMetrics: level => ({ roundsCompleted: 0, totalRounds: oddOneOutLevels[level].rounds, correct: 0, errors: 0 }),
} satisfies GameContract<'odd-one-out'>;
