import { signal, type Signal } from '@preact/signals';
import type { GameId, Metric } from '../../types/game';
import { snapshotForGame, type GameMetricsById, type GameSessionSnapshot } from './contracts';
import type { GameplayEventName } from './events';
import type { GameSession } from './GameSession';

export interface PrimaryGameAction {
  label: string;
  disabled?: boolean;
  action: () => void;
}

/** Local game state is synchronous so two clicks cannot both act on a stale render. */
export abstract class LiveGameController<G extends GameId, S> {
  private readonly stateSignal: Signal<S>;
  private cancelPending?: () => void;
  private disposed = false;
  private actionSequence = 0;
  readonly sessionId: string;
  readonly gameId: G;

  protected constructor(
    protected readonly session: GameSession,
    snapshot: GameSessionSnapshot<G>,
    initial: S,
  ) {
    this.sessionId = snapshot.sessionId;
    this.gameId = snapshot.gameId;
    this.stateSignal = signal(initial);
  }

  get state(): S { return this.stateSignal.value; }
  protected setState(state: S) { this.stateSignal.value = state; }
  protected get metrics(): Readonly<GameMetricsById[G]> {
    return snapshotForGame(this.session.snapshot, this.gameId).metrics;
  }

  protected canPlay() {
    return !this.disposed && this.session.canPlay(this.sessionId);
  }

  protected commit(metrics: Partial<GameMetricsById[G]>, events: readonly GameplayEventName[] = []) {
    if (!this.canPlay()) return false;
    return this.session.commitAction(this.sessionId, `input:${++this.actionSequence}`, { metrics, events });
  }

  /** Exactly one pending phase transition per controller, using the engine's active clock. */
  protected schedule(ms: number, callback: () => void) {
    if (this.cancelPending || !this.canPlay()) return;
    this.cancelPending = this.session.delay(this.sessionId, ms, () => {
      this.cancelPending = undefined;
      if (this.canPlay()) callback();
    }) ?? undefined;
  }

  protected cancelDelay() {
    this.cancelPending?.();
    this.cancelPending = undefined;
  }

  protected finish() { this.session.finish(this.sessionId); }

  /** Called on start/resume. Controller-specific schedulers must be idempotent. */
  activate() {}
  dispose() {
    this.disposed = true;
    this.cancelDelay();
  }

  abstract hud(snapshot: GameSessionSnapshot): readonly Metric[];
  get primary(): PrimaryGameAction | undefined { return undefined; }
}
