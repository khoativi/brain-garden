import type { ComponentChildren, JSX } from 'preact';
import { useEffect } from 'preact/hooks';
import { ArtIcon } from '../components/sprite/ArtIcon';
import { audioService } from '../core/audio/AudioService';

export const gridCellClass = 'relative grid min-h-0 min-w-0 place-items-center rounded-control p-0 font-extrabold transition-transform active:scale-95 max-md:rounded-xl';
export const gameTileStateClass = 'data-[state=selected]:ring-1 data-[state=selected]:ring-primary data-[state=correct]:bg-[#e8f6d8] data-[state=correct]:bg-none data-[state=correct]:text-success data-[state=correct]:shadow-[inset_0_-2px_3px_#9cc98b55,0_3px_5px_#74ab6133] data-[state=matched]:bg-[#e8f6d8] data-[state=matched]:bg-none data-[state=matched]:text-success data-[state=wrong]:bg-[#fce8eb] data-[state=wrong]:bg-none data-[state=wrong]:text-danger data-[state=wrong]:shadow-danger-button';
export const questionCardClass = 'question-card grid min-h-[min(100%,210px)] w-full min-w-0 max-w-[650px] content-center justify-items-center gap-4 rounded-panel bg-linear-to-b from-white to-[#f8f2fd] p-3 shadow-soft max-md:min-h-0 max-md:gap-3 max-md:p-2';
export type TileState = 'idle' | 'selected' | 'correct' | 'wrong' | 'matched';
export function TileMark({ state }: { state: TileState }) {
  if (state !== 'correct' && state !== 'wrong' && state !== 'matched') return null;
  const icon = state === 'wrong' ? 'error' : 'success';
  return <span class="pointer-events-none absolute top-0.5 right-0.5 z-1 grid size-5 place-items-center rounded-full sm:size-6" aria-hidden="true"><ArtIcon name={icon} size="100%" /></span>;
}

export function StagePrompt({ children, status }: { children: ComponentChildren; status?: string }) {
  return <div class="stage-prompt flex min-w-0 flex-wrap items-center justify-center gap-1.5 p-0.5 text-center"><strong class="rounded-full bg-linear-to-b from-[#fff2b1] to-sunlit px-3 py-1.5 text-sm font-extrabold leading-tight text-sunlit-ink md:text-base short-landscape:px-2 short-landscape:py-1">{children}</strong>{status && <span class="text-sm font-extrabold text-primary-strong">{status}</span>}</div>;
}

export function GridBoard({ children, prompt }: { children: ComponentChildren; prompt?: ComponentChildren }) {
  return <div class={`grid size-full min-h-0 min-w-0 gap-1 overflow-hidden p-1 md:p-1.5 ${prompt ? 'grid-rows-[auto_minmax(0,1fr)] short-landscape:grid-cols-[minmax(100px,.40fr)_minmax(0,1fr)] short-landscape:grid-rows-[minmax(0,1fr)] short-landscape:items-center' : 'grid-rows-[minmax(0,1fr)]'}`}>{prompt}<div class="size-full min-h-0 min-w-0">{children}</div></div>;
}

export function QuestionChoices({ answers, correctIndex, selectedIndex, questionIndex, paused, onSelect }: {
  answers: readonly ComponentChildren[];
  correctIndex: number;
  selectedIndex: number | null;
  questionIndex: number;
  paused: boolean;
  onSelect: (index: number, questionIndex: number) => void;
}) {
  const locked = paused || selectedIndex !== null;
  useEffect(() => {
    function keyDown(event: KeyboardEvent) {
      if (locked || event.repeat || event.altKey || event.ctrlKey || event.metaKey || !/^[1-4]$/.test(event.key)) return;
      if (event.target instanceof HTMLElement && event.target.matches('input,textarea,select,[contenteditable]')) return;
      event.preventDefault();
      audioService.activate();
      onSelect(Number(event.key) - 1, questionIndex);
    }
    window.addEventListener('keydown', keyDown);
    return () => window.removeEventListener('keydown', keyDown);
  }, [locked, onSelect, questionIndex]);
  return <>{answers.map((answer, index) => {
    const state: TileState = selectedIndex === null ? 'idle'
      : index === correctIndex ? 'correct' : index === selectedIndex ? 'wrong' : 'idle';
    return <button class={`answer-tile relative flex min-h-18 min-w-0 items-center justify-center gap-1 rounded-control bg-linear-to-b from-white to-lavender p-2 text-[length:clamp(1.35rem,4.2vmin,2.6rem)] font-extrabold text-primary-strong shadow-button transition-transform active:scale-95 md:min-h-20 ${gameTileStateClass}`}
      key={index} data-state={state} aria-pressed={selectedIndex === index} aria-disabled={locked}
      onKeyDown={boardKeyDown} onClick={event => { if (!locked) boardClick(event, () => onSelect(index, questionIndex)); }} type="button">
      <span class="absolute top-1.5 left-1.5 grid size-6 place-items-center rounded-full bg-primary-soft text-sm font-extrabold text-primary-strong">{index + 1}</span>
      <span class="answer-content grid size-full min-w-0 place-items-center">{answer}</span><TileMark state={state} />
    </button>;
  })}</>;
}

/** Native buttons support touch, pointer, Enter and Space. Ignore the second click of a double-click. */
export function boardClick(event: JSX.TargetedMouseEvent<HTMLButtonElement>, action: () => void) {
  if (event.detail > 1) return;
  audioService.activate();
  action();
}

export function boardKeyDown(event: JSX.TargetedKeyboardEvent<HTMLButtonElement>) {
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    return;
  }
  if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const grid = event.currentTarget.parentElement;
  if (!grid) return;
  const cells = Array.from(grid.children).filter((child): child is HTMLButtonElement => child instanceof HTMLButtonElement);
  const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const index = cells.indexOf(event.currentTarget);
  if (index < 0 || columns < 1) return;
  const offset = event.key === 'ArrowUp' ? -columns : event.key === 'ArrowDown' ? columns : event.key === 'ArrowLeft' ? -1 : 1;
  event.preventDefault();
  cells[index + offset]?.focus();
}
