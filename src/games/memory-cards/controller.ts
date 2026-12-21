import type { GameSession } from '../../core/game-engine/GameSession';
import { snapshotForGame, type GameSessionSnapshot } from '../../core/game-engine/contracts';
import { LiveGameController } from '../../core/game-engine/LiveGameController';
import { formatElapsed } from '../../core/game-engine/resultAdapter';
import type { GameplayEventName } from '../../core/game-engine/events';
import { memoryCardsLevels } from './config';
import { generateMemoryDeck } from './generator';
import { revealCard, hideMismatch, type MemoryState } from './rules';

export class MemoryCardsController extends LiveGameController<'memory-cards', MemoryState> {
  private readonly config;
  constructor(session: GameSession, snapshot: GameSessionSnapshot<'memory-cards'>) {
    const config = memoryCardsLevels[snapshot.level];
    super(session, snapshot, {
      cards: session.prepareContent(snapshot.sessionId, random => generateMemoryDeck(config.cardCount, random, config.similarity), deck => [JSON.stringify(deck.map(sprite => deck.indexOf(sprite))), JSON.stringify([...new Set(deck)].sort())]).map(sprite => ({ sprite, status: 'hidden' })),
      revealed: [], locked: false,
    });
    this.config = config;
  }

  flip(index: number) {
    if (!this.canPlay()) return;
    const move = revealCard(this.state, index);
    if (!move) return;
    const pairsFound = this.metrics.pairsFound + Number(move.matched);
    const events: GameplayEventName[] = ['card.flip'];
    if (move.pair) events.push(move.matched ? 'game.match' : 'game.wrong');
    if (!this.commit({ flips: this.metrics.flips + 1, pairsFound }, events)) return;
    this.setState(move.state);
    this.activate();
  }

  activate() {
    if (!this.canPlay()) return;
    if (this.metrics.pairsFound === this.metrics.totalPairs) { this.finish(); return; }
    if (this.state.locked) this.schedule(this.config.mismatchDelayMs, () => this.setState(hideMismatch(this.state)));
  }

  hud(snapshot: GameSessionSnapshot) {
    const metrics = snapshotForGame(snapshot, this.gameId).metrics;
    return [
      { label: 'Thời gian', value: formatElapsed(snapshot.elapsedMs) },
      { label: 'Lượt lật', value: String(metrics.flips) },
      { label: 'Số cặp', value: `${metrics.pairsFound}/${metrics.totalPairs}` },
    ];
  }
}
