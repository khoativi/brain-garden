import { defaultLevel, difficultyForLevel, levelsForDifficulty, type Level } from '../../core/game-engine/levels';
import { describeLevel } from '../../core/game-registry/levelDetails';
import { getGameContract } from '../../core/game-registry/registry';
import { storedData } from '../../core/storage/repository';
import { configSignature, describeRecord } from '../../core/records/comparators';
import type { PlayMode } from '../../core/storage/models';
import { ArtIcon } from '../sprite/ArtIcon';
import type { GameMetadata } from '../../core/game-registry/registry';
import { difficultyLabels } from '../../i18n/vi';
import type { GameId } from '../../types/game';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Badge, DifficultySelector } from '../ui/Primitives';
import { Sprite } from '../sprite/Sprite';
import { GuidePreview } from './GuidePreview';

const stepArt: Record<GameId, readonly string[]> = {
  'memory-cards': ['controls/hand', 'common/brand', 'memory/apple'],
  'position-memory': ['controls/grid', 'common/brand', 'controls/check'],
  'odd-one-out': ['common/target', 'memory/cat-gray', 'controls/hand'],
  'number-order': ['controls/hash', 'controls/hand', 'controls/success'],
  pattern: ['common/puzzle', 'common/brand', 'controls/check'],
  'quick-math': ['common/calculator', 'common/brand', 'controls/success'],
  reaction: ['controls/hourglass', 'reaction/target', 'common/lightning'],
  maze: ['maze/player', 'maze/plant', 'maze/goal'],
};

export function GameGuide({ game, open, level, onLevel, onStart, onClose, inGame = false, fixedDifficulty = false, mode = 'free' }: {
  game: GameMetadata; open: boolean; level: Level; onLevel: (level: Level) => void; onStart: () => void; onClose: () => void; inGame?: boolean; fixedDifficulty?: boolean; mode?: PlayMode;
}) {
  const difficulty = difficultyForLevel(level);
  const contract = getGameContract(game.id);
  const best = storedData.value.records.find(item => item.gameId === game.id && item.level === level && item.mode === mode &&
    item.rulesVersion === contract.rulesVersion && item.configKey === configSignature(contract.levels[level]));
  const descriptions = { easy: 'Level 1–3', medium: 'Level 4–6', hard: 'Level 7–10' };
  return <Dialog kind="guide" open={open} title="Hướng dẫn trò chơi" icon={<Sprite spriteId="common/gamepad" size={42} />} onClose={onClose}
    footer={<Button variant="success" class="min-h-12 min-w-[min(280px,100%)] text-lg! font-black! short-landscape:min-h-11" onClick={onStart}><ArtIcon name="play" size={25} />{inGame ? 'Tiếp tục chơi' : 'Bắt đầu chơi'}</Button>}>
    <div class="grid min-w-0 grid-cols-1 items-center gap-3 sm:grid-cols-2 short-landscape:grid-cols-2">
      <div class="mx-auto grid w-full max-w-80 min-w-0 justify-items-center gap-1.5 rounded-panel bg-surface p-2 shadow-soft sm:max-w-none" data-category={game.category}>
        <div class="grid aspect-2/1 w-full overflow-hidden rounded-control bg-primary-soft has-[.guide-mini-maze]:aspect-3/2"><GuidePreview gameId={game.id} /></div>
        <h3 class="text-center text-base font-black">{game.title}</h3>
      </div>
      <ol class="grid min-w-0 gap-2">{game.guide.map((step, i) => <li key={step} class="grid min-h-12 grid-cols-[25px_34px_minmax(0,1fr)] items-center gap-2 rounded-control bg-linear-to-b from-white to-[#f7f1fd] p-2 text-sm leading-snug text-title shadow-button sm:min-h-14 sm:grid-cols-[29px_43px_minmax(0,1fr)] max-sm:[&>.relative]:max-w-[34px] short-landscape:min-h-11 short-landscape:p-1.5"><span class="grid size-6 place-items-center rounded-full bg-linear-to-b from-[#c784fa] to-[#9344e2] text-sm font-black text-white shadow-soft sm:size-7">{i + 1}</span><Sprite spriteId={stepArt[game.id][i] ?? game.thumbnailSpriteId} size={42} /><strong>{step}</strong></li>)}</ol>
    </div>
    {inGame || fixedDifficulty
      ? <div class="flex flex-wrap items-center justify-between gap-2 rounded-control bg-lavender p-3 text-sm font-bold text-title shadow-soft [&>span:first-child]:flex [&>span:first-child]:items-center [&>span:first-child]:gap-1.5"><span><ArtIcon name="chart" size={23} />{inGame ? 'Độ khó hiện tại' : 'Độ khó của thử thách'}</span><Badge category={game.category}>{difficultyLabels[difficulty]} · Level {level}</Badge></div>
       : <><DifficultySelector value={difficulty} onChange={value => onLevel(defaultLevel(value))} options={game.difficulties} descriptions={descriptions} />
        <fieldset class="grid gap-2 rounded-panel bg-surface p-2.5 shadow-soft">
          <legend class="px-1 text-base font-black text-title">Chọn level</legend>
          <div class="grid grid-cols-[repeat(var(--level-count),minmax(0,1fr))] gap-2" style={{ '--level-count': levelsForDifficulty(difficulty).length }}>
            {levelsForDifficulty(difficulty).map(item => <Button key={item} variant={item === level ? 'primary' : 'secondary'} aria-pressed={item === level} onClick={() => onLevel(item)} class="min-h-11! px-1!">Level {item}</Button>)}
          </div>
        </fieldset></>}
    <div class="grid gap-1 rounded-control bg-lavender p-3 text-sm text-title">
      <strong>Level {level} · {describeLevel(game.id, level)}</strong>
      {best && <span class="flex items-center gap-1.5 font-bold text-primary-strong"><Sprite spriteId="common/trophy" size={23} />Kỷ lục: {describeRecord(best)}</span>}
    </div>
  </Dialog>;
}
