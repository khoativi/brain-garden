import { signal } from '@preact/signals';
import { liveQuery } from 'dexie';
import type { GameResult, DifficultyConfig } from '../game-engine/contracts';
import type { GameId } from '../../types/game';
import { type DailyContext, type DailyPlan, matchesDaily } from '../daily/engine';
import { localDateKey } from '../daily/date';
import { configSignature, isCompleted, isPersonalBest, recordId } from '../records/comparators';
import { db, openDatabase } from './database';
import type { DailyCompletion, PersonalRecord, SessionRow, PlayMode } from './models';

export interface StoredData {
  sessions: readonly SessionRow[];
  records: readonly PersonalRecord[];
  dailyProgress: readonly DailyCompletion[];
}

export const storedData = signal<StoredData>({ sessions: [], records: [], dailyProgress: [] });
export const storageState = signal<'loading' | 'ready' | 'unavailable'>('loading');
export const temporaryDailyProgress = signal<readonly DailyCompletion[]>([]);
const lastFinished = signal<{ gameId: GameId; finishedAt: number } | null>(null);
let subscription: { unsubscribe(): void } | undefined;
let readGeneration = 0;

export function refreshStorage() {
  const generation = ++readGeneration;
  subscription?.unsubscribe();
  subscription = undefined;
  storageState.value = 'loading';
  const fail = (error: unknown) => {
    if (generation !== readGeneration) return;
    console.warn('BrainGarden storage read failed', error);
    storageState.value = 'unavailable';
  };
  void openDatabase().then(() => {
    if (generation !== readGeneration) return;
    subscription = liveQuery(() => db.transaction('r', db.sessions, db.records, db.dailyProgress, async () => ({
      sessions: await db.sessions.orderBy('finishedAt').reverse().toArray(),
      records: await db.records.toArray(),
      dailyProgress: await db.dailyProgress.toArray(),
    }))).subscribe({
      next(data) {
        if (generation !== readGeneration) return;
        storedData.value = data;
        storageState.value = 'ready';
        const savedIds = new Set(data.dailyProgress.map(item => item.challengeId));
        temporaryDailyProgress.value = temporaryDailyProgress.peek().filter(item => !savedIds.has(item.challengeId));
      },
      error: fail,
    });
  }, fail);
}

export function connectStorage() {
  refreshStorage();
  return () => { readGeneration++; subscription?.unsubscribe(); subscription = undefined; };
}

export function lastCompletedGame(): GameId | undefined {
  const persisted = storedData.value.sessions.find(row => row.status === 'finished' && isCompleted(row.result));
  const local = lastFinished.value;
  return local && (!persisted || local.finishedAt >= persisted.finishedAt) ? local.gameId : persisted?.gameId;
}

export function completedChallengeIds(planId: string): Set<string> {
  return new Set([...storedData.value.dailyProgress, ...temporaryDailyProgress.value]
    .filter(item => item.planId === planId).map(item => item.challengeId));
}

export async function ensureDailyPlan(plan: DailyPlan): Promise<boolean> {
  try {
    await openDatabase();
    await db.transaction('rw', db.dailyChallenges, async () => {
      if (!await db.dailyChallenges.get(plan.id)) await db.dailyChallenges.add(plan);
    });
    return true;
  } catch (error) {
    console.warn('BrainGarden challenge storage failed', error);
    return false;
  }
}

export interface SaveReceipt {
  sessionId: string;
  saved: boolean;
  newRecord: boolean;
  completedIds: readonly string[];
}
const pending = new Map<string, Promise<SaveReceipt>>();

function completionFor(result: GameResult, context: DailyContext): DailyCompletion {
  return {
    challengeId: context.challenge.challengeId, planId: context.plan.id, date: context.plan.date,
    sessionId: result.sessionId, completedAt: result.finishedAt,
  };
}

function rememberTemporary(completion: DailyCompletion) {
  if (!temporaryDailyProgress.peek().some(item => item.challengeId === completion.challengeId)) {
    temporaryDailyProgress.value = [...temporaryDailyProgress.peek(), completion];
  }
}

