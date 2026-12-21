import Dexie, { type Table } from 'dexie';
import type { DailyPlan } from '../daily/engine';
import type { SessionRow, PersonalRecord, DailyCompletion, SettingsRow } from './models';

class BrainGardenDatabase extends Dexie {
  sessions!: Table<SessionRow, string>;
  records!: Table<PersonalRecord, string>;
  dailyChallenges!: Table<DailyPlan, string>;
  dailyProgress!: Table<DailyCompletion, string>;
  settings!: Table<SettingsRow, string>;

  constructor() {
    super('BrainGarden');
    // Keep each published version immutable. Future schema changes append a version and upgrade transaction.
    this.version(1).stores({
      sessions: 'sessionId, status, gameId, difficulty, finishedAt, activityDate, [gameId+difficulty], planId',
      records: 'id, gameId, difficulty, mode, [gameId+difficulty]',
      dailyChallenges: 'id, date, challengeVersion',
      dailyProgress: 'challengeId, planId, date, sessionId',
      settings: 'id',
    });
    // Version 1 rows retain their original difficulty and record id, with level absent.
    this.version(2).stores({
      sessions: 'sessionId, status, gameId, difficulty, level, finishedAt, activityDate, [gameId+difficulty], [gameId+level], planId',
      records: 'id, gameId, difficulty, level, mode, [gameId+difficulty], [gameId+level]',
    });
  }
}

export const db = new BrainGardenDatabase();

let opening: Promise<void> | undefined;

/** An unavailable or blocked IndexedDB connection must not hold the game flow open indefinitely. */
export function openDatabase(): Promise<void> {
  if (db.isOpen()) return Promise.resolve();
  if (opening) return opening;
  opening = new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      db.close();
      reject(new Error('IndexedDB open timed out'));
    }, 5000);
    void db.open().then(() => resolve(), reject).finally(() => clearTimeout(timeout));
  }).finally(() => { opening = undefined; });
  return opening;
}
