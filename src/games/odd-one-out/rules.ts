import type { OddQuestion } from './generator';

export interface OddState { questionIndex: number; selectedIndex: number | null; correct: boolean | null }

export function evaluateChoice(question: OddQuestion, state: OddState, index: number): boolean | null {
  if (state.selectedIndex !== null || !Number.isInteger(index) || index < 0 || index >= question.sprites.length) return null;
  return index === question.oddIndex;
}
