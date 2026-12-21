import type { ComponentChildren } from 'preact';
import { useElementSize } from '../responsive/useElementSize';
export interface StageBounds { width: number; height: number }
export function FreeStage({ children }: { children: ComponentChildren | ((bounds: StageBounds) => ComponentChildren) }) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  return <div ref={ref} class="relative size-full overflow-hidden">{typeof children === 'function' ? children({ width, height }) : children}</div>;
}
export function fitTarget(bounds: StageBounds, x: number, y: number, size: number) {
  const side = Math.max(0, Math.min(size, bounds.width, bounds.height));
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  return { left: clamp(x) * (bounds.width - side), top: clamp(y) * (bounds.height - side), width: side, height: side };
}
