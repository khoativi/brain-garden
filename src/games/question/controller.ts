import type { GameSession } from '../../core/game-engine/GameSession';
import { snapshotForGame, type GameSessionSnapshot } from '../../core/game-engine/contracts';
import { LiveGameController } from '../../core/game-engine/LiveGameController';
import { formatElapsed } from '../../core/game-engine/resultAdapter';

export interface QuestionState {
  questionIndex: number;
  selectedIndex: number | null;
}

interface Question {
  options: readonly unknown[];
  correctIndex: number;
  explanation: string;
}

type QuestionGameId = 'pattern' | 'quick-math';

export class QuestionController<G extends QuestionGameId, Q extends Question> extends LiveGameController<G, QuestionState> {
  private questionStartedAt: number | null = null;

  constructor(session: GameSession, snapshot: GameSessionSnapshot<G>, private readonly questions: readonly Q[], private readonly feedbackMs: number) {
    super(session, snapshot, { questionIndex: 0, selectedIndex: null });
  }

  get question(): Q { return this.questions[this.state.questionIndex]; }

  select(index: number, questionIndex: number) {
    if (!this.canPlay() || questionIndex !== this.state.questionIndex || this.state.selectedIndex !== null ||
        !Number.isInteger(index) || index < 0 || index >= this.question.options.length) return;
    const correct = index === this.question.correctIndex;
    const metrics = this.metrics;
    const counters = {
      roundsCompleted: metrics.roundsCompleted + 1,
      correct: metrics.correct + Number(correct),
      errors: metrics.errors + Number(!correct),
    };
    const patch = { ...metrics, ...counters };
    if ('answerElapsedMs' in metrics && typeof metrics.answerElapsedMs === 'number') {
      Object.assign(patch, {
        answerElapsedMs: metrics.answerElapsedMs + Math.max(0, this.session.snapshot!.elapsedMs - (this.questionStartedAt ?? 0)),
      });
    }
    if (!this.commit(patch, [correct ? 'game.correct' : 'game.wrong'])) return;
    this.setState({ ...this.state, selectedIndex: index });
    this.activate();
  }

  activate() {
    if (this.gameId === 'quick-math' && this.questionStartedAt === null && this.canPlay()) this.questionStartedAt = this.session.snapshot!.elapsedMs;
    if (this.state.selectedIndex !== null) this.schedule(this.feedbackMs, () => this.nextQuestion());
  }

  private nextQuestion() {
    if (!this.canPlay() || this.state.selectedIndex === null) return;
    this.cancelDelay();
    if (this.state.questionIndex === this.questions.length - 1) {
      this.finish();
      return;
    }
    if (this.gameId === 'quick-math') this.questionStartedAt = this.session.snapshot!.elapsedMs;
    this.setState({ questionIndex: this.state.questionIndex + 1, selectedIndex: null });
  }

  get primary() {
    return {
      label: this.state.questionIndex === this.questions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo',
      disabled: this.state.selectedIndex === null,
      action: () => this.nextQuestion(),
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
