import { useLayoutEffect, useRef } from 'preact/hooks';
import { ArtIcon } from '../../components/sprite/ArtIcon';
import { FreeStage, fitTarget, type StageBounds } from '../../core/layouts/FreeStage';
import { Sprite } from '../../components/sprite/Sprite';
import { audioService } from '../../core/audio/AudioService';
import type { GameViewProps } from '../../types/game';
import type { ReactionController } from './controller';

function sameRect(a: DOMRect, b: DOMRect) {
  return Math.abs(a.x - b.x) < .5 && Math.abs(a.y - b.y) < .5 &&
    Math.abs(a.width - b.width) < .5 && Math.abs(a.height - b.height) < .5;
}

function ReactionSurface({ controller, paused, bounds }: { controller: ReactionController; paused: boolean; bounds: StageBounds }) {
  const { phase, attempt, trial, outcome, reactionMs } = controller.state;
  const target = useRef<HTMLButtonElement>(null);
  const displayedRect = useRef<DOMRect | null>(null);
  const { width, height } = bounds;
  const previousBounds = useRef({ width, height });
  const headerSpace = bounds.height >= controller.config.targetSize + 60 ? 48 : 0;
  const fitted = fitTarget({ width: bounds.width, height: Math.max(0, bounds.height - headerSpace) }, trial.x, trial.y, controller.config.targetSize);
  const style = { ...fitted, top: fitted.top + headerSpace };

  useLayoutEffect(() => {
    const old = previousBounds.current;
    previousBounds.current = { width, height };
    if ((old.width > 0 && old.height > 0) && (old.width !== width || old.height !== height)) {
      controller.invalidateTarget(attempt);
    }
  }, [controller, attempt, width, height]);

  useLayoutEffect(() => {
    const invalidate = () => controller.invalidateTarget(attempt);
    window.addEventListener('resize', invalidate);
    window.visualViewport?.addEventListener('resize', invalidate);
    return () => {
      window.removeEventListener('resize', invalidate);
      window.visualViewport?.removeEventListener('resize', invalidate);
    };
  }, [controller, attempt]);

  useLayoutEffect(() => {
    displayedRect.current = null;
    if (paused || phase !== 'target' || !target.current || fitted.width <= 0) return;
    const element = target.current;
    const surface = element.parentElement;
    // Show the target at the presentation boundary and start the monotonic reaction clock in that frame.
    const frame = requestAnimationFrame(() => {
      if (!element.isConnected) return;
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      element.dataset.presented = 'true';
      if (surface) surface.dataset.targetPresented = 'true';
      const displayedAt = performance.now();
      if (controller.markDisplayed(attempt, displayedAt)) {
        displayedRect.current = rect;
      } else {
        delete element.dataset.presented;
        if (surface) delete surface.dataset.targetPresented;
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      delete element.dataset.presented;
      if (surface) delete surface.dataset.targetPresented;
      displayedRect.current = null;
    };
  }, [controller, paused, phase, attempt, width, height, fitted.width]);

  function respond(hitTarget: boolean) {
    if (paused) return;
    const inputAt = performance.now();
    if (phase === 'target' && displayedRect.current && target.current &&
        !sameRect(displayedRect.current, target.current.getBoundingClientRect())) {
      controller.invalidateTarget(attempt);
      return;
    }
    audioService.activate();
    controller.respond(attempt, inputAt, hitTarget);
  }

  const hit = phase === 'feedback' && outcome === 'hit';
  return <div tabIndex={0} aria-label="Sân phản xạ. Chờ mục tiêu xuất hiện, nhấn Space hoặc Enter để chạm."
    class="group relative size-full min-h-0 min-w-0 overflow-hidden rounded-panel bg-[radial-gradient(ellipse_at_50%_45%,#fff7e4_0%,#e4f5daaa_50%,#c1e7bd83_100%)] touch-manipulation"
    onPointerDown={event => { if (event.isPrimary && event.button === 0) respond(false); }}
    onKeyDown={event => {
      if (event.target !== event.currentTarget || event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return;
      event.preventDefault();
      respond(phase === 'target' && displayedRect.current !== null);
    }}>
    {phase === 'target' ? <>
      {!!headerSpace && <div class="invisible pointer-events-none absolute top-2.5 left-1/2 group-data-[target-presented=true]:visible flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#fffdf6] px-3 py-1.5 text-sm font-extrabold text-primary-strong"><ArtIcon name="hand" size={18} />Chạm mục tiêu!</div>}
      <button ref={target} key={attempt} class="invisible absolute grid place-items-center rounded-full bg-[#fef8f0] p-1.5 shadow-[inset_0_-3px_5px_#e68ca94d,0_5px_9px_#a7576c45] data-[presented=true]:visible"
        type="button" style={style} aria-label="Chạm mục tiêu" onPointerDown={event => {
          event.stopPropagation();
          if (event.isPrimary && event.button === 0) respond(true);
        }} onClick={event => { if (event.detail === 0) respond(true); }}>
        <Sprite spriteId="reaction/target" size="100%" />
      </button>
    </> : hit ? <>
      <div class="pointer-events-none absolute grid place-items-center [&>.relative]:opacity-55" style={style}><span class="effect-ripple absolute inset-0 rounded-full border-4 border-primary bg-transparent" />
        <Sprite spriteId="reaction/target" size="80%" /><span class="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#8cc69a] bg-surface px-2 py-1 text-sm font-black text-success shadow-soft">{reactionMs === null ? '—' : `${Math.round(reactionMs)} ms`}</span>
      </div>
      <div role="status" class="pointer-events-none absolute top-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#fffdf6] px-3 py-1.5 text-sm font-extrabold text-success"><ArtIcon name="success" size={20} />Đã chạm mục tiêu!</div>
    </> : phase === 'feedback' ? <div role="status" class="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-3 p-3 text-center text-sm text-muted [&>strong]:text-2xl [&>strong]:font-black [&>strong]:leading-tight [&>strong]:text-danger">
      <ArtIcon name="error" size={34} /><strong>{outcome === 'early' ? 'Chạm quá sớm' : outcome === 'timeout' ? 'Hết thời gian' : 'Chạm trượt'}</strong><span>{outcome === 'early' ? 'Hãy chờ mục tiêu xuất hiện.' : 'Thử lại ở lượt tiếp theo.'}</span>
    </div> : <div role="status" class="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-3 p-3 text-center text-sm text-muted [&>strong]:text-2xl [&>strong]:font-black [&>strong]:leading-tight [&>strong]:text-title">
      <ArtIcon name="hourglass" size={42} /><strong>Hãy chờ…</strong><span>Mục tiêu sẽ xuất hiện trên sân chơi.</span>
    </div>}
  </div>;
}

export default function View({ controller, paused }: GameViewProps) {
  if (controller?.gameId !== 'reaction') return null;
  return <FreeStage>{bounds => <ReactionSurface controller={controller} paused={paused} bounds={bounds} />}</FreeStage>;
}
