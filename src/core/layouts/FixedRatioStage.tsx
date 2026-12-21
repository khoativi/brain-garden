import type { ComponentChildren } from 'preact';
import { useElementSize } from '../responsive/useElementSize';

export function FixedRatioStage({ ratio, children, controls }: { ratio: number; children: ComponentChildren; controls?: ComponentChildren }) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const aspect = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  const boardWidth = Math.min(width, height * aspect);
  return <div class={`fixed-ratio-layout grid size-full min-h-0 gap-2 p-2 max-md:gap-1.5 max-md:p-1 ${controls ? 'grid-rows-[minmax(0,1fr)_auto]' : 'grid-rows-[minmax(0,1fr)]'}`}>
    <div class="grid size-full min-h-0 min-w-0 place-items-center" ref={ref}>
      <div style={{ width: boardWidth, height: boardWidth / aspect, maxWidth: '100%', overflow: 'hidden' }}>{children}</div>
    </div>
    {controls && <div class="stage-side-controls min-w-0 self-center justify-self-center">{controls}</div>}
  </div>;
}
