import type { GameContract } from '../../core/game-engine/contracts';

export const positionMemoryLevels = {
  1: { columns: 3, rows: 3, markedCells: 3, rounds: 4, memorizeMs: 5000, feedbackMs: 1200 },
  2: { columns: 3, rows: 3, markedCells: 4, rounds: 5, memorizeMs: 4500, feedbackMs: 1200 },
  3: { columns: 3, rows: 3, markedCells: 5, rounds: 5, memorizeMs: 4000, feedbackMs: 1200 },
  4: { columns: 4, rows: 4, markedCells: 5, rounds: 5, memorizeMs: 4000, feedbackMs: 1200 },
  5: { columns: 4, rows: 4, markedCells: 6, rounds: 5, memorizeMs: 3500, feedbackMs: 1200 },
  6: { columns: 4, rows: 4, markedCells: 7, rounds: 6, memorizeMs: 3200, feedbackMs: 1200 },
  7: { columns: 5, rows: 5, markedCells: 7, rounds: 6, memorizeMs: 3100, feedbackMs: 1200 },
  8: { columns: 5, rows: 5, markedCells: 8, rounds: 6, memorizeMs: 3000, feedbackMs: 1200 },
  9: { columns: 5, rows: 5, markedCells: 9, rounds: 7, memorizeMs: 2800, feedbackMs: 1200 },
  10: { columns: 5, rows: 5, markedCells: 10, rounds: 8, memorizeMs: 2600, feedbackMs: 1200 },
} as const;

export const positionMemoryContract = {
  gameId: 'position-memory',
  rulesVersion: 3,
  levels: positionMemoryLevels,
  initialMetrics: level => ({ roundsCompleted: 0, roundsCorrect: 0, totalRounds: positionMemoryLevels[level].rounds, cellsCorrect: 0, cellsTotal: 0, errors: 0 }),
} satisfies GameContract<'position-memory'>;
