import { useState } from 'preact/hooks';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Sprite } from '../sprite/Sprite';
import { StatTile } from '../ui/Primitives';
import { MetricIcon } from '../../core/game-shell/GameShell';
import { levels, type Level } from '../../core/game-engine/levels';
import { adaptGameResult } from '../../core/game-engine/resultAdapter';
import { formatTrainingTime, type CompletedGameProgress } from '../../core/progress/summary';
import { difficultyLabels } from '../../i18n/vi';
import type { PersonalRecord, PlayMode } from '../../core/storage/models';

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const modeLabel = (mode: PlayMode) => mode === 'daily' ? 'Thử thách' : mode === 'random' ? 'Ngẫu nhiên' : 'Chơi tự do';

export function CompletedChallengeDetail({ progress, records, onClose }: {
  progress: CompletedGameProgress; records: readonly PersonalRecord[]; onClose: () => void;
}) {
  const { game, sessions, plays, elapsedMs, highestLevel } = progress;
  const completedLevels = levels.filter(level => sessions.some(row => row.level === level));
  const hasLegacy = sessions.some(row => row.level === undefined);
  const [level, setLevel] = useState<Level | 'legacy'>(sessions[0].level ?? 'legacy');
  const [sessionId, setSessionId] = useState(sessions[0].sessionId);
  const attempts = sessions.filter(row => level === 'legacy' ? row.level === undefined : row.level === level);
  const selected = attempts.find(row => row.sessionId === sessionId) ?? attempts[0] ?? sessions[0];
  const recordIds = new Set(records.map(record => record.resultId));
  const presentation = adaptGameResult(selected.result);
  const metrics = [
    { label: 'Thời gian', value: formatTrainingTime(selected.result.elapsedMs) },
    ...presentation.metrics.filter(metric => metric.label !== 'Thời gian'),
  ];
  function chooseLevel(value: Level | 'legacy') {
    setLevel(value);
    setSessionId(sessions.find(row => value === 'legacy' ? row.level === undefined : row.level === value)?.sessionId ?? '');
  }

  return <Dialog kind="result" open title="Chi tiết thử thách" icon={<Sprite spriteId="common/trophy" size={40} />} onClose={onClose}
    footer={<Button class="mx-auto min-w-[min(240px,100%)]" onClick={onClose}>Đóng</Button>}>
    <div class="flex min-w-0 items-center gap-3 rounded-panel bg-surface p-3 shadow-soft" data-category={game.category}>
      <div class="grid w-24 shrink-0 overflow-hidden rounded-control bg-[color-mix(in_srgb,var(--category-color)_15%,white)] sm:w-32"><Sprite spriteId={game.thumbnailSpriteId} size="100%" aspectRatio={2} /></div>
      <div class="min-w-0"><h3 class="text-lg">{game.title}</h3><p class="mt-1 text-sm text-muted">{highestLevel ? `Level cao nhất đã hoàn thành: ${highestLevel}` : 'Đã hoàn thành ở phiên bản trước'}</p></div>
    </div>
    <div class="grid grid-cols-2 gap-2 [&>div:last-child]:col-span-2 sm:grid-cols-3 sm:[&>div:last-child]:col-span-1">
      <StatTile label="Level đã hoàn thành" value={`${completedLevels.length}/10`} icon={<Sprite spriteId="common/star" size={32} />} />
      <StatTile label="Tổng lượt hoàn thành" value={plays} icon={<Sprite spriteId="common/gamepad" size={32} />} />
      <StatTile label="Tổng thời gian" value={formatTrainingTime(elapsedMs)} icon={<Sprite spriteId="common/stopwatch" size={32} />} />
    </div>
    <section class="rounded-panel bg-surface p-3 shadow-soft">
      <h3 class="mb-2 text-base">Level đã hoàn thành</h3>
      <div role="group" aria-label="Chọn level đã hoàn thành" class="flex flex-wrap gap-2">
        {completedLevels.map(item => <Button key={item} variant={level === item ? 'primary' : 'secondary'} aria-pressed={level === item} onClick={() => chooseLevel(item)} class="px-3!">Level {item}</Button>)}
        {hasLegacy && <Button variant={level === 'legacy' ? 'primary' : 'secondary'} aria-pressed={level === 'legacy'} onClick={() => chooseLevel('legacy')} class="px-3!">MVP 1.0</Button>}
      </div>
    </section>
    <section class="grid min-w-0 gap-3 rounded-panel bg-surface p-3 shadow-soft">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-base">Kết quả lượt chơi</h3>
        {recordIds.has(selected.sessionId) && <span class="flex items-center gap-1 rounded-full bg-[#fff3dc] px-2 py-1 text-sm font-bold text-title"><Sprite spriteId="common/trophy" size={20} />Kỷ lục cá nhân</span>}
      </div>
      {attempts.length > 1 && <label class="grid min-w-0 gap-1 text-sm font-bold text-muted">Chọn lượt hoàn thành
        <select class="min-h-11 w-full min-w-0 rounded-control bg-lavender px-3 text-sm text-title" value={selected.sessionId} onChange={event => setSessionId(event.currentTarget.value)}>
          {attempts.map(row => <option key={row.sessionId} value={row.sessionId}>{dateFormatter.format(new Date(row.finishedAt))} · {modeLabel(row.mode)}{recordIds.has(row.sessionId) ? ' · Kỷ lục' : ''}</option>)}
        </select>
      </label>}
      <p class="text-sm font-bold text-muted">{selected.level ? `Level ${selected.level}` : 'MVP 1.0'} · {difficultyLabels[selected.difficulty]} · {modeLabel(selected.mode)} · {dateFormatter.format(new Date(selected.finishedAt))}</p>
      <div class="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3">{metrics.map(metric => <StatTile key={metric.label} {...metric} icon={<MetricIcon label={metric.label} size={26} />} class="bg-lavender! p-2" iconClass="bg-transparent! size-7" valueClass="text-base!" />)}</div>
    </section>
  </Dialog>;
}
