import type { GameId } from '../../types/game';
import type { SessionIdentity } from '../game-engine/contracts';
import { defaultLevel, parseLevel, type Level } from '../game-engine/levels';
import { getGameContract } from '../game-registry/contracts';
import { storedData } from './repository';

interface Attempt {
  sessionId: string;
  level: Level;
  rulesVersion: number;
  startedAt: number;
  status: 'playing' | 'aborted' | 'finished';
  challengeId?: string;
}

const recent = new Map<string, Attempt>();
const keyFor = (gameId: GameId, challengeId?: string) =>
  `brain-garden:last-attempt:${gameId}:${challengeId ? 'daily' : 'free'}`;

function readAttempt(key: string): Attempt | undefined {
  const memory = recent.get(key);
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (typeof saved === 'object' && saved !== null &&
        'sessionId' in saved && typeof saved.sessionId === 'string' &&
        'level' in saved && typeof saved.level === 'number' &&
        'startedAt' in saved && typeof saved.startedAt === 'number' && Number.isFinite(saved.startedAt) &&
        'rulesVersion' in saved && typeof saved.rulesVersion === 'number' && Number.isFinite(saved.rulesVersion) &&
        'status' in saved && (saved.status === 'playing' || saved.status === 'aborted' || saved.status === 'finished')) {
      const level = parseLevel(String(saved.level));
      if (level) {
        const attempt: Attempt = { sessionId: saved.sessionId, level, startedAt: saved.startedAt,
          rulesVersion: saved.rulesVersion, status: saved.status,
          challengeId: 'challengeId' in saved && typeof saved.challengeId === 'string' ? saved.challengeId : undefined };
        if (!memory || attempt.startedAt > memory.startedAt ||
            (attempt.startedAt === memory.startedAt && memory.status === 'playing' && attempt.status !== 'playing')) return attempt;
      }
    }
  } catch { /* use the in-memory hint when browser storage is unavailable */ }
  return memory;
}

/** Only remember the level of an actually started attempt. Gameplay is generated afresh on return. */
export function rememberAttempt(
  snapshot: SessionIdentity & { startedAt: number | null },
  status: Attempt['status'],
  challengeId?: string,
) {
  if (!snapshot.level || snapshot.startedAt === null) return;
  const key = keyFor(snapshot.gameId, challengeId);
  const previous = readAttempt(key);
  if (previous && previous.rulesVersion === snapshot.rulesVersion && previous.challengeId === challengeId && (previous.startedAt > snapshot.startedAt ||
      (previous.startedAt === snapshot.startedAt && previous.sessionId !== snapshot.sessionId && status !== 'playing'))) return;
  const attempt: Attempt = {
    sessionId: snapshot.sessionId, level: snapshot.level, rulesVersion: snapshot.rulesVersion,
    startedAt: snapshot.startedAt, status, challengeId,
  };
  recent.set(key, attempt);
  try { localStorage.setItem(key, JSON.stringify(attempt)); } catch { /* in-memory fallback */ }
}

export function unfinishedLevel(gameId: GameId, challengeId?: string): Level | undefined {
  const rulesVersion = getGameContract(gameId).rulesVersion;
  let latest = readAttempt(keyFor(gameId, challengeId));
  if (latest?.challengeId !== challengeId || latest?.rulesVersion !== rulesVersion) latest = undefined;

  // Also support sessions saved before this navigation hint was introduced.
  for (const row of storedData.peek().sessions) {
    if (row.gameId !== gameId || row.result.rulesVersion !== rulesVersion || !row.level ||
        row.result.startedAt === null || (challengeId ? row.challengeId !== challengeId : row.mode === 'daily')) continue;
    if (latest && (row.result.startedAt < latest.startedAt ||
        (row.result.startedAt === latest.startedAt && latest.sessionId !== row.sessionId))) continue;
    latest = {
      sessionId: row.sessionId, level: row.level, rulesVersion, startedAt: row.result.startedAt,
      status: row.status, challengeId,
    };
  }
  return latest && latest.status !== 'finished' ? latest.level : undefined;
}

export function lastPlayedGame(gameIds: readonly GameId[]): (Attempt & { gameId: GameId }) | undefined {
  let latest: (Attempt & { gameId: GameId }) | undefined;
  function consider(candidate: Attempt & { gameId: GameId }) {
    if (!latest || candidate.startedAt > latest.startedAt ||
        (candidate.startedAt === latest.startedAt && candidate.sessionId === latest.sessionId && candidate.status !== 'playing')) latest = candidate;
  }
  for (const gameId of gameIds) {
    for (const key of [keyFor(gameId), keyFor(gameId, 'daily')]) {
      const attempt = readAttempt(key);
      if (attempt) consider({ ...attempt, gameId });
    }
  }
  for (const row of storedData.peek().sessions) {
    if (row.result.startedAt === null || !gameIds.includes(row.gameId)) continue;
    consider({
      gameId: row.gameId, sessionId: row.sessionId, level: row.level ?? defaultLevel(row.difficulty),
      startedAt: row.result.startedAt, status: row.status, rulesVersion: row.result.rulesVersion, challengeId: row.challengeId,
    });
  }
  return latest;
}
