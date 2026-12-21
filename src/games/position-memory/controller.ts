import type { GameSession } from '../../core/game-engine/GameSession';
import { snapshotForGame, type GameSessionSnapshot } from '../../core/game-engine/contracts';
import { LiveGameController } from '../../core/game-engine/LiveGameController';
import { positionMemoryLevels } from './config';
import { generatePositionRounds } from './generator';
import { evaluatePositions, togglePosition, type PositionState } from './rules';

export class PositionMemoryController extends LiveGameController<'position-memory', PositionState> {
  readonly config;
  private readonly rounds;
  private lastSelection: { index: number; elapsedMs: number } | null = null;
  constructor(session: GameSession, snapshot: GameSessionSnapshot<'position-memory'>) {
    const config = positionMemoryLevels[snapshot.level];
    super(session, snapshot, { phase: 'preview', roundIndex: 0, selected: [], correct: null });
    this.config = config;
    this.rounds = session.prepareContent(snapshot.sessionId, random => generatePositionRounds(config.columns * config.rows, config.markedCells, config.rounds, random), rounds => [JSON.stringify(rounds[0]), JSON.stringify(rounds)]);
  }

  get targets() { return this.rounds[this.state.roundIndex]; }

  activate() {
    if (this.state.phase === 'preview') this.schedule(this.config.memorizeMs, () => this.recall());
    if (this.state.phase === 'feedback') this.schedule(this.config.feedbackMs, () => this.nextRound());
  }

  recall() {
    if (!this.canPlay() || this.state.phase !== 'preview') return;
    this.cancelDelay();
    this.setState({ ...this.state, phase: 'recall' });
  }

  select(index: number) {
    if (!this.canPlay() || this.state.phase !== 'recall') return;
    const elapsedMs = this.session.snapshot!.elapsedMs;
    if (this.lastSelection?.index === index && elapsedMs - this.lastSelection.elapsedMs < 180) return;
    const selected = togglePosition(this.state.selected, index, this.config.columns * this.config.rows, this.config.markedCells);
    if (selected) {
      this.lastSelection = { index, elapsedMs };
      this.setState({ ...this.state, selected });
    }
  }

  submit() {
    if (!this.canPlay() || this.state.phase !== 'recall' || this.state.selected.length !== this.config.markedCells) return;
    const evaluation = evaluatePositions(this.targets, this.state.selected);
    const metrics = this.metrics;
    if (!this.commit({
      roundsCompleted: metrics.roundsCompleted + 1,
      roundsCorrect: metrics.roundsCorrect + Number(evaluation.exact),
      cellsCorrect: metrics.cellsCorrect + evaluation.correctPositions,
      cellsTotal: metrics.cellsTotal + this.targets.length,
      errors: metrics.errors + evaluation.errors,
    }, [evaluation.exact ? 'game.correct' : 'game.wrong'])) return;
    this.setState({ ...this.state, phase: 'feedback', correct: evaluation.exact });
    this.activate();
  }

  private nextRound() {
    if (!this.canPlay() || this.state.phase !== 'feedback') return;
    this.cancelDelay();
    if (this.metrics.roundsCompleted === this.config.rounds) {
      this.finish();
      return;
    }
    this.lastSelection = null;
    this.setState({ phase: 'preview', roundIndex: this.state.roundIndex + 1, selected: [], correct: null });
    this.activate();
  }

  get primary() {
    if (this.state.phase === 'preview') return { label: 'Tôi đã ghi nhớ!', action: () => this.recall() };
    if (this.state.phase === 'recall') return { label: 'Xác nhận', action: () => this.submit(), disabled: this.state.selected.length !== this.config.markedCells };
    return { label: this.state.roundIndex === this.config.rounds - 1 ? 'Xem kết quả' : 'Tiếp tục', action: () => this.nextRound() };
  }

  hud(snapshot: GameSessionSnapshot) {
    const metrics = snapshotForGame(snapshot, this.gameId).metrics;
    return [
      { label: 'Vòng', value: `${this.state.roundIndex + 1}/${metrics.totalRounds}` },
      { label: 'Số ô cần nhớ', value: String(this.config.markedCells) },
      { label: 'Đúng/tổng', value: metrics.cellsTotal ? `${metrics.cellsCorrect}/${metrics.cellsTotal}` : '—' },
      { label: 'Cấp độ', value: `Level ${snapshot.level}` },
    ];
  }
}
