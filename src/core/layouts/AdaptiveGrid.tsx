import type { ComponentChildren, JSX } from 'preact';
import { useElementSize } from '../responsive/useElementSize';

export interface GridShape { columns: number; rows: number }
interface GridOptions {
  count: number;
  width: number;
  height: number;
  gap: number;
  minCell: number;
  maxCell: number;
  fixedShape?: GridShape;
  allowedColumns?: readonly number[];
  preferredColumns?: number;
}

export function fitGrid(options: GridOptions) {
  const { count, width, height, gap, minCell, maxCell, fixedShape, allowedColumns, preferredColumns } = options;
  const columns = allowedColumns ?? Array.from({ length: count }, (_, index) => index + 1);
  const shapes = fixedShape ? [fixedShape] : columns
    .filter(column => Number.isInteger(column) && column > 0 && column <= count)
    .map(column => ({ columns: column, rows: Math.ceil(count / column) }));
  const candidates = shapes.filter(shape => shape.rows > 0 && shape.columns > 0 && shape.rows * shape.columns >= count)
    .map(shape => {
      // Compact spacing first, preserving the minimum touch target and fixed board shape.
      const horizontal = shape.columns > 1 ? (width - shape.columns * minCell) / (shape.columns - 1) : gap;
      const vertical = shape.rows > 1 ? (height - shape.rows * minCell) / (shape.rows - 1) : gap;
      const fittedGap = Math.max(Math.min(gap, 2), Math.min(gap, Math.floor(horizontal), Math.floor(vertical)));
      return {
        ...shape,
        gap: fittedGap,
        size: Math.floor(Math.min(maxCell, (width - fittedGap * (shape.columns - 1)) / shape.columns, (height - fittedGap * (shape.rows - 1)) / shape.rows)),
      };
    });
  const preferred = preferredColumns ?? (width > height * 1.45 ? 8 : 4);
  candidates.sort((a, b) => b.size - a.size || Math.abs(a.columns - preferred) - Math.abs(b.columns - preferred) || a.columns - b.columns);
  const best = candidates[0] ?? { columns: 1, rows: Math.max(1, count), gap, size: 0 };
  return { ...best, size: Math.max(minCell, best.size) };
}

interface Props extends Omit<GridOptions, 'width' | 'height' | 'gap' | 'minCell' | 'maxCell'> {
  children: ComponentChildren;
  gap?: number;
  minCell?: number;
  maxCell?: number;
}
export function AdaptiveGrid({ children, gap = 6, minCell = 44, maxCell = 112, ...options }: Props) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const { columns, rows, size, gap: fittedGap } = fitGrid({ ...options, width, height, gap, minCell, maxCell });
  const style = { '--grid-gap': `${fittedGap}px`, gridTemplateColumns: `repeat(${columns}, ${size}px)`, gridTemplateRows: `repeat(${rows}, ${size}px)` } as JSX.CSSProperties;
  return <div class="grid size-full min-h-0 min-w-0 overflow-auto overscroll-contain" ref={ref}><div class="m-auto grid h-max w-max min-w-0 gap-[var(--grid-gap)]" style={style}>{children}</div></div>;
}
