import type { GameContract } from '../../core/game-engine/contracts';

export const reactionLevels = {
  1: { rounds: 5, minWaitMs: 1500, maxWaitMs: 3000, targetWindowMs: 2200, targetSize: 116, feedbackMs: 950 },
  2: { rounds: 6, minWaitMs: 1300, maxWaitMs: 3300, targetWindowMs: 2000, targetSize: 108, feedbackMs: 950 },
  3: { rounds: 6, minWaitMs: 1200, maxWaitMs: 3500, targetWindowMs: 1800, targetSize: 104, feedbackMs: 950 },
  4: { rounds: 7, minWaitMs: 1000, maxWaitMs: 3500, targetWindowMs: 1650, targetSize: 98, feedbackMs: 950 },
  5: { rounds: 7, minWaitMs: 900, maxWaitMs: 3700, targetWindowMs: 1500, targetSize: 92, feedbackMs: 950 },
  6: { rounds: 8, minWaitMs: 850, maxWaitMs: 3800, targetWindowMs: 1400, targetSize: 88, feedbackMs: 950 },
  7: { rounds: 8, minWaitMs: 800, maxWaitMs: 4000, targetWindowMs: 1250, targetSize: 84, feedbackMs: 950 },
  8: { rounds: 9, minWaitMs: 750, maxWaitMs: 4200, targetWindowMs: 1150, targetSize: 78, feedbackMs: 950 },
  9: { rounds: 10, minWaitMs: 700, maxWaitMs: 4400, targetWindowMs: 1050, targetSize: 72, feedbackMs: 950 },
  10: { rounds: 12, minWaitMs: 650, maxWaitMs: 4600, targetWindowMs: 950, targetSize: 68, feedbackMs: 950 },
} as const;

export const reactionContract = {
  gameId: 'reaction',
  rulesVersion: 3,
  levels: reactionLevels,
  initialMetrics: level => ({
    roundsCompleted: 0, totalRounds: reactionLevels[level].rounds,
    validHits: 0, earlyStarts: 0, missed: 0,
    averageReactionMs: null, fastestReactionMs: null, lastReactionMs: null,
  }),
} satisfies GameContract<'reaction'>;
