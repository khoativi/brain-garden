import { useCallback, useEffect, useRef } from 'preact/hooks';
import { ArtIcon } from '../../components/sprite/ArtIcon';
import { FixedRatioStage } from '../../core/layouts/FixedRatioStage';
import { Sprite } from '../../components/sprite/Sprite';
import { audioService } from '../../core/audio/AudioService';
import { settings } from '../../core/settings/settings';
import type { GameViewProps } from '../../types/game';
import type { MazeController } from './controller';
import { directions, type Direction, type Point } from './rules';

function MazeSurface({ controller, paused }: { controller: MazeController; paused: boolean }) {
  const { player, trail, direction, blocked, moveSequence } = controller.state;
  const { columns, rows, goal, walls, plants } = controller.board;
  const actor = useRef<HTMLSpanElement>(null);
  const movement = useRef<Animation | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);

  const choose = useCallback((key: Direction) => {
    if (paused) return;
    audioService.activate();
    controller.move(key);
  }, [controller, paused]);

  useEffect(() => {
    function keyDown(event: KeyboardEvent) {
      if (paused || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.matches('input,textarea,select,[contenteditable]')) return;
      const item = directions.find(item => item.key === event.key || item.alias === event.key.toLowerCase());
      if (!item) return;
      event.preventDefault();
      if (!event.repeat) choose(item.key);
    }
    window.addEventListener('keydown', keyDown);
    return () => window.removeEventListener('keydown', keyDown);
  }, [paused, choose]);

  useEffect(() => {
    movement.current?.cancel();
    if (paused || !blocked || !direction || !actor.current?.animate || settings.value.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const item = directions.find(item => item.key === direction)!;
    const offset = `translate(${item.dx * 8}%, ${item.dy * 8}%)`;
    movement.current = actor.current.animate([
      { transform: 'translate(-50%, -50%)' },
      { transform: `translate(-50%, -50%) ${offset}` },
      { transform: 'translate(-50%, -50%)' },
    ], { duration: 180, easing: 'ease-out' });
    return () => movement.current?.cancel();
  }, [moveSequence, paused, blocked, direction]);

  useEffect(() => { if (paused) gesture.current = null; }, [paused]);

  const position = ({ x, y }: Point) => ({
    left: `${(x + .5) / columns * 100}%`,
    top: `${(y + .5) / rows * 100}%`,
    width: `${70 / Math.max(columns, rows)}%`,
  });
  const dpadOrder = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'] as const;
  return <FixedRatioStage ratio={columns / rows} controls={<div class="grid min-w-0 content-center justify-items-center gap-1 text-primary-strong">
    <div class="text-sm font-extrabold">Điều khiển</div>
    <div class="grid grid-cols-[repeat(3,minmax(44px,54px))] grid-rows-[repeat(2,minmax(44px,54px))] gap-1.5 max-md:grid-cols-[repeat(3,44px)] max-md:grid-rows-[repeat(2,44px)]">
      {dpadOrder.map(key => {
        const item = directions.find(candidate => candidate.key === key)!;
        return <button type="button" key={key} class="grid min-h-11 min-w-11 place-items-center rounded-control bg-linear-to-b from-white to-lavender text-primary-strong shadow-button transition-transform active:scale-95 data-[active=true]:ring-2 data-[active=true]:ring-primary data-[active=true]:bg-primary-soft data-[direction=ArrowUp]:col-start-2 data-[direction=ArrowUp]:row-start-1 data-[direction=ArrowLeft]:col-start-1 data-[direction=ArrowLeft]:row-start-2 data-[direction=ArrowDown]:col-start-2 data-[direction=ArrowDown]:row-start-2 data-[direction=ArrowRight]:col-start-3 data-[direction=ArrowRight]:row-start-2"
          data-direction={key} data-active={direction === key} aria-label={`Di chuyển ${item.label.toLowerCase()}`} aria-disabled={paused}
          onClick={() => choose(key)}><ArtIcon name={item.icon} size={24} /></button>;
      })}
    </div>
    <small class="text-center text-sm leading-tight text-muted">Phím mũi tên / WASD</small>
  </div>}>
    <div class="relative size-full touch-none overflow-hidden rounded-xl bg-[#fbf7e5] shadow-[inset_0_0_0_5px_var(--color-primary),0_3px_0_#b7a1e1]"
      aria-label={`Mê cung ${columns} cột, ${rows} hàng. Nhân vật ở cột ${player.x + 1}, hàng ${player.y + 1}. Đích ở cột ${goal.x + 1}, hàng ${goal.y + 1}.`}
      onPointerDown={event => {
        if (paused || event.pointerType === 'mouse' || !event.isPrimary) return;
        gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={event => {
        const start = gesture.current;
        gesture.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        if (!start || start.id !== event.pointerId || paused) return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        choose(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'ArrowRight' : 'ArrowLeft' : dy > 0 ? 'ArrowDown' : 'ArrowUp');
      }} onPointerCancel={() => { gesture.current = null; }}>
      <div class="maze-grid" style={{ backgroundSize: `${100 / columns}% ${100 / rows}%` }} />
      {trail.map(point => <span class="maze-trail" key={`${point.x},${point.y}`} style={position(point)} />)}
      {plants.map(point => <span class="maze-plant" key={`${point.x},${point.y}`} style={{ ...position(point), width: `${35 / columns}%` }}><Sprite spriteId="maze/plant" size="100%" /></span>)}
      <svg viewBox={`0 0 ${columns} ${rows}`} preserveAspectRatio="none" class="maze-walls" aria-hidden="true">{walls.map(([x1,y1,x2,y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth=".13" strokeLinecap="round" />)}</svg>
      <span class="maze-goal" style={position(goal)}><Sprite spriteId="maze/goal" size="100%" label="Đích đến" /></span>
      <span class={`maze-player ${paused ? '' : 'transition-[left,top] duration-100'}`} ref={actor} data-preview={blocked ? 'wrong' : player.x === goal.x && player.y === goal.y ? 'correct' : 'playing'} style={position(player)}><Sprite spriteId="maze/player" size="100%" label="Nhân vật cáo" /></span>
    </div>
  </FixedRatioStage>;
}

export default function View({ controller, paused }: GameViewProps) {
  if (controller?.gameId !== 'maze') return null;
  return <MazeSurface controller={controller} paused={paused} />;
}
