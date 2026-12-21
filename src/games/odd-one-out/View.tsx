import { AdaptiveGrid } from '../../core/layouts/AdaptiveGrid';
import { Sprite } from '../../components/sprite/Sprite';
import { objectLabels } from '../memory-cards/sprites';
import type { GameViewProps } from '../../types/game';
import { GridBoard, StagePrompt, TileMark, type TileState, gridCellClass, gameTileStateClass, boardClick, boardKeyDown } from '../GamePresentation';

export default function View({ controller, paused }: GameViewProps) {
  if (controller?.gameId !== 'odd-one-out') return null;
  const { selectedIndex, questionIndex } = controller.state;
  const { sprites, rotations, oddIndex } = controller.question;
  const { columns, rows } = controller.config;
  const answered = selectedIndex !== null;
  return <GridBoard prompt={<StagePrompt>Tìm hình khác biệt!</StagePrompt>}>
    <AdaptiveGrid count={sprites.length} fixedShape={{ columns, rows }} maxCell={120} gap={6}>
      {sprites.map((sprite, index) => {
        const state: TileState = answered ? index === oddIndex ? 'correct' : index === selectedIndex ? 'wrong' : 'idle' : 'idle';
        return <button key={index} type="button" class={`grid-cell ${gridCellClass} ${gameTileStateClass} bg-[#fffdf9] shadow-button`} data-state={state}
          aria-label={`Hình ${index + 1}: ${objectLabels[sprite]}${rotations[index] ? `, xoay ${rotations[index]} độ` : ''}${state === 'correct' ? ', đúng' : state === 'wrong' ? ', sai' : ''}`}
          aria-pressed={state !== 'idle'} aria-disabled={paused || answered}
          onKeyDown={boardKeyDown} onClick={event => boardClick(event, () => controller.select(index, questionIndex))}>
          <span class="grid size-[79%] place-items-center" style={{ transform: `rotate(${rotations[index]}deg)` }}><Sprite spriteId={`memory/${sprite}`} size="100%" /></span><TileMark state={state} />
        </button>;
      })}
    </AdaptiveGrid>
  </GridBoard>;
}
