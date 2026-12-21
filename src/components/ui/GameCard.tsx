import type { Level } from '../../core/game-engine/levels';
import { ArtIcon } from '../sprite/ArtIcon';
import type { GameMetadata } from '../../core/game-registry/registry';
import { categoryLabels } from '../../i18n/vi';
import { Sprite } from '../sprite/Sprite';
import { Badge } from './Primitives';
import { CategoryIcon } from './CategoryIcon';

export function GameCard({ game, onSelect, unfinishedLevel, completedLevels = 0, completedPlays = 0 }: {
  game: GameMetadata; onSelect: () => void; unfinishedLevel?: Level; completedLevels?: number; completedPlays?: number;
}) {
  return <button type="button" onClick={onSelect} data-category={game.category} class="group flex min-w-0 flex-col overflow-hidden rounded-panel bg-[#fffafa] text-left shadow-soft transition-all hover:shadow-[0_5px_12px_#a56c8140] active:scale-[.98]">
    <div class="grid aspect-2/1 w-full place-items-center overflow-hidden rounded-panel bg-[color-mix(in_srgb,var(--category-color)_16%,white)] short-desktop:h-[clamp(104px,16vh,130px)] short-desktop:aspect-auto short-desktop:[&>.relative]:h-full short-desktop:[&>.relative]:w-auto!"><Sprite spriteId={game.thumbnailSpriteId} size="100%" aspectRatio={2} /></div>
    <div class="flex w-full min-w-0 flex-1 flex-col gap-1 px-2 py-2 sm:px-3">
      <h3 class="text-base font-black leading-tight tracking-tight text-title md:text-lg">{game.title}</h3>
      <p class="text-sm leading-snug text-muted">{game.description}</p>
      {unfinishedLevel ? <span class="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-control bg-[#fff3dc] px-2 py-1 text-sm font-bold leading-tight text-title"><ArtIcon name="play" size={16} />Đang chơi dở · Level {unfinishedLevel}</span>
        : completedPlays > 0 && <span class="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-control bg-[#eaf6e9] px-2 py-1 text-sm font-bold leading-tight text-success"><ArtIcon name="success" size={16} />{completedLevels ? `Hoàn thành ${completedLevels}/10 level` : 'Đã hoàn thành'}</span>}
      <div class="mt-auto flex flex-wrap items-center justify-between gap-1 pt-1"><Badge category={game.category}><CategoryIcon category={game.category} size={14} />{categoryLabels[game.category]}</Badge><span class="grid size-7 shrink-0 place-items-center rounded-full bg-linear-to-b from-[#ba70f5] to-[#8c43dc] shadow-primary-button [&_.art-glyph]:brightness-0 [&_.art-glyph]:invert sm:size-8"><ArtIcon name="play" size={18} /></span></div>
    </div>
  </button>;
}
