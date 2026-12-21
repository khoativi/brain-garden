import type { GameController } from '../core/game-registry/liveControllers';

export type GameId = 'memory-cards' | 'position-memory' | 'odd-one-out' | 'number-order' | 'pattern' | 'quick-math' | 'reaction' | 'maze';
export type Category = 'memory' | 'focus' | 'logic' | 'math' | 'reaction' | 'spatial';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type LayoutKind = 'adaptive-grid' | 'question' | 'free-stage' | 'fixed-ratio';
export interface Metric { label: string; value: string }
export interface GameViewProps {
  difficulty: Difficulty;
  controller: GameController;
  paused: boolean;
}
