import type { GameContract } from '../../core/game-engine/contracts';

export const memoryCardsLevels = {
  1: { cardCount: 8, mismatchDelayMs: 1050, similarity: "mixed" },
  2: { cardCount: 10, mismatchDelayMs: 950, similarity: "mixed" },
  3: { cardCount: 12, mismatchDelayMs: 900, similarity: "mixed" },
  4: { cardCount: 14, mismatchDelayMs: 850, similarity: "mixed" },
  5: { cardCount: 16, mismatchDelayMs: 800, similarity: "similar" },
  6: { cardCount: 18, mismatchDelayMs: 750, similarity: "similar" },
  7: { cardCount: 20, mismatchDelayMs: 700, similarity: "similar" },
  8: { cardCount: 22, mismatchDelayMs: 650, similarity: "similar" },
  9: { cardCount: 24, mismatchDelayMs: 600, similarity: "similar" },
  10: { cardCount: 24, mismatchDelayMs: 450, similarity: "similar" },
} as const;

export const memoryCardsContract = {
  gameId: 'memory-cards',
  rulesVersion: 2,
  levels: memoryCardsLevels,
  initialMetrics: level => ({ flips: 0, pairsFound: 0, totalPairs: memoryCardsLevels[level].cardCount / 2 }),
} satisfies GameContract<'memory-cards'>;
