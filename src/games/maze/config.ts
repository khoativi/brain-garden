import type { GameContract } from '../../core/game-engine/contracts';

export const mazeLevels = {
  1: { columns: 7, rows: 5, extraPassages: 6, decorations: 4, minPath: 10, maxPath: 18, minJunctions: 2, minDeadEnds: 0, minTurns: 2 },
  2: { columns: 7, rows: 5, extraPassages: 4, decorations: 4, minPath: 12, maxPath: 22, minJunctions: 3, minDeadEnds: 1, minTurns: 3 },
  3: { columns: 7, rows: 5, extraPassages: 2, decorations: 4, minPath: 14, maxPath: 24, minJunctions: 4, minDeadEnds: 2, minTurns: 4 },
  4: { columns: 9, rows: 6, extraPassages: 5, decorations: 5, minPath: 15, maxPath: 25, minJunctions: 4, minDeadEnds: 1, minTurns: 4 },
  5: { columns: 9, rows: 6, extraPassages: 3, decorations: 5, minPath: 18, maxPath: 30, minJunctions: 5, minDeadEnds: 2, minTurns: 5 },
  6: { columns: 9, rows: 6, extraPassages: 1, decorations: 5, minPath: 22, maxPath: 35, minJunctions: 5, minDeadEnds: 3, minTurns: 6 },
  7: { columns: 11, rows: 7, extraPassages: 3, decorations: 6, minPath: 25, maxPath: 40, minJunctions: 6, minDeadEnds: 3, minTurns: 7 },
  8: { columns: 11, rows: 7, extraPassages: 1, decorations: 6, minPath: 30, maxPath: 46, minJunctions: 6, minDeadEnds: 4, minTurns: 8 },
  9: { columns: 13, rows: 9, extraPassages: 1, decorations: 7, minPath: 36, maxPath: 56, minJunctions: 7, minDeadEnds: 5, minTurns: 9 },
  10: { columns: 13, rows: 9, extraPassages: 0, decorations: 7, minPath: 48, maxPath: 74, minJunctions: 8, minDeadEnds: 6, minTurns: 12 },
} as const;

export const mazeContract = {
  gameId: 'maze',
  rulesVersion: 2,
  levels: mazeLevels,
  initialMetrics: () => ({ steps: 0, reachedGoal: 0 }),
} satisfies GameContract<'maze'>;
