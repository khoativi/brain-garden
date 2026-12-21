import { contentSignature, prepareReplayContent, type ContentIdentity } from './replay';
import { difficultyForLevel, type Level } from './levels';
import type { GameId } from '../../types/game';
import type { GameContract, GameMetricsById, GameResult, GameSessionSnapshot, PauseReason, SessionStatus } from './contracts';
import { GameTimer, type RoundTimer } from './GameTimer';
import { GameEvents, isGameplayEvent, type GameEventListener, type GameEventName, type GameplayEventName } from './events';
import { createSeed, seededRandom, type RandomSource } from './random';

type Listener<G extends GameId> = (snapshot: GameSessionSnapshot<G>) => void;

export interface GameSessionOptions<G extends GameId> {
  gameId: G;
  level: Level;
  contract: GameContract<G>;
  seed?: string;
  now?: () => number;
  wallNow?: () => number;
  isVisible?: () => boolean;
}

export interface GameAction<G extends GameId> {
  metrics?: Partial<GameMetricsById[G]>;
  events?: readonly GameplayEventName[];
}

/** Owns session state and time. Game rules submit accepted actions using a stable action ID. */
export class GameSession<G extends GameId = GameId> {
  private readonly eventBus = new GameEvents();
  readonly events = { subscribe: (listener: GameEventListener) => this.eventBus.subscribe(listener) };
  private readonly timer: GameTimer;
  private current: GameSessionSnapshot<G> | null = null;
  private terminalResult: GameResult<G> | null = null;
  private listeners = new Set<Listener<G>>();
  private acceptedActions = new Set<string>();
  private sequence = 0;
  private recordEmitted = false;
  private disposed = false;
  private delivering = false;
  private nullableMetrics = new Set<string>();
  private randomSource: RandomSource | undefined;
  private readonly wallNow: () => number;
  private readonly isVisible: () => boolean;

  private readonly options: Readonly<GameSessionOptions<G>>;

  constructor(options: GameSessionOptions<G>) {
    if (options.contract.gameId !== options.gameId) throw new Error('Game contract does not match the session');
    this.options = Object.freeze({ ...options });
    this.wallNow = options.wallNow ?? Date.now;
    this.isVisible = options.isVisible ?? (() => true);
    this.timer = new GameTimer(options.now, () => this.canPlay());
  }

  get status(): SessionStatus { return this.current?.status ?? 'idle'; }
  get snapshot(): GameSessionSnapshot<G> | null {
    return this.current && Object.freeze({ ...this.current, elapsedMs: this.timer.elapsedMs });
  }
  get result(): GameResult<G> | null { return this.terminalResult; }
  get config() { return this.options.contract.levels[this.options.level]; }

  subscribe(listener: Listener<G>) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  prepare(): GameSessionSnapshot<G> | null {
    if (this.disposed || this.delivering || this.status !== 'idle') return null;
    return this.createSession();
  }

  private createSession(): GameSessionSnapshot<G> {
    const { gameId, level, contract } = this.options;
    const difficulty = difficultyForLevel(level);
    const seed = this.options.seed ?? createSeed();
    this.timer.reset();
    this.acceptedActions.clear();
    this.sequence = 0;
    this.recordEmitted = false;
    this.terminalResult = null;
    this.randomSource = seededRandom(seed);
    const metrics = contract.initialMetrics(level);
    this.nullableMetrics = new Set(Object.entries(metrics).filter(([, value]) => value === null).map(([key]) => key));
    this.current = Object.freeze({
      sessionId: createSeed(), gameId, difficulty, level, rulesVersion: contract.rulesVersion, seed,
      status: 'ready', startedAt: null, finishedAt: null, elapsedMs: 0,
      metrics: Object.freeze<GameMetricsById[G]>(metrics),
    });
    this.notify();
    return this.snapshot!;
  }

  /** Generate once, before starting. Free play can retry a new seed; fixed challenges never retry across sessions. */
  prepareContent<T>(sessionId: string, generate: (random: RandomSource) => T, signature: (value: T) => ContentIdentity = contentSignature): T {
    if (!this.isCurrent(sessionId) || this.status !== 'ready' || this.current!.contentSignature !== undefined) {
      throw new Error('Content must be generated once for a ready session');
    }
    const { gameId, level, rulesVersion, seed } = this.current!;
    const prepared = prepareReplayContent(`${gameId}:${level}:${rulesVersion}`, seed, this.options.seed !== undefined, generate, signature);
    this.current = Object.freeze({ ...this.current!, seed: prepared.seed, contentSignature: prepared.signature });
    this.randomSource = seededRandom(prepared.seed);
    return prepared.content;
  }

  start(sessionId: string): boolean {
    if (!this.isCurrent(sessionId) || this.status !== 'ready' || !this.isVisible()) return false;
    this.current = { ...this.current!, status: 'playing', startedAt: this.wallNow() };
    this.timer.start();
    this.emit('game.start', 'start');
    this.notify();
    return true;
  }

  pause(sessionId: string, reason: PauseReason = 'manual'): boolean {
    if (!this.isCurrent(sessionId) || this.status !== 'playing') return false;
    this.timer.pause();
    this.current = { ...this.current!, status: 'paused', pauseReason: reason };
    this.emit('game.pause', `pause:${this.sequence + 1}`, reason);
    this.notify();
    return true;
  }

  resume(sessionId: string): boolean {
    if (!this.isCurrent(sessionId) || this.status !== 'paused' || !this.isVisible()) return false;
    this.current = { ...this.current!, status: 'playing', pauseReason: undefined };
    this.timer.resume();
    this.emit('game.resume', `resume:${this.sequence + 1}`);
    this.notify();
    return true;
  }

