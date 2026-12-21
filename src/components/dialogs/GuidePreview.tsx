import { Sprite } from '../sprite/Sprite';
import { ArtIcon } from '../sprite/ArtIcon';
import type { GameId } from '../../types/game';
import { mazeGuideIllustration } from './guideIllustrations';

const miniBoard = 'guide-mini-board grid h-full w-full min-h-0 place-items-center overflow-hidden rounded-xl p-2';
const miniTiles = `${miniBoard} grid-cols-4 auto-rows-fr gap-1 bg-primary-soft`;
const tile = 'grid size-full min-h-0 place-items-center rounded-lg bg-linear-to-b from-white to-[#eae0f8] text-sm font-black text-title shadow-soft';
const marked = 'bg-linear-to-b! from-[#fff5ad]! to-[#ffd657]! shadow-gold-button!';
const miniQuestion = `${miniBoard} content-center gap-2 bg-[#edf4ff] [&>div]:w-full`;
const questionRow = 'grid grid-cols-4 gap-1';
const answer = 'grid min-h-7 place-items-center rounded-lg bg-white text-sm font-black text-title';
export function GuidePreview({ gameId }: { gameId: GameId }) {
  if (gameId === 'maze') {
    const { columns, rows, walls, trail, player, goal, plants } = mazeGuideIllustration;
    const position = ({ x, y }: { x: number; y: number }) => ({ left: `${(x + .5) / columns * 100}%`, top: `${(y + .5) / rows * 100}%` });
    return <div class="guide-mini-maze relative size-full overflow-hidden rounded-xl bg-[#fbf8f3] shadow-[inset_0_0_0_4px_#8a43d8]" aria-hidden="true">
      <div class="maze-grid" style={{ backgroundSize: `${100 / columns}% ${100 / rows}%` }} />
      {trail.map((item, i) => <span key={i} class="maze-trail" style={position(item)} />)}
      {plants.map((item, i) => <span key={i} class="maze-plant" style={position(item)}><Sprite spriteId="maze/plant" size="100%" /></span>)}
      <svg class="maze-walls" viewBox={`0 0 ${columns} ${rows}`} preserveAspectRatio="none">{walls.map(([x1,y1,x2,y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth=".19" strokeLinecap="round" />)}</svg>
      <span class="maze-player" style={position(player)}><Sprite spriteId="maze/player" size="100%" /></span>
      <span class="maze-goal" style={position(goal)}><Sprite spriteId="maze/goal" size="100%" /></span>
    </div>;
  }
  if (gameId === 'quick-math') return <div class={miniQuestion}><strong class="text-xl font-black text-title">12 + 8 = ?</strong><div class={questionRow}>{['16','18','20','22'].map(value => <span key={value} class={`${answer} ${value === '20' ? marked : ''}`}>{value}</span>)}</div></div>;
  if (gameId === 'pattern') return <div class={miniQuestion}><div class="flex items-center justify-center gap-1">{['circle','triangle','circle','triangle'].map((shape, i) => <Sprite key={i} spriteId={`controls/shape-${shape}`} size="19%" />)}<strong class="text-xl font-black">?</strong></div><div class={questionRow}>{['circle','triangle','square','diamond'].map(shape => <span class={answer} key={shape}><Sprite spriteId={`controls/shape-${shape}`} size="70%" /></span>)}</div></div>;
  if (gameId === 'reaction') return <div class={`${miniBoard} bg-[radial-gradient(circle,#d9c3fb,#886bc8)]`}><Sprite spriteId="reaction/target" size="39%" /></div>;
  if (gameId === 'number-order') return <div class={miniTiles}>{[8,3,11,6,1,9,4,7].map(number => <span class={`${tile} text-lg ${number === 1 ? marked : ''}`} key={number}>{number}</span>)}</div>;
  if (gameId === 'position-memory') return <div class={miniTiles}>{Array.from({length: 12}, (_,i) => <span key={i} class={`${tile} from-[#cfc1ee] to-[#ad96dc] ${[1,6,8].includes(i) ? marked : ''}`} />)}</div>;
  if (gameId === 'odd-one-out') return <div class={`${miniBoard} grid-cols-3 auto-rows-fr gap-1 bg-[#fff3f1]`}>{['cat','cat','cat','cat','cat-gray','cat'].map((name,i) => <span class={`${tile} from-[#fff8f5] to-[#fff8f5]`} key={i}><Sprite spriteId={`memory/${name}`} size="90%" /></span>)}</div>;
  return <div class={miniTiles}>{['apple','back','back','apple','back','grape','back','grape'].map((name,i) => <span key={i} class={`${tile} ${name === 'back' ? 'from-[#bc8df2] to-[#9258d8] shadow-raised' : ''}`}>{name === 'back' ? <ArtIcon name="star" size="48%" /> : <Sprite spriteId={`memory/${name}`} size="82%" />}</span>)}</div>;
}
