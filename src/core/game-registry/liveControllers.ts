import type { GameSession } from '../game-engine/GameSession';
import { snapshotForGame, type GameSessionSnapshot } from '../game-engine/contracts';
import { MemoryCardsController } from '../../games/memory-cards/controller';
import { PositionMemoryController } from '../../games/position-memory/controller';
import { OddOneOutController } from '../../games/odd-one-out/controller';
import { NumberOrderController } from '../../games/number-order/controller';
import { PatternController } from '../../games/pattern/controller';
import { QuickMathController } from '../../games/quick-math/controller';
import { ReactionController } from '../../games/reaction/controller';
import { MazeController } from '../../games/maze/controller';

export type GameController =
  | MemoryCardsController | PositionMemoryController | OddOneOutController | NumberOrderController
  | PatternController | QuickMathController | ReactionController | MazeController;

export function createLiveController(session: GameSession, snapshot: GameSessionSnapshot): GameController {
  switch (snapshot.gameId) {
    case 'memory-cards': return new MemoryCardsController(session, snapshotForGame(snapshot, 'memory-cards'));
    case 'position-memory': return new PositionMemoryController(session, snapshotForGame(snapshot, 'position-memory'));
    case 'odd-one-out': return new OddOneOutController(session, snapshotForGame(snapshot, 'odd-one-out'));
    case 'number-order': return new NumberOrderController(session, snapshotForGame(snapshot, 'number-order'));
    case 'pattern': return new PatternController(session, snapshotForGame(snapshot, 'pattern'));
    case 'quick-math': return new QuickMathController(session, snapshotForGame(snapshot, 'quick-math'));
    case 'reaction': return new ReactionController(session, snapshotForGame(snapshot, 'reaction'));
    case 'maze': return new MazeController(session, snapshotForGame(snapshot, 'maze'));
  }
}
