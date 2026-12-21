export type PositionPhase = 'preview' | 'recall' | 'feedback';

export interface PositionState {
  phase: PositionPhase;
  roundIndex: number;
  selected: readonly number[];
  correct: boolean | null;
}

export function togglePosition(selected: readonly number[], index: number, cellCount: number, limit: number): readonly number[] | null {
  if (!Number.isInteger(index) || index < 0 || index >= cellCount) return null;
  if (selected.includes(index)) return selected.filter(cell => cell !== index);
  return selected.length < limit ? [...selected, index] : null;
}

export function evaluatePositions(targets: readonly number[], selected: readonly number[]) {
  const correctPositions = targets.filter(index => selected.includes(index)).length;
  const exact = correctPositions === targets.length && selected.length === targets.length;
  return { correctPositions, exact, errors: targets.length - correctPositions };
}
