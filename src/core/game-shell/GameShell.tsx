import type { Level } from '../game-engine/levels';
import type { ComponentChildren } from 'preact';
import { ArtIcon, type ArtIconName } from '../../components/sprite/ArtIcon';
import { IconButton } from '../../components/ui/Button';
import { StatTile } from '../../components/ui/Primitives';
import { Sprite } from '../../components/sprite/Sprite';
import { CategoryIcon } from '../../components/ui/CategoryIcon';
import type { Category, Metric } from '../../types/game';
import { vi } from '../../i18n/vi';

const metricIcons: Record<string, ArtIconName> = {
  'Thời gian': 'stopwatch', 'Lượt lật': 'repeat', 'Số cặp': 'target',
  'Vòng': 'layers', 'Số ô cần nhớ': 'grid', 'Đúng/tổng': 'success',
  'Cấp độ': 'chart', 'Câu': 'hash', 'Đúng': 'success',
  'Số cần tìm': 'target', 'Tiến độ': 'chart', 'Lỗi': 'error',
  'Lượt': 'layers', 'Lần gần nhất': 'lightning', 'Trung bình': 'stopwatch',
  'Sớm/trượt': 'error', 'Bước': 'footprints', 'Tỷ lệ đúng': 'success',
  'Ô đúng': 'success', 'Đã tìm': 'target', 'Lượt hợp lệ': 'success',
  'Bỏ lỡ': 'error', 'Chạm sớm': 'error', 'Nhanh nhất': 'lightning', 'TB trả lời': 'stopwatch', 'Sai': 'error', 'Vòng đúng': 'success',
};
export function MetricIcon({ label, size = 30 }: { label: string; size?: number }) {
  return <ArtIcon name={metricIcons[label] ?? 'info'} size={size} />;
}
const compactMetricLabels: Record<string, string> = {
  'Số ô cần nhớ': 'Ô cần nhớ', 'Lần gần nhất': 'Gần nhất', 'Số cần tìm': 'Cần tìm',
};

export function GameHUD({ metrics }: { metrics: readonly Metric[] }) {
  return <div class="game-hud flex min-w-0 items-stretch justify-center gap-2 max-md:grid max-md:grid-cols-[repeat(var(--hud-count),minmax(0,1fr))] max-md:gap-1 short-landscape:grid short-landscape:grid-cols-[repeat(var(--hud-count),minmax(0,1fr))] short-landscape:gap-1" style={{ '--hud-count': metrics.length }} aria-label="Chỉ số lượt chơi">{metrics.map(metric =>
    <StatTile key={metric.label} compactLabel={compactMetricLabels[metric.label]} class="min-h-13 flex-1 justify-center rounded-control bg-linear-to-b from-white to-[#faf6ff] p-2! md:max-w-57.5 md:min-w-[min(145px,100%)] max-md:min-h-12 max-md:text-center max-md:p-1! short-landscape:min-w-0! short-landscape:p-1! short-landscape:text-center" iconClass="bg-transparent! max-md:hidden short-landscape:hidden" valueClass="max-md:text-base! short-landscape:text-sm!" {...metric} icon={<MetricIcon label={metric.label} />} />)}</div>;
}
export function GameControls({ children }: { children?: ComponentChildren }) {
  return <div class="game-controls flex min-w-0 flex-wrap items-center justify-center gap-2 px-1 py-0.5 [&>button]:min-w-11 [&>button]:px-3 md:[&>button]:min-w-30 md:[&>button:last-child]:min-w-47.5 short-landscape:gap-1 short-landscape:p-0 short-landscape:[&>button]:min-w-11 short-landscape:[&>button:last-child]:min-w-32">{children}</div>;
}

export function GameShell({ title, level, category, wideBoard = false, stageLocked = false, metrics, children, controls, overlay, tip, onBack, onHelp, onPause, onPreview, onChooseLevel }: {
  title: string; level: Level; category: Category; wideBoard?: boolean; stageLocked?: boolean; metrics: readonly Metric[]; children: ComponentChildren; controls?: ComponentChildren; overlay?: ComponentChildren;
  tip: string; onBack: () => void; onHelp: () => void; onPause: () => void; onPreview?: () => void; onChooseLevel?: () => void;
}) {
  return <main class="game-shell grid h-dvh min-w-0 overflow-hidden bg-background" data-category={category} data-wide-board={wideBoard}>
    <header class="game-header grid min-w-0 items-center gap-2 rounded-panel bg-[#fffefa] shadow-soft px-2 py-1 max-md:gap-1 max-md:rounded-control max-md:p-0.5 short-landscape:gap-1 short-landscape:p-0.5">
      <div class="flex min-w-0 items-center"><IconButton label={vi.back} onClick={onBack}><ArtIcon name="arrow-left" size={22} /></IconButton></div>
      <h1 class="flex min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-0 text-center text-sm font-extrabold leading-tight text-title wrap-break-word md:text-xl short-landscape:text-sm"><span class="hidden md:inline-flex short-landscape:hidden"><CategoryIcon category={category} size={24} /></span>{title}{onChooseLevel ? <button type="button" onClick={onChooseLevel} title="Chọn level" aria-label={`Level ${level}, chọn level khác`} class="shrink-0 rounded-full bg-lavender px-2 py-1 text-sm font-black text-primary-strong hover:bg-primary-soft">Level {level}</button> : <span class="shrink-0 rounded-full bg-lavender px-2 py-1 text-sm font-black text-primary-strong">Level {level}</span>}</h1>
      <div class="game-header-actions flex min-w-0 items-center justify-end gap-1.5 max-md:gap-0.5 short-landscape:gap-0.5">{onPreview && <IconButton label="Xem trạng thái UI" onClick={onPreview}><ArtIcon name="preview" size={18} /></IconButton>}<IconButton label={vi.help} onClick={onHelp}><ArtIcon name="help" size={20} /></IconButton><IconButton label={vi.pause} onClick={onPause}><ArtIcon name="pause" size={20} /></IconButton></div>
    </header>
    <GameHUD metrics={metrics} />
    <div class={`game-field relative isolate grid min-h-0 min-w-0 grid-cols-[minmax(0,1fr)] overflow-hidden rounded-panel bg-[image:var(--garden-image)] bg-cover bg-bottom bg-no-repeat max-md:rounded-control ${wideBoard ? '' : 'stage-wide:grid-cols-[minmax(105px,.58fr)_minmax(0,3.25fr)_minmax(140px,.7fr)] stage-wide:gap-3 stage-wide:p-3'}`}>
      {!wideBoard && <aside class="hidden min-w-0 max-w-60 place-items-center self-end pb-5 stage-wide:grid" aria-hidden="true"><Sprite spriteId="common/mascot" size="100%" /></aside>}
      <div inert={stageLocked || undefined} class={`game-stage relative size-full min-h-0 min-w-0 overflow-hidden [container-type:size] ${wideBoard ? '' : 'stage-wide:mx-auto stage-wide:max-w-[1080px]'}`}>{children}</div>
      {!wideBoard && <aside class="hidden min-w-0 max-w-58 self-center stage-wide:grid"><div class="flex flex-col gap-2 rounded-control bg-[#fff5d9] p-4 shadow-soft"><Sprite spriteId="common/lightbulb" size={34} /><div><h3 class="text-base">Mẹo nhỏ</h3><p class="mt-1 text-sm leading-snug text-muted">{tip}</p></div></div></aside>}
    </div>
    <GameControls>{controls}</GameControls>
    {overlay}
  </main>;
}
