import { Sprite } from '../../components/sprite/Sprite';
import { AdaptiveGrid } from '../../core/layouts/AdaptiveGrid';
import type { GameViewProps } from '../../types/game';
import { objectLabels } from './sprites';
import { type TileState, GridBoard, TileMark, gridCellClass, boardClick, boardKeyDown } from '../GamePresentation';

export default function View({ controller, paused }: GameViewProps) {
  if (controller?.gameId !== 'memory-cards') return null;
  const { cards, locked } = controller.state;
  return <GridBoard><AdaptiveGrid count={cards.length} allowedColumns={[2,3,4,5,6,7,8]} maxCell={140} gap={7}>
    {cards.map((card, index) => {
      const shown = card.status !== 'hidden';
      const state: TileState = card.status === 'matched' ? 'matched' : shown ? locked ? 'wrong' : 'selected' : 'idle';
      return <button type="button" class={`memory-tile grid-cell group border-0 bg-transparent perspective-[550px] ${gridCellClass}`} key={index} data-state={state} aria-pressed={shown}
        aria-disabled={paused || locked || shown}
        aria-label={shown ? `Thẻ ${index + 1}: ${objectLabels[card.sprite]}${card.status === 'matched' ? ', đã ghép' : state === 'wrong' ? ', sai' : ''}` : `Lật thẻ ${index + 1}`}
        onKeyDown={boardKeyDown} onClick={event => boardClick(event, () => controller.flip(index))}>
        <span class="card-flip relative grid size-full min-h-0 min-w-0" data-flipped={shown}>
          <span class="card-face absolute inset-0 grid place-items-center overflow-hidden rounded-control bg-linear-to-br from-[#c18ef9] via-[#a56be6] to-[#8345cb] shadow-primary-button max-md:rounded-xl [&>.relative]:opacity-65 [&>.relative]:brightness-125"><Sprite spriteId="common/brand" size="48%" /></span>
          <span class="card-face card-face-back absolute inset-0 grid place-items-center overflow-hidden rounded-control bg-[#fffdf6] shadow-button group-data-[state=matched]:bg-[#f0f8e2] group-data-[state=wrong]:bg-[#fff0ef] max-md:rounded-xl"><Sprite spriteId={`memory/${card.sprite}`} size="82%" /><TileMark state={state} /></span>
        </span>
      </button>;
    })}
  </AdaptiveGrid></GridBoard>;
}
