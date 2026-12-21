export interface NumberState {
  next: number;
  wrong: number | null;
}

export function evaluateNumber(board: readonly number[], state: NumberState, number: number): boolean | null {
  if (state.wrong === number || !board.includes(number) || number < state.next) return null;
  return number === state.next;
}
