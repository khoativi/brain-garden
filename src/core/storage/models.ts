import type { Level } from '../game-engine/levels';
import type { GameId, Difficulty } from '../../types/game';
import type { GameResult } from '../game-engine/contracts';
import type { Settings } from '../settings/settings';

export type PlayMode = 'free' | 'random' | 'daily';

export interface SessionRow {
  sessionId: string;
  gameId: GameId;
  difficulty: Difficulty;
  level?: Level;
  mode: PlayMode;
  status: GameResult['status'];
  finishedAt: number;
  activityDate: string;
  configKey: string;
  challengeId?: string;
  planId?: string;
  result: GameResult;
  newRecord: boolean;
}

export interface PersonalRecord {
  id: string;
  gameId: GameId;
  difficulty: Difficulty;
  level?: Level;
  mode: PlayMode;
  rulesVersion: number;
  configKey: string;
  resultId: string;
  result: GameResult;
  updatedAt: number;
}

export interface DailyCompletion {
  challengeId: string;
  planId: string;
  date: string;
  sessionId: string;
  completedAt: number;
}
export interface SettingsRow { id: 'settings'; value: Settings }
