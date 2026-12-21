import type { GameContract } from '../../core/game-engine/contracts';

export type MathOperation = 'add' | 'subtract' | 'multiply' | 'divide';

export const quickMathLevels = {
  1: { rounds: 6, minOperand: 1, minFactor: 2, maxOperand: 10, maxResult: 20, maxFactor: 5, maxDivisor: 5, operations: ["add", "subtract"], steps: 1, timeLimitMs: null, feedbackMs: 1800 },
  2: { rounds: 8, minOperand: 2, minFactor: 2, maxOperand: 15, maxResult: 25, maxFactor: 5, maxDivisor: 5, operations: ["add", "subtract"], steps: 1, timeLimitMs: null, feedbackMs: 1800 },
  3: { rounds: 8, minOperand: 3, minFactor: 2, maxOperand: 25, maxResult: 40, maxFactor: 5, maxDivisor: 5, operations: ["add", "subtract"], steps: 1, timeLimitMs: null, feedbackMs: 1800 },
  4: { rounds: 9, minOperand: 3, minFactor: 2, maxOperand: 30, maxResult: 50, maxFactor: 5, maxDivisor: 5, operations: ["add", "subtract", "multiply"], steps: 1, timeLimitMs: null, feedbackMs: 1800 },
  5: { rounds: 10, minOperand: 4, minFactor: 2, maxOperand: 40, maxResult: 70, maxFactor: 8, maxDivisor: 8, operations: ["add", "subtract", "multiply", "divide"], steps: 1, timeLimitMs: null, feedbackMs: 1800 },
  6: { rounds: 10, minOperand: 5, minFactor: 3, maxOperand: 50, maxResult: 100, maxFactor: 10, maxDivisor: 10, operations: ["add", "subtract", "multiply", "divide"], steps: 1, timeLimitMs: null, feedbackMs: 1800 },
  7: { rounds: 10, minOperand: 6, minFactor: 3, maxOperand: 60, maxResult: 100, maxFactor: 10, maxDivisor: 10, operations: ["add", "subtract", "multiply", "divide"], steps: 2, timeLimitMs: null, feedbackMs: 1800 },
  8: { rounds: 12, minOperand: 7, minFactor: 3, maxOperand: 80, maxResult: 140, maxFactor: 10, maxDivisor: 10, operations: ["add", "subtract", "multiply", "divide"], steps: 2, timeLimitMs: null, feedbackMs: 1800 },
  9: { rounds: 13, minOperand: 8, minFactor: 4, maxOperand: 100, maxResult: 180, maxFactor: 12, maxDivisor: 12, operations: ["add", "subtract", "multiply", "divide"], steps: 2, timeLimitMs: null, feedbackMs: 1800 },
  10: { rounds: 15, minOperand: 10, minFactor: 4, maxOperand: 120, maxResult: 220, maxFactor: 12, maxDivisor: 12, operations: ["add", "subtract", "multiply", "divide"], steps: 3, timeLimitMs: null, feedbackMs: 1800 },
} as const;

export type MathConfig = typeof quickMathLevels[keyof typeof quickMathLevels];

export const quickMathContract = {
  gameId: 'quick-math',
  rulesVersion: 4,
  levels: quickMathLevels,
  initialMetrics: level => ({ roundsCompleted: 0, totalRounds: quickMathLevels[level].rounds, correct: 0, errors: 0, answerElapsedMs: 0 }),
} satisfies GameContract<'quick-math'>;
