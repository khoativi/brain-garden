import type { GameContract } from '../../core/game-engine/contracts';

export type PatternKind = 'arithmetic' | 'multiply' | 'alternating' | 'shapes' | 'color-shapes' | 'symbols';

export const patternLevels = {
  1: { rounds: 6, visibleTerms: 4, minStep: 1, multiplicationTerms: 4, independentColors: false, maxStep: 2, maxFactor: 2, kinds: ["arithmetic", "shapes", "symbols"], feedbackMs: 2200 },
  2: { rounds: 7, visibleTerms: 4, minStep: 1, multiplicationTerms: 4, independentColors: false, maxStep: 3, maxFactor: 2, kinds: ["arithmetic", "shapes", "symbols"], feedbackMs: 2200 },
  3: { rounds: 8, visibleTerms: 5, minStep: 2, multiplicationTerms: 4, independentColors: false, maxStep: 4, maxFactor: 2, kinds: ["arithmetic", "shapes", "symbols", "color-shapes"], feedbackMs: 2200 },
  4: { rounds: 8, visibleTerms: 5, minStep: 2, multiplicationTerms: 4, independentColors: false, maxStep: 5, maxFactor: 2, kinds: ["arithmetic", "multiply", "shapes", "color-shapes"], feedbackMs: 2200 },
  5: { rounds: 9, visibleTerms: 6, minStep: 2, multiplicationTerms: 5, independentColors: false, maxStep: 5, maxFactor: 2, kinds: ["arithmetic", "multiply", "shapes", "color-shapes", "symbols"], feedbackMs: 2200 },
  6: { rounds: 10, visibleTerms: 6, minStep: 3, multiplicationTerms: 4, independentColors: false, maxStep: 6, maxFactor: 3, kinds: ["arithmetic", "multiply", "alternating", "shapes", "color-shapes", "symbols"], feedbackMs: 2200 },
  7: { rounds: 10, visibleTerms: 6, minStep: 3, multiplicationTerms: 5, independentColors: false, maxStep: 8, maxFactor: 3, kinds: ["arithmetic", "multiply", "alternating", "color-shapes", "symbols"], feedbackMs: 2200 },
  8: { rounds: 11, visibleTerms: 6, minStep: 4, multiplicationTerms: 6, independentColors: true, maxStep: 9, maxFactor: 3, kinds: ["arithmetic", "multiply", "alternating", "color-shapes", "symbols"], feedbackMs: 2200 },
  9: { rounds: 12, visibleTerms: 7, minStep: 4, multiplicationTerms: 6, independentColors: true, maxStep: 10, maxFactor: 3, kinds: ["arithmetic", "multiply", "alternating", "color-shapes", "symbols"], feedbackMs: 2200 },
  10: { rounds: 14, visibleTerms: 7, minStep: 5, multiplicationTerms: 6, independentColors: true, maxStep: 12, maxFactor: 3, kinds: ["arithmetic", "multiply", "alternating", "color-shapes", "symbols"], feedbackMs: 2200 },
} as const;

export type PatternConfig = typeof patternLevels[keyof typeof patternLevels];

export const patternContract = {
  gameId: 'pattern',
  rulesVersion: 3,
  levels: patternLevels,
  initialMetrics: level => ({ roundsCompleted: 0, totalRounds: patternLevels[level].rounds, correct: 0, errors: 0 }),
} satisfies GameContract<'pattern'>;
