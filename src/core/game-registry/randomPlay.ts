import { randomSelection } from '../game-engine/random';
import { lastCompletedGame } from '../storage/repository';
import { games } from './registry';

export function chooseRandomGame(exclude = lastCompletedGame()) {
  const candidates = games.filter(game => game.id !== exclude);
  return randomSelection(candidates.length ? candidates : games);
}
