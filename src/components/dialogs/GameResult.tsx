import type { Level } from '../../core/game-engine/levels';
import { ArtIcon } from '../sprite/ArtIcon';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { ProgressBar, StatTile } from '../ui/Primitives';
import { Sprite } from '../sprite/Sprite';
import { MetricIcon } from '../../core/game-shell/GameShell';
import type { Metric } from '../../types/game';

export function GameResult({ open, gameName, level, nextLevel, onNextLevel, metrics, progress, record, daily, saveStatus, dailyProgress, nextLabel, onRetrySave, onClose, onRestart, onHome, onNext }: {
  open: boolean; gameName: string; level: Level; nextLevel?: Level; onNextLevel: () => void; metrics: readonly Metric[]; progress: { value: number; max: number; label: string }; record: boolean; daily: boolean;
  saveStatus: 'saving' | 'saved' | 'failed'; dailyProgress?: { count: number; total: number }; nextLabel?: string; onRetrySave: () => void;
  onClose: () => void; onRestart: () => void; onHome: () => void; onNext: () => void;
}) {
  const highlight = metrics.find(metric => ['Tỷ lệ đúng', 'Số cặp', 'Đã tìm', 'Trung bình'].includes(metric.label)) ?? metrics[0];
  return <Dialog kind="result" open={open} title="Kết quả thử thách" icon={<Sprite spriteId="common/trophy" size={48} />} onClose={onClose}
    footer={<div class={`grid w-full grid-cols-2 gap-2 [&>button]:min-h-12 [&>button]:px-2 [&>button]:text-sm ${nextLevel ? "sm:grid-cols-4" : "max-sm:[&>button:last-child]:col-span-2 sm:grid-cols-3"}`}><Button variant="secondary" onClick={onHome}><ArtIcon name="home" size={27} />Về trang chủ</Button><Button variant="secondary" onClick={onRestart}><ArtIcon name="repeat" size={25} />Chơi lại</Button>{nextLevel && <Button disabled={saveStatus === 'saving'} onClick={onNextLevel}>Level tiếp theo ({nextLevel})<ArtIcon name="arrow-right" size={23} /></Button>}<Button variant={nextLevel ? "secondary" : "primary"} disabled={saveStatus === 'saving'} onClick={onNext}>{nextLabel ?? (daily ? 'Thử thách tiếp theo' : 'Trò tiếp theo')}<ArtIcon name="arrow-right" size={23} /></Button></div>}>
    <p class="text-center text-base font-black text-title">{gameName} · Level {level}</p>
    {saveStatus === 'saved' && <p role="status" class="text-center text-sm font-bold text-success">Đã lưu kết quả trên thiết bị.</p>}
    {saveStatus === 'saving' && <p role="status" class="text-center text-sm font-bold text-muted">Đang lưu kết quả…</p>}
    {saveStatus === 'failed' && <div role="alert" class="flex flex-wrap items-center justify-center gap-2 rounded-control bg-[#fff0ef] p-2 text-sm font-bold text-danger"><span>Không thể lưu kết quả trên thiết bị.{daily ? ' Tiến độ tạm thời chỉ có trong phiên hiện tại.' : ''}</span><Button variant="secondary" onClick={onRetrySave}>Thử lưu lại</Button></div>}
    {dailyProgress && <p class="text-center text-sm font-bold text-primary-strong">{dailyProgress.count}/{dailyProgress.total} thử thách trong ngày{dailyProgress.count === dailyProgress.total ? ' · Hoàn thành!' : ''}</p>}
    <div class="grid min-w-0 grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,.77fr)_minmax(0,1.48fr)] short-landscape:grid-cols-[minmax(0,.7fr)_minmax(0,1.4fr)]">
      <div class="relative isolate mx-auto grid w-full max-w-40 min-w-0 place-items-center bg-[radial-gradient(ellipse,#fff0c9a1,transparent_68%)] sm:max-w-none short-landscape:max-w-44">
        <Sprite spriteId="common/mascot" size="93%" /><div class="absolute top-[3%] right-0 w-[36%] rotate-[15deg]"><Sprite spriteId="common/trophy" size="100%" /></div>
        <div class="relative isolate -mt-2 w-full px-[9%] pt-1 pb-4 text-center">
          <span aria-hidden="true" class="absolute inset-x-0 top-[28%] bottom-0 -z-10 bg-linear-to-b from-[#ffce45] to-[#ed8a12] [clip-path:polygon(0_0,100%_0,92%_50%,100%_100%,0_100%,8%_50%)]" />
          <span aria-hidden="true" class="absolute bottom-0 left-[9%] -z-10 h-3 w-[11%] bg-[#de800c] [clip-path:polygon(0_0,100%_0,100%_100%)]" />
          <span aria-hidden="true" class="absolute right-[9%] bottom-0 -z-10 h-3 w-[11%] bg-[#de800c] [clip-path:polygon(0_0,100%_0,0_100%)]" />
          <div class="-rotate-3 rounded-[16%_16%_12%_12%/23%_23%_25%_25%] bg-linear-to-b from-[#fff39a] via-[#ffde56] to-[#ffc12a] px-2 py-2 text-center text-lg font-black leading-tight text-title shadow-gold-button sm:px-2 sm:text-2xl">Hoàn thành!</div>
        </div>
        <div class="pointer-events-none absolute top-[8%] left-0 w-[18%] -rotate-12"><Sprite spriteId="effects/spark" size="100%" /></div><div class="pointer-events-none absolute top-[51%] right-[3%] w-[14%] rotate-[15deg]"><Sprite spriteId="effects/spark" size="100%" /></div>
        {open && <div class="confetti" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: `${5 + (i * 17) % 90}%`, top: `${8 + (i * 11) % 45}%`, animationDelay: `${i % 3 * 45}ms` }} />)}</div>}
      </div>
      <div class="grid min-w-0 gap-3">
        <div class="grid min-w-0 gap-3 rounded-panel bg-[#fffcff] p-2.5 shadow-soft">
          <div class="grid min-w-0 grid-cols-[repeat(var(--metric-count),minmax(0,1fr))] gap-2" style={{ '--metric-count': metrics.length >= 4 ? 2 : Math.min(metrics.length, 3) }}>{metrics.map(metric => <StatTile key={metric.label} class="flex-col gap-1 p-2 text-center sm:flex-row sm:gap-1.5 sm:text-left" iconClass="bg-transparent! max-sm:size-7" valueClass="text-base!" {...metric} icon={<MetricIcon label={metric.label} size={31} />} />)}</div>
          <div class="grid min-w-0 grid-cols-2 items-stretch gap-2">
            <div class="flex min-w-0 flex-wrap items-center justify-center gap-1.5 rounded-panel bg-linear-to-b from-[#fff5cb] to-[#ffe389] p-2 text-center text-title sm:flex-nowrap"><Sprite spriteId="common/star" size={54} /><div><small class="font-bold">{highlight?.label}</small><strong class="block text-xl font-black leading-tight sm:text-2xl">{highlight?.value}</strong></div></div>
            <div class="flex min-w-0 flex-wrap items-center justify-center gap-1.5 rounded-panel bg-linear-to-b from-[#fff5cb] to-[#ffe389] p-2 text-center text-base font-black leading-tight text-[#a136c7] sm:flex-nowrap"><Sprite spriteId={record ? 'common/medal' : 'common/trophy'} size={62} /><strong>{record ? 'Kỷ lục mới!' : 'Hoàn thành!'}</strong></div>
          </div>
        </div>
        <div class="grid gap-1 rounded-panel bg-linear-to-b from-[#f7edff] to-[#eae2fa] p-3 shadow-button"><h3 class="flex items-center gap-1.5 text-base"><ArtIcon name="chart" size={24} />Tiến độ</h3>
          <div class="flex items-center gap-2 text-base font-black text-title"><ProgressBar value={progress.value} max={progress.max} label={progress.label} /><strong>{progress.value}/{progress.max}</strong><Sprite spriteId="common/star" size={31} /></div>
          <small class="text-center text-muted">{progress.label}</small>
        </div>
      </div>
    </div>
  </Dialog>;
}
