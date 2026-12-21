import type { GameSession } from '../../core/game-engine/GameSession';
import { snapshotForGame, type GameSessionSnapshot } from '../../core/game-engine/contracts';
import { LiveGameController } from '../../core/game-engine/LiveGameController';
import { formatElapsed } from '../../core/game-engine/resultAdapter';
import { oddOneOutLevels } from './config';
import { generateOddQuestions } from './generator';
import { evaluateChoice, type OddState } from './rules';

export class OddOneOutController extends LiveGameController<'odd-one-out', OddState> {
  readonly config;
  private readonly questions;
  constructor(session: GameSession, snapshot: GameSessionSnapshot<'odd-one-out'>) {
    const config = oddOneOutLevels[snapshot.level];
    super(session, snapshot, { questionIndex: 0, selectedIndex: null, correct: null });
    this.config = config;
    this.questions = session.prepareContent(snapshot.sessionId, random => generateOddQuestions(config.rows * config.columns, config.rounds, config.variation, random, config.rotationDegrees), questions => [JSON.stringify(questions), JSON.stringify(questions[0])]);
  }

  get question() { return this.questions[this.state.questionIndex]; }

  select(index: number, questionIndex: number) {
    if (!this.canPlay() || questionIndex !== this.state.questionIndex) return;
    const correct = evaluateChoice(this.question, this.state, index);
    if (correct === null) return;
    const metrics = this.metrics;
    if (!this.commit({
      roundsCompleted: metrics.roundsCompleted + 1,
      correct: metrics.correct + Number(correct),
      errors: metrics.errors + Number(!correct),
    }, [correct ? 'game.correct' : 'game.wrong'])) return;
    this.setState({ ...this.state, selectedIndex: index, correct });
    this.activate();
  }

  activate() {
    if (this.state.selectedIndex !== null) this.schedule(this.config.feedbackMs, () => this.nextQuestion());
  }

  nextQuestion() {
    if (!this.canPlay() || this.state.selectedIndex === null) return;
    this.cancelDelay();
    if (this.metrics.roundsCompleted === this.config.rounds) {
      this.finish();
      return;
    }
    this.setState({ questionIndex: this.state.questionIndex + 1, selectedIndex: null, correct: null });
  }

  get primary() {
    return {
      label: this.state.questionIndex === this.config.rounds - 1 ? 'Xem kết quả' : 'Câu tiếp theo',
      action: () => this.nextQuestion(),
      disabled: this.state.selectedIndex === null,
    };
  }

  hud(snapshot: GameSessionSnapshot) {
    const metrics = snapshotForGame(snapshot, this.gameId).metrics;
    return [
      { label: 'Câu', value: `${this.state.questionIndex + 1}/${metrics.totalRounds}` },
      { label: 'Đúng', value: String(metrics.correct) },
      { label: 'Thời gian', value: formatElapsed(snapshot.elapsedMs) },
    ];
  }
}
