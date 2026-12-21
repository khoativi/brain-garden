import { AdaptiveGrid } from '../../core/layouts/AdaptiveGrid';
import type { GameViewProps } from '../../types/game';
import { GridBoard, TileMark, type TileState, gridCellClass, gameTileStateClass, boardClick, boardKeyDown } from '../GamePresentation';

export default function View({ controller, paused }: GameViewProps) {
  if (controller?.gameId !== 'number-order') return null;
  const { next, wrong } = controller.state;
  const { columns, rows, step } = controller.config;
  return <GridBoard>
    <AdaptiveGrid count={controller.board.length} fixedShape={{ columns, rows }} maxCell={116} gap={5}>
      {controller.board.map(number => {
        const state: TileState = number === wrong ? 'wrong' : number === next - step ? 'correct' : number < next ? 'matched' : 'idle';
        return <button key={number} type="button" class={`grid-cell ${gridCellClass} ${gameTileStateClass} bg-linear-to-br from-[#f4effb] to-[#e6def6] text-[length:clamp(1rem,4.5vmin,2.2rem)] leading-none text-primary-strong shadow-button`} data-state={state}
          aria-label={`Số ${number}${state === 'matched' || state === 'correct' ? ', đã tìm' : state === 'wrong' ? ', sai' : ''}`}
          aria-pressed={state !== 'idle'} aria-disabled={paused || number < next || number === wrong}
          onKeyDown={boardKeyDown} onClick={event => boardClick(event, () => controller.select(number))}>
          {number}<TileMark state={state} />
        </button>;
      })}
    </AdaptiveGrid>
  </GridBoard>;
}
