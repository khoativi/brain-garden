import { useState } from 'preact/hooks';
import { useLocation } from 'wouter-preact';
import { type DailyChallenge, type DailyPlan, dailyPlayUrl } from '../../core/daily/engine';
import { dateFromKey } from '../../core/daily/date';
import { getGame } from '../../core/game-registry/registry';
import { unfinishedLevel } from '../../core/storage/unfinished';
import { audioService } from '../../core/audio/AudioService';
import { GameGuide } from '../dialogs/GameGuide';
import { Sprite } from '../sprite/Sprite';
import { ArtIcon } from '../sprite/ArtIcon';
import { Button } from './Button';
import { panelClass, ProgressBar } from './Primitives';

export function TodayProgress({ today, plan, completedIds, loading, unavailable, temporary }: {
  today: string; plan: DailyPlan; completedIds: ReadonlySet<string>; loading: boolean; unavailable: boolean; temporary: boolean;
}) {
  const [, navigate] = useLocation();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const completed = plan.challenges.filter(challenge => completedIds.has(challenge.challengeId)).length;
  const next = plan.challenges.find(challenge => !completedIds.has(challenge.challengeId));
  const selected = plan.challenges.find(challenge => challenge.challengeId === selectedId);
  const selectedGame = selected && getGame(selected.gameId);
  const isToday = plan.date === today;

  function openChallenge(challenge: DailyChallenge) {
    audioService.activate();
    audioService.play('ui.click');
    if (!completedIds.has(challenge.challengeId) && unfinishedLevel(challenge.gameId, challenge.challengeId) === challenge.level) {
      navigate(dailyPlayUrl(plan, challenge));
      return;
    }
    setSelectedId(challenge.challengeId);
  }

  return <section class={`${panelClass} grid min-w-0 gap-3 p-3 md:p-5`} aria-labelledby="today-progress-heading">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 id="today-progress-heading" class="flex items-center gap-1.5 text-lg"><Sprite spriteId="common/calendar" size={30} />{isToday ? 'Tiến độ hôm nay' : 'Tiến độ ngày ' + new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric' }).format(dateFromKey(plan.date)!)}</h2>
      {!isToday && <Button variant="secondary" onClick={() => navigate('/progress')}>Hôm nay</Button>}
    </div>
    <div class="grid min-w-0 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div class="grid gap-1.5">
        <div class="flex items-center justify-between gap-2 text-sm font-bold"><span class="text-muted">{next ? 'Thử thách đã hoàn thành' : 'Chúc mừng! Đã hoàn thành tất cả thử thách'}</span><strong class="text-lg text-primary-strong">{completed}/{plan.challenges.length}</strong></div>
        <ProgressBar value={completed} max={plan.challenges.length} label="Tiến độ thử thách trong ngày" />
      </div>
      {next ? <Button onClick={() => openChallenge(next)}><ArtIcon name="play" size={18} />{completed ? 'Tiếp tục thử thách' : 'Bắt đầu thử thách'}</Button> : <Button variant="secondary" onClick={() => navigate('/')}>Chơi thêm</Button>}
    </div>
    {loading && <p role="status" class="text-sm text-muted">Đang tải tiến độ…</p>}
    {(temporary || unavailable) && <p role="status" class="text-sm font-bold text-danger">{temporary ? 'Một số lượt hoàn thành chỉ được giữ tạm trong phiên hiện tại.' : 'Không thể lưu hoặc đọc đầy đủ tiến độ trên thiết bị.'}</p>}
    <ul class="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-5">
      {plan.challenges.map(challenge => {
        const game = getGame(challenge.gameId);
        if (!game) return null;
        const done = completedIds.has(challenge.challengeId);
        const available = done || next?.challengeId === challenge.challengeId;
        return <li key={challenge.challengeId} class="min-w-0">
          <button type="button" disabled={!available} onClick={() => openChallenge(challenge)} data-category={game.category}
            aria-label={`${game.title}, Level ${challenge.level}, ${done ? 'đã hoàn thành, chơi lại' : available ? 'bắt đầu' : 'chưa mở khóa'}`}
            class={`grid min-h-16 w-full grid-cols-[54px_minmax(0,1fr)_auto] items-center gap-2 rounded-control p-2 text-left transition-transform enabled:active:scale-[.98] ${done ? 'bg-[#eaf6e9]' : 'bg-[#f9f8fa]'}`}>
            <div class="overflow-hidden rounded-md bg-[color-mix(in_srgb,var(--category-color)_15%,white)]"><Sprite spriteId={game.thumbnailSpriteId} size="100%" aspectRatio={2} /></div>
            <div class="min-w-0"><h3 class="text-sm">{game.title}</h3><p class="text-sm text-muted">Level {challenge.level}</p></div>
            <ArtIcon name={done ? 'success' : available ? 'play' : 'lock'} size={20} />
          </button>
        </li>;
      })}
    </ul>
    {selected && selectedGame && <GameGuide game={selectedGame} open fixedDifficulty level={selected.level} mode="daily" onLevel={() => undefined} onClose={() => setSelectedId(null)} onStart={() => {
      audioService.activate();
      navigate(dailyPlayUrl(plan, selected));
    }} />}
  </section>;
}