  restart(sessionId: string): GameSessionSnapshot<G> | null {
    if (!this.isCurrent(sessionId)) return null;
    if (this.status === 'ready' || this.status === 'playing' || this.status === 'paused') this.abort(sessionId);
    this.createSession();
    this.emit('game.restart', 'restart');
    return this.snapshot;
  }

  /** Use while preparing a board or processing an accepted game action, never while rendering. */
  random(sessionId: string): RandomSource | null {
    if (!this.isCurrent(sessionId) || !this.randomSource || !['ready', 'playing'].includes(this.status)) return null;
    const source = this.randomSource;
    return () => {
      if (!this.isCurrent(sessionId) || (this.status !== 'ready' && !this.canPlay())) {
        throw new Error('Session random source is inactive');
      }
      return source();
    };
  }

  canPlay(sessionId = this.current?.sessionId): boolean {
    if (!sessionId || !this.isCurrent(sessionId) || this.status !== 'playing') return false;
    if (!this.isVisible()) {
      this.pause(sessionId, 'visibility');
      return false;
    }
    return true;
  }

  /** A controller validates game rules first, then commits one logical action. */
  commitAction(sessionId: string, actionId: string, action: GameAction<G>): boolean {
    if (!this.canPlay(sessionId) || !actionId || this.acceptedActions.has(actionId)) return false;
    if (action.events?.some(event => !isGameplayEvent(event))) return false;
    if (action.metrics && !this.mergeMetrics(action.metrics)) return false;
    this.acceptedActions.add(actionId);
    for (const name of new Set(action.events ?? [])) this.emit(name, actionId);
    this.notify();
    return true;
  }

  delay(sessionId: string, ms: number, callback: () => void): (() => void) | null {
    if (!this.canPlay(sessionId)) return null;
    return this.timer.delay(ms, () => { if (this.canPlay(sessionId)) callback(); });
  }

  countdown(sessionId: string, ms: number, onExpire: () => void): RoundTimer | null {
    return this.round(sessionId, ms, onExpire);
  }

  round(sessionId: string, durationMs: number | null = null, onExpire?: () => void): RoundTimer | null {
    if (!this.canPlay(sessionId)) return null;
    return this.timer.round(durationMs, () => { if (this.canPlay(sessionId)) onExpire?.(); });
  }

  finish(sessionId: string, finalMetrics?: Partial<GameMetricsById[G]>): GameResult<G> | null {
    if (!this.isCurrent(sessionId) || (this.status !== 'playing' && this.status !== 'paused')) return null;
    if (this.status === 'playing' ? !this.canPlay(sessionId) : !this.isVisible()) return null;
    if (finalMetrics && !this.mergeMetrics(finalMetrics)) return null;
    return this.end('finished');
  }

  abort(sessionId: string): GameResult<G> | null {
    if (!this.isCurrent(sessionId) || !['ready', 'playing', 'paused'].includes(this.status)) return null;
    return this.end('aborted');
  }

  /** Record detection belongs to a separate service. Only a finished session can emit this once. */
  announceRecord(sessionId: string): boolean {
    if (!this.isCurrent(sessionId) || this.status !== 'finished' || this.recordEmitted) return false;
    this.recordEmitted = true;
    this.emit('game.record', 'record');
    return true;
  }

  dispose() {
    if (this.disposed || this.delivering) return;
    if (this.current) this.abort(this.current.sessionId);
    this.disposed = true;
    this.timer.cleanup();
    this.listeners.clear();
    this.eventBus.clear();
  }

  private end(status: 'finished' | 'aborted'): GameResult<G> {
    this.timer.cleanup();
    const { pauseReason: _, ...snapshot } = this.current!;
    const terminal = Object.freeze({ ...snapshot, status, finishedAt: this.wallNow(), elapsedMs: this.timer.elapsedMs });
    this.current = terminal;
    // The initialized contract and gameId are linked by G for the lifetime of this session.
    this.terminalResult = terminal as GameResult<G>;
    this.emit(status === 'finished' ? 'game.finish' : 'game.abort', status);
    this.notify();
    return this.terminalResult;
  }

  private mergeMetrics(patch: Partial<GameMetricsById[G]>) {
    const existing = this.current!.metrics;
    for (const [key, value] of Object.entries(patch)) {
      if (!Object.hasOwn(existing, key)) return false;
      if (value === null ? !this.nullableMetrics.has(key) : typeof value !== 'number' || !Number.isFinite(value) || value < 0) return false;
    }
    this.current = {
      ...this.current!,
      metrics: Object.freeze<Readonly<GameMetricsById[G]>>(Object.assign({}, existing, patch)),
    };
    return true;
  }

  private isCurrent(sessionId: string) {
    return !this.disposed && !this.delivering && this.current?.sessionId === sessionId;
  }

  private emit(type: GameEventName, actionId: string, reason?: PauseReason) {
    const snapshot = this.snapshot!;
    this.delivering = true;
    try {
      this.eventBus.publish(Object.freeze({
        type, actionId, sessionId: snapshot.sessionId, gameId: snapshot.gameId,
        sequence: ++this.sequence, elapsedMs: snapshot.elapsedMs, reason,
      }));
    } finally {
      this.delivering = false;
    }
  }

  private notify() {
    const snapshot = this.snapshot!;
    this.delivering = true;
    try {
      for (const listener of [...this.listeners]) {
        try { listener(snapshot); }
        catch (error) { console.error('BrainGarden session listener failed', error); }
      }
    } finally {
      this.delivering = false;
    }
  }
}
