import type { Category, GameId } from '../../types/game';
import { games, getGame, type GameMetadata } from '../game-registry/registry';
import { dateFromKey, shiftDate } from '../daily/date';
import { isCompleted } from '../records/comparators';
import type { StoredData } from '../storage/repository';
import type { SessionRow } from '../storage/models';

const weekdays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const categories: readonly Category[] = ['memory', 'focus', 'logic', 'math', 'reaction', 'spatial'];

interface GameStats {
  plays: number;
  elapsedMs: number;
  highestLevel: number;
  sessions: SessionRow[];
}

export interface CompletedGameProgress {
  game: GameMetadata;
  plays: number;
  elapsedMs: number;
  highestLevel: number;
  sessions: readonly SessionRow[];
}

export function finishedSessions(data: StoredData): SessionRow[] {
  return data.sessions.filter(row => row.status === 'finished' && isCompleted(row.result));
}

export function practiceDays(sessions: readonly SessionRow[], today: string) {
  const dates = new Set(sessions.map(row => row.activityDate));
  let cursor = dates.has(today) ? today : shiftDate(today, -1);
  let streak = 0;
  while (dates.has(cursor)) {
    streak++;
    cursor = shiftDate(cursor, -1);
  }
  const lastSeven = Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(today, index - 6);
    return { date, day: weekdays[dateFromKey(date)!.getDay()], active: dates.has(date) };
  });
  return { activeDays: dates.size, streak, lastSeven };
}

export function formatTrainingTime(elapsedMs: number) {
  const seconds = Math.floor(elapsedMs / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  if (hours) return `${hours} giờ ${minutes} phút`;
  if (minutes) return `${minutes} phút ${seconds % 60} giây`;
  return `${seconds} giây`;
}

export function summarizeProgress(data: StoredData, today: string) {
  const sessions = finishedSessions(data);
  const { activeDays, streak, lastSeven } = practiceDays(sessions, today);
  const countsByDay = new Map<string, number>();
  const byGame = new Map<GameId, GameStats>();
  const previousStart = shiftDate(today, -13);
  const currentStart = shiftDate(today, -6);
  const current = new Map<Category, number>(), previous = new Map<Category, number>();
  for (const row of sessions) {
    countsByDay.set(row.activityDate, (countsByDay.get(row.activityDate) ?? 0) + 1);
    const stats: GameStats = byGame.get(row.gameId) ?? { plays: 0, elapsedMs: 0, highestLevel: 0, sessions: [] };
    stats.plays++;
    stats.elapsedMs += row.result.elapsedMs;
    stats.highestLevel = Math.max(stats.highestLevel, row.level ?? 0);
    stats.sessions.push(row);
    byGame.set(row.gameId, stats);
    const category = getGame(row.gameId)?.category;
    if (!category || row.activityDate > today || row.activityDate < previousStart) continue;
    const period = row.activityDate >= currentStart ? current : previous;
    period.set(category, (period.get(category) ?? 0) + 1);
  }
  const completeByPlan = new Map<string, { date: string; count: number }>();
  for (const item of data.dailyProgress) {
    const group = completeByPlan.get(item.planId) ?? { date: item.date, count: 0 };
    completeByPlan.set(item.planId, { date: group.date, count: group.count + 1 });
  }
  return {
    totalPlays: sessions.length, totalElapsedMs: sessions.reduce((sum, row) => sum + row.result.elapsedMs, 0),
    activeDays, streak, dailyCompleted: data.dailyProgress.length,
    fullDailyDays: new Set([...completeByPlan.values()].filter(item => item.count >= 5).map(item => item.date)).size,
    activity: lastSeven.map(item => ({ ...item, plays: countsByDay.get(item.date) ?? 0 })),
    skills: categories.map(category => ({ category, current: current.get(category) ?? 0, previous: previous.get(category) ?? 0 })),
    practicedCategories: new Set(sessions.map(row => getGame(row.gameId)?.category).filter(Boolean)).size,
    games: games.flatMap((game): CompletedGameProgress[] => {
      const stats = byGame.get(game.id);
      if (!stats) return [];
      return [{ game, ...stats, sessions: stats.sessions.sort((a, b) => b.finishedAt - a.finishedAt) }];
    }),
    history: [...sessions].sort((a, b) => b.finishedAt - a.finishedAt).slice(0, 10),
    records: [...data.records].sort((a, b) => a.gameId.localeCompare(b.gameId) ||
      ['easy', 'medium', 'hard'].indexOf(a.difficulty) - ['easy', 'medium', 'hard'].indexOf(b.difficulty) || (a.level ?? 0) - (b.level ?? 0) || a.mode.localeCompare(b.mode)),
  };
}
