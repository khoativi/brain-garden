import { defaultLevel, difficultyForLevel, levels, parseLevel, type Level } from '../core/game-engine/levels';
import { lazy, Suspense } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useLocation, useSearch } from 'wouter-preact';
import { ArtIcon } from '../components/sprite/ArtIcon';
import { getGame, games, type GameMetadata } from '../core/game-registry/registry';
import { GameShell } from '../core/game-shell/GameShell';
import { dailyContextFromRoute, dailyPlayUrl, type DailyContext } from '../core/daily/engine';
import { completedChallengeIds } from '../core/storage/repository';
import { chooseRandomGame } from '../core/game-registry/randomPlay';
import { Dialog } from '../components/ui/Dialog';
import { Button } from '../components/ui/Button';
import { GameGuide } from '../components/dialogs/GameGuide';
import { GamePause } from '../components/dialogs/GamePause';
import { GameResult } from '../components/dialogs/GameResult';
import { preloadAtlas } from '../components/sprite/atlas';
import { audioService } from '../core/audio/AudioService';
import { FeedbackLayer } from '../core/effects/FeedbackLayer';
import { vi } from '../i18n/vi';
import { useGameSession } from '../core/game-engine/useGameSession';
import { adaptGameResult } from '../core/game-engine/resultAdapter';
import { createLiveController, type GameController } from '../core/game-registry/liveControllers';

type Overlay = 'pause' | 'guide' | 'result' | 'tip' | 'difficulty' | 'next-guide';

export function Play({ gameId }: { gameId: string }) {
  const game = getGame(gameId);
  const search = new URLSearchParams(useSearch());
  const requestedDifficulty = search.get('difficulty');
  const daily = search.get('from') === 'daily' ? dailyContextFromRoute(gameId, search.get('date'), search.get('challenge')) : null;
  const random = search.get('from') === 'random';
  const level = daily?.challenge.level ?? parseLevel(search.get('level')) ?? defaultLevel(requestedDifficulty === 'easy' || requestedDifficulty === 'hard' ? requestedDifficulty : 'medium');
  const seed = daily?.challenge.seed;
  const [, navigate] = useLocation();
  if (search.get('from') === 'daily' && !daily) return <main class="p-5"><h1>Thử thách không khả dụng</h1><p class="my-3 text-sm text-muted">Hãy mở tiến độ hôm nay để tiếp tục.</p><Button onClick={() => navigate('/progress')}>Thành tích</Button></main>;
  return game ? <GameRoute key={JSON.stringify([game.id, level, daily?.challenge.challengeId, random, seed])} game={game} level={level} daily={daily ?? undefined} random={random} seed={seed} />
    : <main class="p-5"><h1>Không tìm thấy trò chơi</h1><Button onClick={() => navigate('/')}>{vi.home}</Button></main>;
}

