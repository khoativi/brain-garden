import type { Metric } from '../../types/game';
import type { GameResult, QuestionMetrics } from './contracts';

export interface ResultPresentation {
  metrics: readonly Metric[];
  progress: { value: number; max: number; label: string };
}

export function formatElapsed(elapsedMs: number): string {
  const seconds = Math.floor(Math.max(0, elapsedMs) / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}

const metric = (label: string, value: string | number): Metric => ({ label, value: String(value) });
const fraction = (value: number, total: number) => `${value}/${total}`;
const accuracy = (valid: number, total: number) => total > 0 ? `${Math.round(valid / total * 100)}%` : '—';
const duration = (value: number | null) => value === null ? '—' : `${Math.round(value)} ms`;

function questionResult(metrics: QuestionMetrics, time: Metric): ResultPresentation {
  return {
    metrics: [metric('Đúng', metrics.correct), metric('Sai', metrics.errors), metric('Tỷ lệ đúng', accuracy(metrics.correct, metrics.roundsCompleted)), time],
    progress: { value: metrics.roundsCompleted, max: metrics.totalRounds, label: 'Câu đã hoàn thành' },
  };
}

/** Formats already finalized metrics. It does not calculate a universal score or record. */
export function adaptGameResult(result: GameResult): ResultPresentation {
  const time = metric('Thời gian', formatElapsed(result.elapsedMs));
  switch (result.gameId) {
    case 'memory-cards': {
      const { flips, pairsFound, totalPairs } = result.metrics;
      return {
        metrics: [time, metric('Lượt lật', flips), metric('Số cặp', fraction(pairsFound, totalPairs))],
        progress: { value: pairsFound, max: totalPairs, label: 'Số cặp đã tìm' },
      };
    }
    case 'position-memory': {
      const { cellsCorrect, cellsTotal, roundsCompleted, roundsCorrect, totalRounds, errors } = result.metrics;
      return {
        metrics: [metric('Vòng đúng', fraction(roundsCorrect, totalRounds)), metric('Ô đúng', fraction(cellsCorrect, cellsTotal)), metric('Tỷ lệ đúng', accuracy(cellsCorrect, cellsTotal)), metric('Lỗi', errors)],
        progress: { value: roundsCompleted, max: totalRounds, label: 'Vòng đã hoàn thành' },
      };
    }
    case 'odd-one-out':
    case 'pattern':
      return questionResult(result.metrics, time);
    case 'quick-math': {
      const presentation = questionResult(result.metrics, time);
      const average = result.metrics.roundsCompleted && Number.isFinite(result.metrics.answerElapsedMs)
        ? `${(result.metrics.answerElapsedMs / result.metrics.roundsCompleted / 1000).toFixed(1)} giây` : '—';
      return { ...presentation, metrics: [...presentation.metrics, metric('TB trả lời', average)] };
    }
    case 'number-order': {
      const { numbersFound, totalNumbers, errors } = result.metrics;
      return {
        metrics: [time, metric('Lỗi', errors), metric('Đã tìm', fraction(numbersFound, totalNumbers))],
        progress: { value: numbersFound, max: totalNumbers, label: 'Số đã tìm' },
      };
    }
    case 'reaction': {
      const { averageReactionMs, fastestReactionMs, validHits, earlyStarts, missed, roundsCompleted, totalRounds } = result.metrics;
      return {
        metrics: [metric('Lượt hợp lệ', fraction(validHits, totalRounds)), metric('Bỏ lỡ', missed), metric('Chạm sớm', earlyStarts), metric('Nhanh nhất', duration(fastestReactionMs)), metric('Trung bình', duration(averageReactionMs))],
        progress: { value: roundsCompleted, max: totalRounds, label: 'Lượt đã hoàn thành' },
      };
    }
    case 'maze': {
      const { steps, reachedGoal } = result.metrics;
      return {
        metrics: [time, metric('Bước', steps)],
        progress: { value: reachedGoal, max: 1, label: 'Mê cung đã hoàn thành' },
      };
    }
  }
}
