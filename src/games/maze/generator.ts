import { randomSelection, uniqueRandomSelection, type RandomSource } from '../../core/game-engine/random';
import { cellIndex, cellPoint, directions, inside, type MazeBoard, type Point, type Wall } from './rules';

function carveMaze(columns: number, rows: number, extraPassages: number, decorations: number, random: RandomSource): MazeBoard {
  if (!Number.isInteger(columns) || !Number.isInteger(rows) || columns < 2 || rows < 2) throw new RangeError('Invalid maze dimensions');
  const count = columns * rows;
  const passages = Array<number>(count).fill(0);
  const visited = new Set<number>([0]);
  const stack = [0];
  const open = (from: number, to: number, direction: typeof directions[number]) => {
    passages[from] |= direction.bit;
    passages[to] |= direction.opposite;
  };
  // Randomized depth-first traversal carves a spanning tree, so every cell is reachable.
  while (stack.length) {
    const from = stack[stack.length - 1];
    const point = cellPoint(from, columns);
    const unvisited = directions.flatMap(direction => {
      const next = { x: point.x + direction.dx, y: point.y + direction.dy };
      const index = cellIndex(next, columns);
      return inside(next, columns, rows) && !visited.has(index) ? [{ index, direction }] : [];
    });
    if (!unvisited.length) {
      stack.pop();
      continue;
    }
    const next = randomSelection(unvisited, random);
    open(from, next.index, next.direction);
    visited.add(next.index);
    stack.push(next.index);
  }

  // Easier mazes have some additional routes while difficult mazes retain the full winding tree.
  const candidates: { from: number; to: number; direction: typeof directions[number] }[] = [];
  for (let from = 0; from < count; from++) {
    const point = cellPoint(from, columns);
    for (const direction of directions.filter(item => item.dx === 1 || item.dy === 1)) {
      const next = { x: point.x + direction.dx, y: point.y + direction.dy };
      if (inside(next, columns, rows) && !(passages[from] & direction.bit)) {
        candidates.push({ from, to: cellIndex(next, columns), direction });
      }
    }
  }
  for (const edge of uniqueRandomSelection(candidates, Math.min(extraPassages, candidates.length), random)) {
    open(edge.from, edge.to, edge.direction);
  }

  const walls: Wall[] = [];
  for (let index = 0; index < count; index++) {
    const { x, y } = cellPoint(index, columns);
    const openings = passages[index];
    if (y === 0) walls.push([x, y, x + 1, y]);
    if (x === 0) walls.push([x, y, x, y + 1]);
    if (!(openings & 2)) walls.push([x + 1, y, x + 1, y + 1]);
    if (!(openings & 4)) walls.push([x, y + 1, x + 1, y + 1]);
  }

  const start: Point = { x: 0, y: 0 };
  const goal: Point = { x: columns - 1, y: rows - 1 };
  const decorativeCells = Array.from({ length: count - 2 }, (_, i) => i + 1);
  const plants = uniqueRandomSelection(decorativeCells, Math.min(decorations, decorativeCells.length), random).map(index => cellPoint(index, columns));
  return { columns, rows, start, goal, passages, walls, plants };
}

interface MazeDifficulty {
  minPath: number;
  maxPath: number;
  minJunctions: number;
  minDeadEnds: number;
  minTurns: number;
}

/** Measure the shortest valid route and the branches of the actual carved board. */
export function measureMaze(board: MazeBoard) {
  const start = cellIndex(board.start, board.columns), goal = cellIndex(board.goal, board.columns);
  const previous = new Map<number, { cell: number; direction: number }>();
  const queue = [start];
  const visited = new Set(queue);
  for (let index = 0; index < queue.length; index++) {
    const cell = queue[index];
    const point = cellPoint(cell, board.columns);
    for (const direction of directions) {
      if (!(board.passages[cell] & direction.bit)) continue;
      const next = { x: point.x + direction.dx, y: point.y + direction.dy };
      if (!inside(next, board.columns, board.rows)) continue;
      const neighbor = cellIndex(next, board.columns);
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      previous.set(neighbor, { cell, direction: direction.bit });
      queue.push(neighbor);
    }
  }
  if (!visited.has(goal) || visited.size !== board.columns * board.rows) throw new Error('Disconnected maze');
  let path = 0, turns = 0, lastDirection = 0;
  for (let cell = goal; cell !== start;) {
    const step = previous.get(cell)!;
    if (lastDirection && step.direction !== lastDirection) turns++;
    lastDirection = step.direction;
    path++;
    cell = step.cell;
  }
  const degree = (bits: number) => directions.filter(direction => bits & direction.bit).length;
  const deadEnds = board.passages.filter((bits, cell) => cell !== start && cell !== goal && degree(bits) === 1).length;
  const junctions = board.passages.filter(bits => degree(bits) >= 3).length;
  return { path, turns, deadEnds, junctions };
}

export function generateMaze(columns: number, rows: number, extraPassages: number, decorations: number, random: RandomSource, difficulty: MazeDifficulty): MazeBoard {
  let best: MazeBoard | undefined, bestScore = -Infinity;
  for (let attempt = 0; attempt < 48; attempt++) {
    const board = carveMaze(columns, rows, extraPassages, decorations, random);
    const { path, turns, deadEnds, junctions } = measureMaze(board);
    if (path >= difficulty.minPath && path <= difficulty.maxPath && deadEnds >= difficulty.minDeadEnds && turns >= difficulty.minTurns && junctions >= difficulty.minJunctions) return board;
    const score = Math.min(path / difficulty.minPath, difficulty.maxPath / path, 1) + Math.min(turns / difficulty.minTurns, 1) +
      Math.min(deadEnds / Math.max(1, difficulty.minDeadEnds), 1) + Math.min(junctions / Math.max(1, difficulty.minJunctions), 1);
    if (score > bestScore) { best = board; bestScore = score; }
  }
  return best!;
}
