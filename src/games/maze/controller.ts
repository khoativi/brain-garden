import type { GameSession } from '../../core/game-engine/GameSession';
import { snapshotForGame, type GameSessionSnapshot } from '../../core/game-engine/contracts';
import { LiveGameController } from '../../core/game-engine/LiveGameController';
import { formatElapsed } from '../../core/game-engine/resultAdapter';
import { mazeLevels } from './config';
import { generateMaze } from './generator';
import { moveThroughMaze, samePoint, type Direction, type Point } from './rules';

interface MazeState {
  player: Point;
  trail: readonly Point[];
  direction: Direction | null;
  blocked: boolean;
  moveSequence: number;
}

export class MazeController extends LiveGameController<'maze', MazeState> {
  readonly board;
  private lastInputAt = -Infinity;

  constructor(session: GameSession, snapshot: GameSessionSnapshot<'maze'>) {
    const config = mazeLevels[snapshot.level];
    const board = session.prepareContent(snapshot.sessionId, random => generateMaze(config.columns, config.rows, config.extraPassages, config.decorations, random, config), board => JSON.stringify(board.passages));
    super(session, snapshot, { player: board.start, trail: [board.start], direction: null, blocked: false, moveSequence: 0 });
    this.board = board;
  }

  move(direction: Direction) {
    if (!this.canPlay() || this.metrics.reachedGoal) return;
    const elapsed = this.session.snapshot!.elapsedMs;
    if (elapsed - this.lastInputAt < 55) return;
    this.lastInputAt = elapsed;
    const previous = this.state;
    const next = moveThroughMaze(this.board, previous.player, direction);
    if (!next) {
      if (!this.commit({}, ['maze.blocked'])) return;
      this.cancelDelay();
      this.setState({ ...previous, direction, blocked: true, moveSequence: previous.moveSequence + 1 });
      this.activate();
      return;
    }
    const reachedGoal = samePoint(next, this.board.goal);
    if (!this.commit({ steps: this.metrics.steps + 1, reachedGoal: Number(reachedGoal) }, ['maze.move'])) return;
    this.cancelDelay();
    const trail = previous.trail.some(point => samePoint(point, next)) ? previous.trail : [...previous.trail, next];
    this.setState({ player: next, trail, direction, blocked: false, moveSequence: previous.moveSequence + 1 });
    if (reachedGoal) this.finish();
  }

  activate() {
    if (!this.canPlay()) return;
    if (this.metrics.reachedGoal) { this.finish(); return; }
    if (this.state.blocked) this.schedule(220, () => this.setState({ ...this.state, blocked: false }));
  }

  hud(snapshot: GameSessionSnapshot) {
    const metrics = snapshotForGame(snapshot, this.gameId).metrics;
    return [
      { label: 'Thời gian', value: formatElapsed(snapshot.elapsedMs) },
      { label: 'Bước', value: String(metrics.steps) },
      { label: 'Cấp độ', value: `Level ${snapshot.level}` },
    ];
  }
}
