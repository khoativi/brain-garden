import type { GameResult, DifficultyConfig } from '../game-engine/contracts';
import type { PlayMode, PersonalRecord } from '../storage/models';
import { adaptGameResult } from '../game-engine/resultAdapter';

export function configSignature(config: DifficultyConfig): string {
  return JSON.stringify(Object.keys(config).sort().map(key => [key, config[key]]));
}

export function recordId(result: GameResult, mode: PlayMode, configKey: string): string {
  return JSON.stringify([result.gameId, result.level ?? null, result.difficulty, mode, result.rulesVersion, configKey]);
}

/** Only terminal, complete sessions qualify for history and daily completion. */
export function isCompleted(result: GameResult): boolean {
  if (result.status !== 'finished' || result.startedAt === null || !Number.isFinite(result.elapsedMs) || result.elapsedMs < 0) return false;
  switch (result.gameId) {
    case 'memory-cards': return result.metrics.totalPairs > 0 && result.metrics.pairsFound === result.metrics.totalPairs;
    case 'position-memory': return result.metrics.totalRounds > 0 && result.metrics.roundsCompleted === result.metrics.totalRounds && result.metrics.cellsTotal > 0;
    case 'odd-one-out':
    case 'pattern':
    case 'quick-math': return result.metrics.totalRounds > 0 && result.metrics.roundsCompleted === result.metrics.totalRounds &&
      result.metrics.correct + result.metrics.errors === result.metrics.totalRounds;
    case 'number-order': return result.metrics.totalNumbers > 0 && result.metrics.numbersFound === result.metrics.totalNumbers;
    case 'reaction': return result.metrics.totalRounds > 0 && result.metrics.roundsCompleted === result.metrics.totalRounds &&
      result.metrics.validHits + result.metrics.earlyStarts + result.metrics.missed === result.metrics.totalRounds;
    case 'maze': return result.metrics.reachedGoal === 1;
  }
}

/** Game-specific ordered metrics; lower rank values are better within one record identity. */
function ranking(result: GameResult): readonly number[] | null {
  if (!isCompleted(result)) return null;
  const time = result.elapsedMs;
  switch (result.gameId) {
    case 'memory-cards': return [time, result.metrics.flips];
    case 'position-memory': return [-result.metrics.cellsCorrect / result.metrics.cellsTotal, -result.metrics.roundsCorrect, result.metrics.errors];
    case 'odd-one-out': return [-result.metrics.correct / result.metrics.totalRounds, time];
    case 'number-order': return [time, result.metrics.errors];
    case 'pattern': return [-result.metrics.correct / result.metrics.totalRounds];
    case 'quick-math': return [-result.metrics.correct / result.metrics.totalRounds, Number.isFinite(result.metrics.answerElapsedMs) ? result.metrics.answerElapsedMs / result.metrics.totalRounds : time / result.metrics.totalRounds];
    case 'reaction': return result.metrics.validHits > 0 && result.metrics.averageReactionMs !== null ? [result.metrics.averageReactionMs, -result.metrics.validHits] : null;
    case 'maze': return [time, result.metrics.steps];
  }
}

export function isPersonalBest(result: GameResult, mode: PlayMode, configKey: string, previous?: PersonalRecord): boolean {
  const next = ranking(result);
  if (!next || next.some(value => !Number.isFinite(value))) return false;
  if (!previous) return true;
  if (previous.id !== recordId(result, mode, configKey) || previous.gameId !== result.gameId ||
      previous.level !== result.level || previous.difficulty !== result.difficulty || previous.mode !== mode || previous.rulesVersion !== result.rulesVersion ||
      previous.configKey !== configKey || previous.result.gameId !== result.gameId) return false;
  const old = ranking(previous.result);
  if (!old) return true;
  for (let index = 0; index < next.length; index++) {
    if (next[index] !== old[index]) return next[index] < old[index];
  }
  return false;
}

export function describeRecord(record: PersonalRecord): string {
  const labels: Record<GameResult['gameId'], readonly string[]> = {
    'memory-cards': ['Thời gian', 'Lượt lật'], 'position-memory': ['Tỷ lệ đúng', 'Vòng đúng'],
    'odd-one-out': ['Tỷ lệ đúng', 'Thời gian'], 'number-order': ['Thời gian', 'Lỗi'],
    pattern: ['Tỷ lệ đúng'], 'quick-math': ['Tỷ lệ đúng', 'TB trả lời'],
    reaction: ['Trung bình', 'Lượt hợp lệ'], maze: ['Thời gian', 'Bước'],
  };
  const metrics = adaptGameResult(record.result).metrics;
  return labels[record.gameId].map(label => {
    const metric = metrics.find(item => item.label === label);
    return metric ? `${metric.value} ${label === 'Lượt lật' ? 'lượt lật' : label === 'Bước' ? 'bước' : label === 'Lỗi' ? 'lỗi' : label === 'Vòng đúng' ? 'vòng đúng' : label === 'Lượt hợp lệ' ? 'lượt hợp lệ' : ''}`.trim() : '';
  }).filter(Boolean).join(' · ');
}
