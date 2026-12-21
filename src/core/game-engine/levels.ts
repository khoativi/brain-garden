import type { Difficulty } from '../../types/game';

export const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export type Level = typeof levels[number];

export function difficultyForLevel(level: Level): Difficulty {
  return level <= 3 ? 'easy' : level <= 6 ? 'medium' : 'hard';
}
export function defaultLevel(difficulty: Difficulty): Level {
  return difficulty === 'easy' ? 1 : difficulty === 'medium' ? 4 : 7;
}
export function parseLevel(value: string | null): Level | undefined {
  return levels.find(level => String(level) === value);
}
export function levelsForDifficulty(difficulty: Difficulty) {
  return levels.filter(level => difficultyForLevel(level) === difficulty);
}
