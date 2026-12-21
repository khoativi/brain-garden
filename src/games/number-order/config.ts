import type { GameContract } from '../../core/game-engine/contracts';

export const numberOrderLevels = {
  1: { columns: 3, rows: 3, start: 1, step: 1, feedbackMs: 280 },
  2: { columns: 3, rows: 3, start: 11, step: 1, feedbackMs: 280 },
  3: { columns: 3, rows: 4, start: 21, step: 1, feedbackMs: 280 },
  4: { columns: 4, rows: 4, start: 31, step: 1, feedbackMs: 280 },
  5: { columns: 4, rows: 4, start: 41, step: 2, feedbackMs: 280 },
  6: { columns: 4, rows: 4, start: 51, step: 3, feedbackMs: 280 },
  7: { columns: 5, rows: 5, start: 61, step: 3, feedbackMs: 280 },
  8: { columns: 5, rows: 5, start: 71, step: 4, feedbackMs: 280 },
  9: { columns: 5, rows: 5, start: 81, step: 6, feedbackMs: 280 },
  10: { columns: 5, rows: 5, start: 101, step: 7, feedbackMs: 280 },
} as const;

export const numberOrderContract = {
  gameId: 'number-order',
  rulesVersion: 3,
  levels: numberOrderLevels,
  initialMetrics: level => {
    const { columns, rows } = numberOrderLevels[level];
    return { numbersFound: 0, totalNumbers: columns * rows, errors: 0 };
  },
} satisfies GameContract<'number-order'>;
