import type { MemorySprite } from './sprites';

export type CardStatus = 'hidden' | 'revealed' | 'matched';
export interface MemoryCard { sprite: MemorySprite; status: CardStatus }
export interface MemoryState { cards: readonly MemoryCard[]; revealed: readonly number[]; locked: boolean }

export function revealCard(state: MemoryState, index: number) {
  if (state.locked || state.cards[index]?.status !== 'hidden') return null;
  const revealed = [...state.revealed, index];
  const pair = revealed.length === 2;
  const matched = pair && state.cards[revealed[0]].sprite === state.cards[revealed[1]].sprite;
  const cards = state.cards.map((card, i): MemoryCard => {
    if (matched && revealed.includes(i)) return { ...card, status: 'matched' };
    return i === index ? { ...card, status: 'revealed' } : card;
  });
  return { state: { cards, revealed: matched ? [] : revealed, locked: pair && !matched }, pair, matched };
}

export function hideMismatch(state: MemoryState): MemoryState {
  return {
    cards: state.cards.map(card => card.status === 'revealed' ? { ...card, status: 'hidden' } : card),
    revealed: [],
    locked: false,
  };
}
