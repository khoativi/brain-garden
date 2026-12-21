export interface Point { x: number; y: number }
export type Direction = 'ArrowUp' | 'ArrowRight' | 'ArrowDown' | 'ArrowLeft';
export type Wall = readonly [number, number, number, number];

export const directions = [
  { key: 'ArrowUp', alias: 'w', label: 'Lên', icon: 'arrow-up', dx: 0, dy: -1, bit: 1, opposite: 4 },
  { key: 'ArrowRight', alias: 'd', label: 'Phải', icon: 'arrow-right', dx: 1, dy: 0, bit: 2, opposite: 8 },
  { key: 'ArrowDown', alias: 's', label: 'Xuống', icon: 'arrow-down', dx: 0, dy: 1, bit: 4, opposite: 1 },
  { key: 'ArrowLeft', alias: 'a', label: 'Trái', icon: 'arrow-left', dx: -1, dy: 0, bit: 8, opposite: 2 },
] as const;

export interface MazeBoard {
  columns: number;
  rows: number;
  start: Point;
  goal: Point;
  passages: readonly number[];
  walls: readonly Wall[];
  plants: readonly Point[];
}

export function inside(point: Point, columns: number, rows: number) {
  return Number.isInteger(point.x) && Number.isInteger(point.y) && point.x >= 0 && point.x < columns && point.y >= 0 && point.y < rows;
}

export function cellIndex(point: Point, columns: number) { return point.y * columns + point.x; }
export function cellPoint(index: number, columns: number): Point { return { x: index % columns, y: Math.floor(index / columns) }; }
export function samePoint(a: Point, b: Point) { return a.x === b.x && a.y === b.y; }

export function moveThroughMaze(board: MazeBoard, player: Point, key: Direction): Point | null {
  if (!inside(player, board.columns, board.rows)) return null;
  const direction = directions.find(item => item.key === key);
  if (!direction) return null;
  const next = { x: player.x + direction.dx, y: player.y + direction.dy };
  if (!inside(next, board.columns, board.rows)) return null;
  if (!(board.passages[cellIndex(player, board.columns)] & direction.bit) ||
      !(board.passages[cellIndex(next, board.columns)] & direction.opposite)) return null;
  return next;
}
