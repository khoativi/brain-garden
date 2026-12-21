import type { Level } from '../core/game-engine/levels';
import { useMemo, useState } from 'preact/hooks';
import { useLocation } from 'wouter-preact';
import { ArtIcon } from '../components/sprite/ArtIcon';
import type { Category } from '../types/game';
import { games, type GameMetadata } from '../core/game-registry/registry';
import { GameCard } from '../components/ui/GameCard';
import { CategoryFilter, DailyBanner, screenClass } from '../components/ui/Primitives';
import { Button } from '../components/ui/Button';
import { GameGuide } from '../components/dialogs/GameGuide';
import { useDailyPlan } from '../core/daily/useDailyPlan';
import { dailyPlayUrl } from '../core/daily/engine';
import { audioService } from '../core/audio/AudioService';
import { lastPlayedGame, unfinishedLevel } from '../core/storage/unfinished';
import { storedData } from '../core/storage/repository';
import { finishedSessions } from '../core/progress/summary';

export function Home() {
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [selected, setSelected] = useState<GameMetadata | null>(null);
  const [level, setLevel] = useState<Level>(4);
  const { plan, completedIds } = useDailyPlan();
  const source = storedData.value;
  const finished = useMemo(() => finishedSessions(source), [source]);
  const recent = lastPlayedGame(games.map(game => game.id));
  const recentGame = recent ? games.find(game => game.id === recent.gameId) : undefined;
  const [, navigate] = useLocation();

  function resumeForGame(game: GameMetadata): { level: Level; url: string } | undefined {
    const pendingLevel = unfinishedLevel(game.id);
    if (pendingLevel !== undefined) return { level: pendingLevel, url: `/play/${game.id}?level=${pendingLevel}` };
    const challenge = plan.challenges.find(item => item.gameId === game.id && !completedIds.has(item.challengeId));
    if (challenge && unfinishedLevel(game.id, challenge.challengeId) === challenge.level) {
      return { level: challenge.level, url: dailyPlayUrl(plan, challenge) };
    }
    return undefined;
  }

  function select(game: GameMetadata) {
    audioService.activate();
    audioService.play('ui.click');
    const pending = resumeForGame(game);
    if (pending) {
      navigate(pending.url);
      return;
    }
    setLevel(4);
    setSelected(game);
  }

  function quickPlay() {
    audioService.activate();
    if (!recent) {
      navigate(`/play/${games[0].id}?level=1`);
      return;
    }
    const challenge = recent.status !== 'finished' && plan.challenges.find(item =>
      item.challengeId === recent.challengeId && !completedIds.has(item.challengeId));
    navigate(challenge ? dailyPlayUrl(plan, challenge) : `/play/${recent.gameId}?level=${recent.level}`);
  }

  return <div class={screenClass}>
    <DailyBanner title="Khởi động" highlight="trí não!" headingPrefix="BrainGarden – " actions={<Button variant="accent" class="max-md:px-3" onClick={quickPlay}><ArtIcon name="play" size={19} />{recent ? 'Chơi tiếp' : 'Chơi ngay'}</Button>}>
      {recentGame && recent ? `Tiếp tục luyện tập với ${recentGame.title} · Level ${recent.level}.` : '8 trò chơi trí tuệ · 80 cấp độ miễn phí cho cả gia đình.'}
    </DailyBanner>
    <section class="min-w-0" aria-labelledby="game-library-title">
      <div class="mb-3 flex flex-wrap items-center gap-3"><h2 id="game-library-title" class="shrink-0 text-base font-extrabold">Chọn theo kỹ năng</h2><CategoryFilter value={category} onChange={setCategory} /></div>
      <div class="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4 lg:gap-4 short-desktop:gap-2.5">
        {games.filter(game => category === 'all' || game.category === category).map(game => {
          const pending = resumeForGame(game);
          const completed = finished.filter(row => row.gameId === game.id);
          const completedLevels = new Set(completed.flatMap(row => row.level ? [row.level] : [])).size;
          return <GameCard key={game.id} game={game} onSelect={() => select(game)} unfinishedLevel={pending?.level}
            completedLevels={completedLevels} completedPlays={completed.length} />;
        })}
      </div>
    </section>
    {selected && <GameGuide game={selected} level={level} onLevel={setLevel} open onClose={() => setSelected(null)} onStart={() => {
      audioService.activate();
      navigate(`/play/${selected.id}?level=${level}`);
    }} />}
  </div>;
}