async function persist(result: GameResult, config: DifficultyConfig, context?: DailyContext, playMode: PlayMode = 'free'): Promise<SaveReceipt> {
  const completed = isCompleted(result);
  const daily = context && matchesDaily(result, context) ? context : undefined;
  const receipt = (saved: boolean, newRecord = false, ids: readonly string[] = []): SaveReceipt => ({
    sessionId: result.sessionId, saved, newRecord,
    completedIds: daily ? [...new Set([...ids, ...completedChallengeIds(daily.plan.id)])] : [],
  });
  if (result.status === 'finished' && !completed) return receipt(false);
  if (completed) {
    const previous = lastFinished.peek();
    if (!previous || result.finishedAt >= previous.finishedAt) lastFinished.value = { gameId: result.gameId, finishedAt: result.finishedAt };
  }
  const mode = daily ? 'daily' : playMode === 'random' ? 'random' : 'free';
  const configKey = configSignature(config);
  try {
    await openDatabase();
    const saved = await db.transaction('rw', db.sessions, db.records, db.dailyChallenges, db.dailyProgress, async () => {
      const existing = await db.sessions.get(result.sessionId);
      if (existing) {
        if (existing.status !== result.status || existing.gameId !== result.gameId ||
            existing.level !== result.level || existing.difficulty !== result.difficulty || existing.result.seed !== result.seed || existing.result.contentSignature !== result.contentSignature ||
            existing.result.rulesVersion !== result.rulesVersion || existing.mode !== mode ||
            existing.configKey !== configKey || existing.challengeId !== daily?.challenge.challengeId) {
          throw new Error('Session result already finalized with different identity');
        }
        const ids = existing.planId ? (await db.dailyProgress.where('planId').equals(existing.planId).toArray()).map(item => item.challengeId) : [];
        return { newRecord: existing.newRecord, ids };
      }

      let newRecord = false;
      if (completed) {
        const id = recordId(result, mode, configKey);
        const previous = await db.records.get(id);
        newRecord = isPersonalBest(result, mode, configKey, previous);
        if (newRecord) await db.records.put({
          id, gameId: result.gameId, difficulty: result.difficulty, level: result.level, mode, rulesVersion: result.rulesVersion,
          configKey, resultId: result.sessionId, result, updatedAt: result.finishedAt,
        });
      }

      const row: SessionRow = {
        sessionId: result.sessionId, gameId: result.gameId, difficulty: result.difficulty, level: result.level, mode,
        status: result.status, finishedAt: result.finishedAt, activityDate: localDateKey(new Date(result.finishedAt)),
        configKey, challengeId: daily?.challenge.challengeId, planId: daily?.plan.id, result, newRecord,
      };
      await db.sessions.add(row);

      let ids: string[] = [];
      if (daily && completed) {
        const storedPlan = await db.dailyChallenges.get(daily.plan.id);
        if (storedPlan && !matchesDaily(result, { plan: storedPlan, challenge: daily.challenge })) throw new Error('Challenge mismatch');
        if (!storedPlan) await db.dailyChallenges.add(daily.plan);
        const completion = completionFor(result, daily);
        if (!await db.dailyProgress.get(completion.challengeId)) await db.dailyProgress.add(completion);
        ids = (await db.dailyProgress.where('planId').equals(daily.plan.id).toArray()).map(item => item.challengeId);
      }
      return { newRecord, ids };
    });
    if (storageState.peek() === 'unavailable') refreshStorage();
    return receipt(true, saved.newRecord, saved.ids);
  } catch (error) {
    console.warn('BrainGarden session storage failed', error);
    // A failed write must never award a persisted record, but the current daily flow can continue in memory.
    if (daily && completed) rememberTemporary(completionFor(result, daily));
    return receipt(false);
  }
}

/** A transaction and unique primary key make repeated saves safe even across tabs. */
export function saveSession(result: GameResult, config: DifficultyConfig, daily?: DailyContext, mode: PlayMode = 'free'): Promise<SaveReceipt> {
  const existing = pending.get(result.sessionId);
  if (existing) return existing;
  const operation = persist(result, config, daily, mode).finally(() => pending.delete(result.sessionId));
  pending.set(result.sessionId, operation);
  return operation;
}
