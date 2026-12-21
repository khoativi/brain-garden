import type { GameSession } from '../../core/game-engine/GameSession';
import { snapshotForGame, type GameSessionSnapshot } from '../../core/game-engine/contracts';
import { LiveGameController } from '../../core/game-engine/LiveGameController';
import { seededRandom } from '../../core/game-engine/random';
import { reactionLevels } from './config';
import { generateReactionRounds, generateSeparatedTrial, type ReactionTrial } from './generator';
import { measureResponse, type ReactionOutcome } from './rules';

interface ReactionState {
  phase: 'waiting' | 'target' | 'feedback';
  attempt: number;
  roundIndex: number;
  trial: ReactionTrial;
  outcome: ReactionOutcome | null;
  reactionMs: number | null;
}

const formatMs = (ms: number | null) => ms === null ? '—' : `${Math.round(ms)} ms`;

export class ReactionController extends LiveGameController<'reaction', ReactionState> {
  readonly config;
  private readonly seed: string;
  private retryIndex = 0;
  private readonly trials: readonly ReactionTrial[];
  private shownAt: number | null = null;
  private readonly unsubscribePause: () => void;

  constructor(session: GameSession, snapshot: GameSessionSnapshot<'reaction'>) {
    const config = reactionLevels[snapshot.level];
    const trials = session.prepareContent(snapshot.sessionId, random => generateReactionRounds(config.rounds, config.minWaitMs, config.maxWaitMs, random));
    const seed = session.snapshot!.seed;
    super(session, snapshot, {
      phase: 'waiting', roundIndex: 0, attempt: 0,
      trial: trials[0],
      outcome: null, reactionMs: null,
    });
    this.config = config;
    this.seed = seed;
    this.trials = trials;
    // Invalidate synchronously when the engine pauses, before a queued input can be measured.
    this.unsubscribePause = session.events.subscribe(event => {
      if (event.sessionId === this.sessionId && event.type === 'game.pause' && this.state.phase === 'target') {
        this.resetAttempt(this.state.roundIndex);
      }
    });
  }

  private resetAttempt(roundIndex: number) {
    this.cancelDelay();
    this.shownAt = null;
    const advancing = roundIndex !== this.state.roundIndex;
    if (advancing) this.retryIndex = 0;
    else this.retryIndex++;
    // An interruption replaces only the current measurement. Future rounds retain the seeded plan.
    const trial = advancing ? this.trials[roundIndex] :
      generateSeparatedTrial(this.config.minWaitMs, this.config.maxWaitMs,
        seededRandom(`${this.seed}:round:${roundIndex}:retry:${this.retryIndex}`),
        this.state.trial, this.trials[roundIndex + 1]);
    this.setState({
      phase: 'waiting', roundIndex, attempt: this.state.attempt + 1,
      trial,
      outcome: null, reactionMs: null,
    });
  }

  activate() {
    if (!this.canPlay()) return;
    const { phase, attempt, trial } = this.state;
    if (phase === 'waiting') {
      this.schedule(trial.waitMs, () => {
        if (this.state.attempt !== attempt || this.state.phase !== 'waiting') return;
        this.setState({ ...this.state, phase: 'target' });
        // A bounded presentation fallback prevents a stalled stage from leaving a session open forever.
        this.schedule(this.config.targetWindowMs, () => this.complete(attempt, 'timeout', null));
      });
    } else if (phase === 'feedback') {
      this.schedule(this.config.feedbackMs, () => this.nextRound());
    }
  }

  /** Called by the view at the frame that presents the actual target element. */
  markDisplayed(attempt: number, displayedAt: number) {
    if (!this.canPlay() || this.state.phase !== 'target' || this.state.attempt !== attempt || this.shownAt !== null) return false;
    this.cancelDelay();
    this.shownAt = displayedAt;
    this.schedule(this.config.targetWindowMs, () => this.complete(attempt, 'timeout', null));
    return this.state.phase === 'target' && this.state.attempt === attempt && this.shownAt !== null;
  }

  invalidateTarget(attempt: number) {
    if (!this.canPlay() || this.state.phase !== 'target' || this.state.attempt !== attempt) return;
    this.resetAttempt(this.state.roundIndex);
    this.activate();
  }

  respond(attempt: number, inputAt: number, hitTarget: boolean) {
    if (!this.canPlay() || this.state.attempt !== attempt || this.state.phase === 'feedback') return;
    const response = measureResponse(this.shownAt, inputAt, this.config.targetWindowMs, hitTarget);
    this.complete(attempt, response.outcome, response.reactionMs);
  }

  private complete(attempt: number, outcome: ReactionOutcome, reactionMs: number | null) {
    if (!this.canPlay() || this.state.attempt !== attempt || this.state.phase === 'feedback') return;
    const metrics = this.metrics;
    const validHits = metrics.validHits + Number(outcome === 'hit');
    const averageReactionMs = reactionMs === null ? metrics.averageReactionMs :
      ((metrics.averageReactionMs ?? 0) * metrics.validHits + reactionMs) / validHits;
    const fastestReactionMs = reactionMs === null ? metrics.fastestReactionMs :
      Math.min(metrics.fastestReactionMs ?? reactionMs, reactionMs);
    if (!this.commit({
      roundsCompleted: metrics.roundsCompleted + 1,
      validHits, earlyStarts: metrics.earlyStarts + Number(outcome === 'early'),
      missed: metrics.missed + Number(outcome === 'miss' || outcome === 'timeout'),
      lastReactionMs: reactionMs, averageReactionMs, fastestReactionMs,
    }, [outcome === 'hit' ? 'game.targetHit' : 'game.wrong'])) return;
    this.cancelDelay();
    this.shownAt = null;
    this.setState({ ...this.state, phase: 'feedback', outcome, reactionMs });
    this.activate();
  }

  private nextRound() {
    if (!this.canPlay() || this.state.phase !== 'feedback') return;
    this.cancelDelay();
    if (this.metrics.roundsCompleted === this.metrics.totalRounds) {
      this.finish();
      return;
    }
    this.resetAttempt(this.state.roundIndex + 1);
    this.activate();
  }

  get primary() {
    return {
      label: this.state.phase !== 'feedback' ? 'Sẵn sàng' : this.state.roundIndex === this.config.rounds - 1 ? 'Xem kết quả' : 'Lượt tiếp theo',
      action: () => this.nextRound(),
      disabled: this.state.phase !== 'feedback',
    };
  }

  hud(snapshot: GameSessionSnapshot) {
    const metrics = snapshotForGame(snapshot, this.gameId).metrics;
    return [
      { label: 'Lượt', value: `${this.state.roundIndex + 1}/${metrics.totalRounds}` },
      { label: 'Lần gần nhất', value: formatMs(metrics.lastReactionMs) },
      { label: 'Trung bình', value: formatMs(metrics.averageReactionMs) },
      { label: 'Sớm/trượt', value: String(metrics.earlyStarts + metrics.missed) },
    ];
  }

  dispose() {
    this.unsubscribePause();
    this.shownAt = null;
    super.dispose();
  }
}
