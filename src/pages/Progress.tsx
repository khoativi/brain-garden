import { useMemo, useState } from 'preact/hooks';
import { useLocation, useSearch } from 'wouter-preact';
import { DailyBanner, EmptyState, StatTile, panelClass, screenClass } from '../components/ui/Primitives';
import { Button } from '../components/ui/Button';
import { Sprite } from '../components/sprite/Sprite';
import { ArtIcon } from '../components/sprite/ArtIcon';
import { SkillRadar } from '../components/ui/SkillRadar';
import { TodayProgress } from '../components/ui/TodayProgress';
import { CompletedChallengeDetail } from '../components/dialogs/CompletedChallengeDetail';
import { storedData, storageState, refreshStorage } from '../core/storage/repository';
import { useDailyPlan } from '../core/daily/useDailyPlan';
import { formatTrainingTime, summarizeProgress } from '../core/progress/summary';
import type { GameId } from '../types/game';

export function Progress() {
  const [, navigate] = useLocation();
  const search = new URLSearchParams(useSearch());
  const daily = useDailyPlan(search.get('date'));
  const source = storedData.value;
  const status = storageState.value;
  const data = useMemo(() => summarizeProgress(source, daily.today), [source, daily.today]);
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const selected = data.games.find(item => item.game.id === selectedGame);
  const max = Math.max(5, Math.ceil(Math.max(0, ...data.activity.map(item => item.plays)) / 5) * 5);
  const unknown = status !== 'ready' && source.sessions.length === 0;

  return <div class={screenClass}>
    <DailyBanner title="Hành trình" highlight="luyện não" illustration="trophy" compact>Theo dõi những lần luyện tập và thành tích của bạn.</DailyBanner>
    {status === 'loading' && <p role="status" class="text-sm font-bold text-muted">Đang tải thành tích trên thiết bị…</p>}
    {status === 'unavailable' && <div role="alert" class="flex flex-wrap items-center gap-2 rounded-control bg-[#fff0ef] p-3 text-sm font-bold text-danger">
      Không thể đọc dữ liệu thành tích trên thiết bị. <Button variant="secondary" onClick={refreshStorage}>Thử lại</Button>
    </div>}
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6 lg:gap-3">
      <StatTile class="bg-[#eaf7e6]! max-md:p-2" iconClass="bg-transparent! max-md:size-7" label="Chuỗi ngày luyện tập" value={unknown ? '—' : `${data.streak} ngày`} icon={<Sprite spriteId="common/calendar" size={38} />} />
      <StatTile class="bg-[#e9edff]! max-md:p-2" iconClass="bg-transparent! max-md:size-7" label="Tổng lượt chơi" value={unknown ? '—' : `${data.totalPlays} lượt`} icon={<Sprite spriteId="common/gamepad" size={38} />} />
      <StatTile class="bg-[#fff3dc]! max-md:p-2" iconClass="bg-transparent! max-md:size-7" label="Level đã hoàn thành" value={unknown ? '—' : `${data.games.reduce((sum, item) => sum + new Set(item.sessions.flatMap(row => row.level ? [row.level] : [])).size, 0)} level`} icon={<Sprite spriteId="common/trophy" size={38} />} />
      <StatTile class="bg-[#fce7f0]! max-md:p-2" iconClass="bg-transparent! max-md:size-7" label="Tổng thử thách hằng ngày" value={unknown ? '—' : `${data.dailyCompleted} lượt`} icon={<Sprite spriteId="common/star" size={38} />} />
      <StatTile class="bg-[#fff3dc]! max-md:p-2" iconClass="bg-transparent! max-md:size-7" label="Thời gian luyện tập" value={unknown ? '—' : formatTrainingTime(data.totalElapsedMs)} icon={<Sprite spriteId="common/stopwatch" size={38} />} />
      <StatTile class="bg-[#eaf7e6]! max-md:p-2" iconClass="bg-transparent! max-md:size-7" label="Số ngày hoạt động" value={unknown ? '—' : `${data.activeDays} ngày`} icon={<ArtIcon name="flame" size={32} />} />
    </div>
    <TodayProgress {...daily} />
    {data.totalPlays === 0 ? status === 'ready' && <EmptyState title="Chưa có thành tích" action={<Button onClick={() => navigate('/')}>Khám phá trò chơi</Button>}>Hành trình của bạn bắt đầu từ một trò chơi. Hãy luyện tập để theo dõi thành tích của mình.</EmptyState> :
      <>
        <div class="grid min-w-0 items-stretch gap-3 lg:grid-cols-2">
          <section class={`${panelClass} flex min-w-0 flex-col gap-3 p-3 md:p-5`}>
            <h2 class="flex flex-wrap items-baseline gap-2 text-lg">Biểu đồ luyện tập <small class="font-semibold text-muted">(7 ngày gần nhất)</small></h2>
            <div class="grid min-h-48 min-w-0 flex-1 grid-cols-[32px_repeat(7,minmax(0,1fr))] gap-2 text-sm max-md:gap-1" aria-label="Số lượt chơi trong 7 ngày">
              <div class="flex flex-col items-end justify-between pt-3 pb-5 text-sm font-bold text-muted" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => max - i * max / 5).map(value => <span key={value}>{value}</span>)}</div>
              {data.activity.map(item => <div key={item.date} class="grid min-w-0 grid-rows-[minmax(0,1fr)_auto] justify-items-center gap-1 text-sm font-bold text-muted" aria-label={`${item.date}: ${item.plays} lượt`}>
                <div class="relative flex w-full flex-col justify-end border-b border-line bg-[repeating-linear-gradient(to_top,transparent_0_39px,#e9e4f0_40px_41px)] pt-5">
                  <div class="relative mx-auto w-4/5 max-w-13 rounded-t-lg rounded-b-sm bg-linear-to-t from-primary to-[#b79ce9]" style={{ height: `${item.plays / max * 100}%` }}><span class="absolute bottom-full w-full text-center text-sm text-primary-strong">{item.plays}</span></div>
                </div><span>{item.day}</span>
              </div>)}
            </div>
          </section>
          <section class={`${panelClass} grid min-w-0 content-start gap-3 p-3 md:p-5`}><h2 class="text-lg">Phát triển theo kỹ năng</h2><SkillRadar skills={data.skills} /></section>
        </div>
        <section class={`${panelClass} min-w-0 p-3 md:p-5`} aria-labelledby="completed-challenges-heading">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="completed-challenges-heading" class="flex items-center gap-1.5 text-lg"><Sprite spriteId="common/trophy" size={28} />Thử thách đã hoàn thành</h2>
            <span class="text-sm text-muted">{data.games.length}/8 trò chơi</span>
          </div>
          <ul class="grid gap-2 md:grid-cols-2">
            {data.games.map(item => {
              const { game, sessions, plays, elapsedMs, highestLevel } = item;
              const completedLevels = new Set(sessions.flatMap(row => row.level ? [row.level] : [])).size;
              return <li key={game.id} class="min-w-0">
                <button type="button" onClick={() => setSelectedGame(game.id)} data-category={game.category} aria-label={`Xem chi tiết ${game.title}`}
                  class="grid min-h-20 w-full min-w-0 grid-cols-[72px_minmax(0,1fr)_24px] items-center gap-3 rounded-control bg-[#f2eaf9] p-2 text-left transition-transform hover:brightness-105 active:scale-[.98] sm:grid-cols-[100px_minmax(0,1fr)_24px]">
                  <div class="grid h-full min-h-14 place-items-center overflow-hidden rounded-control bg-[color-mix(in_srgb,var(--category-color)_15%,white)]"><Sprite spriteId={game.thumbnailSpriteId} size="100%" aspectRatio={2} /></div>
                  <div class="grid min-w-0 gap-1">
                    <h3 class="text-base">{game.title}</h3>
                    <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted"><strong class="text-primary-strong">{completedLevels}/10 level</strong><span>· {plays} lượt</span><span>· {formatTrainingTime(elapsedMs)}</span></p>
                    {highestLevel > 0 && <p class="text-sm font-bold text-success">Level cao nhất: {highestLevel}</p>}
                  </div>
                  <ArtIcon name="arrow-right" size={23} />
                </button>
              </li>;
            })}
          </ul>
        </section>
      </>}
    {selected && <CompletedChallengeDetail key={selected.game.id} progress={selected} records={data.records} onClose={() => setSelectedGame(null)} />}
  </div>;
}
