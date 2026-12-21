import type { Level } from './levels';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { GameId } from '../../types/game';
import { getGameContract } from '../game-registry/registry';
import { audioService } from '../audio/AudioService';
import type { DailyContext } from '../daily/engine';
import { saveSession, type SaveReceipt } from '../storage/repository';
import { rememberAttempt } from '../storage/unfinished';
import type { GameEvent } from './events';
import type { GameResult, GameSessionSnapshot } from './contracts';
import { GameSession } from './GameSession';

const isVisible = () => !document.hidden && document.hasFocus();

export interface ResultSaveState {
  sessionId: string;
  status: 'saving' | 'saved' | 'failed';
  receipt?: SaveReceipt;
}

/** One controller per mounted game route. Viewport changes only redraw the existing view. */
export function useGameSession(gameId: GameId, level: Level, seed?: string, daily?: DailyContext, random = false) {
  const [session] = useState(() => new GameSession({
    gameId, level, contract: getGameContract(gameId), seed, isVisible,
  }));
  const context = useRef(daily).current;
  const mounted = useRef(false);
  const [snapshot, setSnapshot] = useState<GameSessionSnapshot | null>(null);
  const [feedback, setFeedback] = useState<GameEvent | null>(null);
  const [record, setRecord] = useState(false);
  const [saveState, setSaveState] = useState<ResultSaveState | null>(null);

  const persistTerminal = useCallback((result: GameResult) => {
    if (mounted.current && result.status === 'finished') setSaveState({ sessionId: result.sessionId, status: 'saving' });
    void saveSession(result, session.config, context, random ? 'random' : 'free').then(receipt => {
      if (!mounted.current || session.snapshot?.sessionId !== result.sessionId || result.status !== 'finished') return;
      setSaveState({ sessionId: result.sessionId, status: receipt.saved ? 'saved' : 'failed', receipt });
      if (receipt.saved && receipt.newRecord) session.announceRecord(result.sessionId);
    });
  }, [session, context, random]);

  function retrySave() {
    if (session.result?.status === 'finished' && saveState?.status === 'failed') persistTerminal(session.result);
  }

  useEffect(() => {
    mounted.current = true;
    const unsubscribe = session.subscribe(setSnapshot);
    const unsubscribeEvents = session.events.subscribe(event => {
      audioService.handleGameEvent(event);
      if (event.type === 'game.start' && session.snapshot) {
        rememberAttempt(session.snapshot, 'playing', context?.challenge.challengeId);
      }
      if ((event.type === 'game.finish' || event.type === 'game.abort') && session.result) {
        rememberAttempt(session.result, session.result.status, context?.challenge.challengeId);
        persistTerminal(session.result);
      }
      if (!mounted.current) return;
      if (event.type === 'game.correct' || event.type === 'game.match' || event.type === 'game.wrong') {
        setFeedback(event);
      } else if (event.type === 'game.start' || event.type === 'game.pause' ||
                 event.type === 'game.restart' || event.type === 'game.finish' || event.type === 'game.abort') {
        setFeedback(null);
      }
      if (event.type === 'game.record') setRecord(true);
      else if (event.type === 'game.restart' || event.type === 'game.start') {
        setRecord(false);
        setSaveState(null);
      }
    });

    const suspend = () => {
      const current = session.snapshot;
      if (current) session.pause(current.sessionId, 'visibility');
    };
    const onVisibility = () => { if (document.hidden) suspend(); };
    const onPageHide = (event: PageTransitionEvent) => {
      if (event.persisted) suspend();
      else if (session.snapshot) session.abort(session.snapshot.sessionId);
    };
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('freeze', suspend);
    window.addEventListener('blur', suspend);
    window.addEventListener('pagehide', onPageHide);

    session.prepare();

    return () => {
      mounted.current = false;
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('freeze', suspend);
      window.removeEventListener('blur', suspend);
      window.removeEventListener('pagehide', onPageHide);
      unsubscribe();
      session.dispose();
      unsubscribeEvents();
      audioService.releaseEffects();
      audioService.setPaused(false);
    };
  }, [session, persistTerminal, context?.challenge.challengeId]);

  useEffect(() => {
    if (snapshot?.status !== 'playing') return;
    const id = setInterval(() => {
      if (!session.canPlay()) return;
      const current = session.snapshot;
      if (!current) return;
      setSnapshot(previous => previous && previous.sessionId === current.sessionId &&
        Math.floor(previous.elapsedMs / 1000) === Math.floor(current.elapsedMs / 1000) ? previous : current);
    }, 200);
    return () => clearInterval(id);
  }, [session, snapshot?.sessionId, snapshot?.status]);

  return { session, snapshot, feedback, record, saveState, retrySave };
}
