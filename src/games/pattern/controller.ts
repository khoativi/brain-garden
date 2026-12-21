import type { GameSession } from '../../core/game-engine/GameSession';
import type { GameSessionSnapshot } from '../../core/game-engine/contracts';
import { QuestionController } from '../question/controller';
import { patternLevels } from './config';
import { generatePatternQuestions, type PatternQuestion } from './generator';

export class PatternController extends QuestionController<'pattern', PatternQuestion> {
  constructor(session: GameSession, snapshot: GameSessionSnapshot<'pattern'>) {
    const config = patternLevels[snapshot.level];
    super(session, snapshot, session.prepareContent(snapshot.sessionId, random => generatePatternQuestions(config, random), questions => [JSON.stringify(questions.map(question => question.sequence)), JSON.stringify(questions[0].sequence)]), config.feedbackMs);
  }
}
