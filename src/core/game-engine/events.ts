import type { GameId } from '../../types/game';
import type { PauseReason } from './contracts';

const gameplayEvents = [
  'game.correct', 'game.wrong', 'card.flip', 'game.match',
  'game.targetHit', 'maze.move', 'maze.blocked',
] as const;
export type GameplayEventName = typeof gameplayEvents[number];
export function isGameplayEvent(name: string): name is GameplayEventName {
  return (gameplayEvents as readonly string[]).includes(name);
}

export type GameEventName = GameplayEventName |
  'game.start' | 'game.pause' | 'game.resume' | 'game.restart' |
  'game.finish' | 'game.record' | 'game.abort';

export interface GameEvent {
  readonly type: GameEventName;
  readonly sessionId: string;
  readonly gameId: GameId;
  readonly actionId: string;
  readonly sequence: number;
  readonly elapsedMs: number;
  readonly reason?: PauseReason;
}

export type GameEventListener = (event: GameEvent) => void;

export class GameEvents {
  private listeners = new Set<GameEventListener>();
  subscribe(listener: GameEventListener) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
  publish(event: GameEvent) {
    for (const listener of [...this.listeners]) {
      try { listener(event); }
      catch (error) { console.error('BrainGarden game event listener failed', error); }
    }
  }
  clear() { this.listeners.clear(); }
}
