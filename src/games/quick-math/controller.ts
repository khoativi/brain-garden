import type { GameSession } from '../../core/game-engine/GameSession';
import type { GameSessionSnapshot } from '../../core/game-engine/contracts';
import { QuestionController } from '../question/controller';
import { quickMathLevels } from './config';
import { generateMathQuestions, type MathQuestion } from './generator';

export class QuickMathController extends QuestionController<'quick-math', MathQuestion> {
  constructor(session: GameSession, snapshot: GameSessionSnapshot<'quick-math'>) {
    const config = quickMathLevels[snapshot.level];
    super(session, snapshot, session.prepareContent(snapshot.sessionId, random => generateMathQuestions(config, random), questions => [JSON.stringify(questions.map(question => question.expression)), questions[0].expression]), config.feedbackMs);
  }
}