function GameRoute({ game, level, daily, random, seed }: { game: GameMetadata; level: Level; daily?: DailyContext; random: boolean; seed?: string }) {
  const [, navigate] = useLocation();
  const difficulty = difficultyForLevel(level);
  const mode = daily ? "daily" : random ? "random" : "free";
  const nextLevel = levels.find(item => item === level + 1);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const { session, snapshot, feedback, record, saveState, retrySave } = useGameSession(game.id, level, seed, daily, random);
  const sessionId = snapshot?.sessionId;
  const playing = snapshot?.status === 'playing';
  const [activeController, setActiveController] = useState<GameController>();
  const controller = activeController?.sessionId === sessionId ? activeController : undefined;
  const [assetsReady, setAssetsReady] = useState(false);
  const [assetError, setAssetError] = useState(false);
  const [newLevel, setNewLevel] = useState<Level>(level);
  const [nextSelection, setNextSelection] = useState<GameMetadata | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const View = useMemo(() => lazy(game.loadView), [game]);

  function openOverlay(next: Overlay) {
    const current = session.snapshot;
    if (!current) return;
    if (current.status === 'finished') {
      setOverlay('result');
      return;
    }
    if (overlay === null && document.activeElement instanceof HTMLElement) trigger.current = document.activeElement;
    audioService.activate();
    session.pause(current.sessionId, next === 'pause' ? 'manual' : 'overlay');
    setOverlay(next);
  }

  function closeOverlay() {
    const current = session.snapshot;
    if (!current) return;
    if (current.status === 'paused' && !session.resume(current.sessionId)) {
      setOverlay('pause');
      return;
    }
    if (current.status === 'ready' && assetsReady && controller && !session.start(current.sessionId)) {
      setOverlay('pause');
      return;
    }
    setOverlay(null);
  }

  useEffect(() => {
    if (snapshot?.status === 'finished') setOverlay('result');
    else if (snapshot?.status === 'paused' && snapshot.pauseReason === 'visibility') setOverlay(previous => previous ?? 'pause');
  }, [snapshot?.sessionId, snapshot?.status, snapshot?.pauseReason]);

  useEffect(() => {
    if (overlay !== null || !trigger.current) return;
    const target = trigger.current;
    trigger.current = null;
    const frame = requestAnimationFrame(() => { if (target.isConnected) target.focus(); });
    return () => cancelAnimationFrame(frame);
  }, [overlay]);

  useEffect(() => {
    let active = true;
    void Promise.all([game.loadView(), ...game.atlases.map(preloadAtlas)]).then(() => {
      if (active) setAssetsReady(true);
    }, error => {
      if (active) { setAssetError(true); console.error('BrainGarden game loading failed', error); }
    });
    return () => { active = false; };
  }, [game]);

  useEffect(() => {
    if (!sessionId) return;
    const current = session.snapshot;
    if (!current || current.sessionId !== sessionId) return;
    const next = createLiveController(session, current);
    setActiveController(next);
    return () => next.dispose();
  }, [session, sessionId]);

  useEffect(() => {
    if (playing && controller) controller.activate();
  }, [playing, controller]);

  useEffect(() => {
    if (!assetsReady || !controller || snapshot?.status !== 'ready' || overlay !== null) return;
    if (!session.start(snapshot.sessionId)) setOverlay('pause');
  }, [session, assetsReady, controller, snapshot?.sessionId, snapshot?.status, overlay]);

  const dailyUrl = daily ? `/progress?date=${daily.plan.date}` : '/progress';
  function back() {
    if (sessionId) session.abort(sessionId);
    navigate(daily ? dailyUrl : '/');
  }

  function restart() {
    if (!sessionId || !assetsReady) return;
    audioService.activate();
    if (session.restart(sessionId)) setOverlay(null);
  }

  const save = saveState?.sessionId === sessionId ? saveState : null;
  const saving = !save || save.status === 'saving';
  const completedIds = daily ? new Set([...completedChallengeIds(daily.plan.id), ...(save?.receipt?.completedIds ?? [])]) : new Set<string>();
  const dailyDone = !!daily && daily.plan.challenges.every(challenge => completedIds.has(challenge.challengeId));

  function nextGame() {
    if (saving) return;
    if (daily) {
      const next = daily.plan.challenges.find(item => !completedIds.has(item.challengeId));
      navigate(next ? dailyPlayUrl(daily.plan, next) : dailyUrl);
      return;
    }
    const index = games.findIndex(item => item.id === game.id);
    const next = random ? chooseRandomGame(game.id) : games[(index + 1) % games.length];
    setNextSelection(next);
    setNewLevel(level);
    setOverlay('next-guide');
  }

  function advanceLevel() {
    if (saving || daily || !nextLevel) return;
    audioService.activate();
    navigate(`/play/${game.id}?level=${nextLevel}${random ? '&from=random' : ''}`);
  }

  const difficultyAction = { label: 'Chọn level', action: () => {
    setNewLevel(nextLevel ?? level);
    openOverlay('difficulty');
  }};
  const singleBoard = game.id === 'number-order' || game.id === 'maze';
  const nextBoardAction = { label: 'Màn tiếp theo', action: nextGame, disabled: snapshot?.status !== 'finished' || saving };
  const primary = controller?.primary ?? (game.id === 'memory-cards' && !daily ? difficultyAction : singleBoard ? nextBoardAction : undefined);
  const metrics = controller && snapshot ? controller.hud(snapshot) : [];
  const result = session.result?.status === 'finished' ? adaptGameResult(session.result) : null;
  const questionFeedback = controller?.gameId === 'odd-one-out' || controller?.gameId === 'pattern' || controller?.gameId === 'quick-math'
    ? controller.state.selectedIndex !== null : true;

  return <GameShell title={game.title} level={level} category={game.category} wideBoard={game.id === 'memory-cards' && difficulty === 'hard'} metrics={metrics}
    stageLocked={overlay !== null || (!assetError && (!playing || !controller))} tip={game.tip} onBack={back}
    onHelp={() => openOverlay('guide')} onPause={() => openOverlay('pause')}
    onChooseLevel={daily ? undefined : () => { setNewLevel(level); openOverlay('difficulty'); }}
    controls={<>
      <Button variant="secondary" disabled={!sessionId || !assetsReady} onClick={restart}><ArtIcon name="repeat" size={19} />Chơi lại</Button>
      {['odd-one-out','pattern','quick-math'].includes(game.id) && <Button variant="secondary" disabled={!playing} onClick={() => openOverlay('tip')} class="px-2! md:px-4!" aria-label="Gợi ý"><ArtIcon name="lightbulb" size={19} /><span class="hidden md:inline short-landscape:hidden">Gợi ý</span></Button>}
      {primary && <Button disabled={(!playing && !(singleBoard && snapshot?.status === 'finished')) || ('disabled' in primary && primary.disabled === true)}
        onKeyDown={event => { if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault(); }}
        onClick={event => { if (event.detail <= 1) { audioService.activate(); primary.action(); } }}><ArtIcon name="play" size={18} />{primary.label}</Button>}
    </>}
    overlay={overlay === 'guide' ? <GameGuide game={game} level={level} onLevel={() => undefined} mode={mode} open inGame onStart={closeOverlay} onClose={closeOverlay} />
      : overlay === 'difficulty' ? <GameGuide game={game} level={newLevel} onLevel={setNewLevel} mode={mode} open onClose={closeOverlay} onStart={() => {
        if (newLevel === level) restart();
        else {
          if (sessionId) session.abort(sessionId);
          navigate(`/play/${game.id}?level=${newLevel}${random ? '&from=random' : ''}`);
        }
      }} />
      : overlay === 'next-guide' && nextSelection ? <GameGuide game={nextSelection} level={newLevel} onLevel={setNewLevel} mode={mode} open onClose={() => setOverlay('result')} onStart={() => {
        audioService.activate();
        navigate(`/play/${nextSelection.id}?level=${newLevel}${random ? '&from=random' : ''}`);
      }} />
      : overlay === 'pause' ? <GamePause open onClose={closeOverlay} onRestart={restart} onExit={back} />
      : overlay === 'result' && result ? <GameResult open gameName={game.title} level={level} nextLevel={daily ? undefined : nextLevel} onNextLevel={advanceLevel} metrics={result.metrics} progress={result.progress} record={record} daily={!!daily} saveStatus={save?.status ?? 'saving'} onRetrySave={retrySave} dailyProgress={daily ? { count: completedIds.size, total: daily.plan.challenges.length } : undefined} nextLabel={daily ? dailyDone ? 'Hoàn thành ngày' : 'Tiếp tục thử thách hằng ngày' : random ? 'Chơi ngẫu nhiên tiếp' : 'Trò chơi khác'} onClose={closeOverlay} onRestart={restart} onHome={() => navigate('/')} onNext={nextGame} />
      : overlay === 'tip' ? <Dialog open title="Mẹo nhỏ" icon={<ArtIcon name="lightbulb" />} onClose={closeOverlay} footer={<Button onClick={closeOverlay}>Đã hiểu</Button>}><p class="rounded-control bg-[#fff5d9] p-3 text-sm text-muted">{game.tip}</p></Dialog> : null}>
    <Suspense fallback={<div role="status" class="grid h-full place-items-center text-sm font-extrabold text-primary-strong">Đang tải…</div>}>
      {assetError ? <div role="alert" class="grid h-full place-content-center justify-items-center gap-3 p-4 text-center text-sm text-muted"><p>Không thể tải trò chơi. Hãy thử lại.</p><Button onClick={() => window.location.reload()}>Tải lại</Button></div>
        : controller && snapshot?.status !== 'ready'
        ? <View key={controller.sessionId} controller={controller} difficulty={difficulty} paused={!playing || overlay !== null} />
        : <div role="status" class="grid h-full place-items-center text-sm font-extrabold text-primary-strong">Đang tải…</div>}
    </Suspense>
    {playing && feedback && feedback.sessionId === sessionId && questionFeedback && game.id !== 'position-memory' && game.id !== 'reaction' &&
      <FeedbackLayer key={`${feedback.sessionId}:${feedback.sequence}`} kind={feedback.type === 'game.wrong' ? 'wrong' : 'correct'} message={feedback.type === 'game.wrong' ? 'Thử lại nhé!' : 'Chính xác!'} />}
  </GameShell>;
}
