import { ArtIcon } from '../../components/sprite/ArtIcon';
import { AdaptiveGrid } from '../../core/layouts/AdaptiveGrid';
import type { GameViewProps } from '../../types/game';
import { GridBoard, StagePrompt, TileMark, type TileState, gridCellClass, gameTileStateClass, boardClick, boardKeyDown } from '../GamePresentation';

export default function View({ controller, paused }: GameViewProps) {
  if (controller?.gameId !== 'position-memory') return null;
  const { phase, selected, correct } = controller.state;
  const { columns, rows, markedCells } = controller.config;
  const memorizing = phase === 'preview';
  const feedback = phase === 'feedback';
  const prompt = memorizing ? 'Bước 1 · Ghi nhớ các ô sáng' : feedback ? (correct ? 'Bạn đã nhớ đúng!' : 'Hãy ghi nhớ các ô còn thiếu') : 'Bước 2 · Chọn lại các vị trí';
  const status = memorizing ? `${markedCells} ô cần nhớ` : phase === 'recall' ? `Đã chọn ${selected.length}/${markedCells}` : undefined;
  return <GridBoard prompt={<div role="status"><StagePrompt status={status}>{prompt}</StagePrompt></div>}>
    <AdaptiveGrid count={columns * rows} fixedShape={{ columns, rows }} maxCell={135} gap={7}>
      {Array.from({ length: columns * rows }, (_, index) => {
        const chosen = selected.includes(index);
        const target = ((memorizing && !paused) || feedback) && controller.targets.includes(index);
        const missed = feedback && target && !chosen;
        const marked = memorizing && target || missed;
        const state: TileState = feedback && chosen ? (target ? 'correct' : 'wrong') : phase === 'recall' && chosen ? 'selected' : 'idle';
        return <button type="button" class={`grid-cell ${gridCellClass} ${gameTileStateClass} bg-linear-to-br from-[#ded5f2] to-[#bcb0e1] text-primary-strong shadow-button data-[marked=true]:from-[#fff0a0] data-[marked=true]:to-[#f7c948] data-[marked=true]:shadow-gold-button`} key={index} data-state={state} data-marked={marked}
          aria-label={`Ô ${index + 1}${missed ? ', cần nhớ, chưa chọn' : marked ? ', cần ghi nhớ' : state === 'correct' ? ', đúng' : state === 'wrong' ? ', sai' : ''}`} aria-pressed={marked || state !== 'idle'} aria-disabled={paused || phase !== 'recall'}
          onKeyDown={boardKeyDown} onClick={event => boardClick(event, () => controller.select(index))}>
          {marked && <ArtIcon name="dot" size="43%" />}{state === 'selected' && <ArtIcon name="check" size="46%" />}<TileMark state={state} />
        </button>;
      })}
    </AdaptiveGrid>
  </GridBoard>;
}
