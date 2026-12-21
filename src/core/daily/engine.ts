import { levelsForDifficulty, type Level } from '../game-engine/levels';
import type { Difficulty, GameId } from '../../types/game';
import { games, getGameContract, type GameMetadata } from '../game-registry/registry';
import { randomSelection, seededRandom, shuffle } from '../game-engine/random';
import type { GameResult } from '../game-engine/contracts';
import { dateFromKey, localDateKey } from './date';

export const CHALLENGE_VERSION = 2;
export interface DailyChallenge {
  challengeId: string;
  gameId: GameId;
  difficulty: Difficulty;
  level: Level;
  rulesVersion: number;
  seed: string;
  estimatedMinutes: number;
}
export interface DailyPlan {
  id: string;
  date: string;
  challengeVersion: number;
  challenges: readonly DailyChallenge[];
}
export interface DailyContext { plan: DailyPlan; challenge: DailyChallenge }

const minutes: Record<GameId, readonly [number, number, number]> = {
  'memory-cards': [1, 2, 3], 'position-memory': [1, 2, 2], 'odd-one-out': [1, 2, 2],
  'number-order': [1, 2, 3], pattern: [2, 2, 3], 'quick-math': [1, 2, 3],
  reaction: [1, 1, 2], maze: [1, 2, 3],
};

export function generateDailyPlan(date: string): DailyPlan {
  if (!dateFromKey(date)) throw new RangeError('Invalid local date');
  const rules = games.map(game => `${game.id}.${getGameContract(game.id).rulesVersion}`).join(',');
  const id = `${date}:v${CHALLENGE_VERSION}:${rules}`;
  const random = seededRandom(id);
  const categories = [...new Set(games.map(game => game.category))];
  const selected: GameMetadata[] = [];
  for (const category of shuffle(categories, random)) {
    if (selected.length === 5) break;
    selected.push(randomSelection(games.filter(game => game.category === category), random));
  }
  if (selected.length < 5) selected.push(...shuffle(games.filter(game => !selected.includes(game)), random).slice(0, 5 - selected.length));
  const challenges = selected.map((game, index): DailyChallenge => {
    const difficulty = randomSelection(game.difficulties, random);
    const tier = difficulty === 'easy' ? 0 : difficulty === 'medium' ? 1 : 2;
    const level = randomSelection(levelsForDifficulty(difficulty), random);
    return {
      challengeId: `${id}:${index}`, gameId: game.id, difficulty, level,
      rulesVersion: getGameContract(game.id).rulesVersion,
      seed: `${id}:${index}:${game.id}:${level}`, estimatedMinutes: minutes[game.id][tier],
    };
  });
  return { id, date, challengeVersion: CHALLENGE_VERSION, challenges };
}

export function dailyContextFromRoute(gameId: string, date: string | null, challengeId: string | null): DailyContext | null {
  if (!date || !dateFromKey(date) || date > localDateKey() || !challengeId) return null;
  const plan = generateDailyPlan(date);
  const challenge = plan.challenges.find(item => item.challengeId === challengeId && item.gameId === gameId);
  return challenge ? { plan, challenge } : null;
}

export function dailyPlayUrl(plan: DailyPlan, challenge: DailyChallenge) {
  const search = new URLSearchParams({ from: 'daily', date: plan.date, challenge: challenge.challengeId, difficulty: challenge.difficulty, level: String(challenge.level) });
  return `/play/${challenge.gameId}?${search}`;
}

export function matchesDaily(result: GameResult, context: DailyContext) {
  const { challenge } = context;
  return context.plan.challenges.some(item => item.challengeId === challenge.challengeId &&
    item.gameId === result.gameId && item.seed === result.seed && item.level === result.level && item.difficulty === result.difficulty && item.rulesVersion === result.rulesVersion) &&
    challenge.gameId === result.gameId && challenge.seed === result.seed && challenge.level === result.level && challenge.difficulty === result.difficulty && challenge.rulesVersion === result.rulesVersion;
}
