import type { GameId } from '../../types/game';
import type { GameContract } from '../game-engine/contracts';
import { memoryCardsContract } from '../../games/memory-cards/config';
import { positionMemoryContract } from '../../games/position-memory/config';
import { oddOneOutContract } from '../../games/odd-one-out/config';
import { numberOrderContract } from '../../games/number-order/config';
import { patternContract } from '../../games/pattern/config';
import { quickMathContract } from '../../games/quick-math/config';
import { reactionContract } from '../../games/reaction/config';
import { mazeContract } from '../../games/maze/config';

const contracts: { [G in GameId]: GameContract<G> } = {
  'memory-cards': memoryCardsContract,
  'position-memory': positionMemoryContract,
  'odd-one-out': oddOneOutContract,
  'number-order': numberOrderContract,
  pattern: patternContract,
  'quick-math': quickMathContract,
  reaction: reactionContract,
  maze: mazeContract,
};

export function getGameContract<G extends GameId>(gameId: G): GameContract<G> {
  return contracts[gameId];
}
