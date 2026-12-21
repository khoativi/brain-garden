import type { Level } from './levels';
import type { Difficulty, GameId } from '../../types/game';

export type SessionStatus = 'idle' | 'ready' | 'playing' | 'paused' | 'finished' | 'aborted';
export type PauseReason = 'manual' | 'overlay' | 'visibility';
export type ResultStatus = 'finished' | 'aborted';

export interface QuestionMetrics {
  roundsCompleted: number;
  totalRounds: number;
  correct: number;
  errors: number;
}

export interface GameMetricsById {
  'memory-cards': { flips: number; pairsFound: number; totalPairs: number };
  'position-memory': { roundsCompleted: number; roundsCorrect: number; totalRounds: number; cellsCorrect: number; cellsTotal: number; errors: number };
  'odd-one-out': QuestionMetrics;
  'number-order': { numbersFound: number; totalNumbers: number; errors: number };
  pattern: QuestionMetrics;
  'quick-math': QuestionMetrics & { answerElapsedMs: number };
  reaction: { roundsCompleted: number; totalRounds: number; validHits: number; earlyStarts: number; missed: number; averageReactionMs: number | null; fastestReactionMs: number | null; lastReactionMs: number | null };
  maze: { steps: number; reachedGoal: number };
}

export interface SessionIdentity<G extends GameId = GameId> {
  readonly sessionId: string;
  readonly gameId: G;
  readonly difficulty: Difficulty;
  readonly seed: string;
  readonly level?: Level;
  readonly contentSignature?: string;
  readonly rulesVersion: number;
}

export interface GameSessionSnapshot<G extends GameId = GameId> extends SessionIdentity<G> {
  readonly level: Level;
  readonly status: SessionStatus;
  readonly startedAt: number | null;
  readonly finishedAt: number | null;
  readonly elapsedMs: number;
  readonly metrics: Readonly<GameMetricsById[G]>;
  readonly pauseReason?: PauseReason;
}

/** The session engine pairs the metric shape with its game ID when it creates the snapshot. */
function isSnapshotForGame<G extends GameId>(snapshot: GameSessionSnapshot, gameId: G): snapshot is GameSessionSnapshot<G> {
  return snapshot.gameId === gameId;
}

export function snapshotForGame<G extends GameId>(snapshot: GameSessionSnapshot | null, gameId: G): GameSessionSnapshot<G> {
  if (!snapshot || !isSnapshotForGame(snapshot, gameId)) throw new Error(`Session snapshot does not match ${gameId}`);
  return snapshot;
}

export type GameResult<G extends GameId = GameId> = {
  [K in G]: SessionIdentity<K> & {
    readonly status: ResultStatus;
    readonly startedAt: number | null;
    readonly finishedAt: number;
    readonly elapsedMs: number;
    readonly metrics: Readonly<GameMetricsById[K]>;
  }
}[G];

export interface DifficultyConfig {
  readonly [key: string]: number | string | boolean | null | readonly string[];
}

export interface GameContract<G extends GameId, C extends DifficultyConfig = DifficultyConfig> {
  readonly gameId: G;
  readonly rulesVersion: number;
  readonly levels: Readonly<Record<Level, Readonly<C>>>;
  readonly initialMetrics: (level: Level) => GameMetricsById[G];
}
