import type { GameSession } from '../../core/game-engine/GameSession';
import { snapshotForGame, type GameSessionSnapshot } from '../../core/game-engine/contracts';
import { LiveGameController } from '../../core/game-engine/LiveGameController';
import { formatElapsed } from '../../core/game-engine/resultAdapter';
import { numberOrderLevels } from './config';
import { generateNumberBoard } from './generator';
import { evaluateNumber, type NumberState } from './rules';

export class NumberOrderController extends LiveGameController<'number-order', NumberState> {
  readonly config;
  readonly board;
  constructor(session: GameSession, snapshot: GameSessionSnapshot<'number-order'>) {
    const config = numberOrderLevels[snapshot.level];
    super(session, snapshot, { next: config.start, wrong: null });
    this.config = config;
    this.board = session.prepareContent(snapshot.sessionId, random => generateNumberBoard(config.rows * config.columns, random, config.start, config.step));
  }

  select(number: number) {
    if (!this.canPlay()) return;
    const correct = evaluateNumber(this.board, this.state, number);
    if (correct === null) return;
    const metrics = this.metrics;
    if (!this.commit({
      numbersFound: metrics.numbersFound + Number(correct),
      errors: metrics.errors + Number(!correct),
    }, [correct ? 'game.correct' : 'game.wrong'])) return;
    this.cancelDelay();
    if (correct) {
      this.setState({ next: this.state.next + this.config.step, wrong: null });
      this.activate();
    } else {
      this.setState({ ...this.state, wrong: number });
      this.activate();
    }
  }

  activate() {
    if (!this.canPlay()) return;
    if (this.metrics.numbersFound === this.metrics.totalNumbers) { this.finish(); return; }
    if (this.state.wrong !== null) this.schedule(this.config.feedbackMs, () => this.setState({ ...this.state, wrong: null }));
  }

  hud(snapshot: GameSessionSnapshot) {
    const metrics = snapshotForGame(snapshot, this.gameId).metrics;
    return [
      { label: 'Số cần tìm', value: metrics.numbersFound === metrics.totalNumbers ? 'Xong' : String(this.state.next) },
      { label: 'Tiến độ', value: `${metrics.numbersFound}/${metrics.totalNumbers}` },
      { label: 'Thời gian', value: formatElapsed(snapshot.elapsedMs) },
      { label: 'Lỗi', value: String(metrics.errors) },
    ];
  }
}
