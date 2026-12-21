import type { GameId } from '../../types/game';
import type { Level } from '../game-engine/levels';
import { getGameContract } from './contracts';
import { patternLevels, type PatternKind } from '../../games/pattern/config';
import { quickMathLevels, type MathOperation } from '../../games/quick-math/config';

const patternLabels: Record<PatternKind, string> = { arithmetic: 'cộng/trừ đều', multiply: 'nhân', alternating: 'xen kẽ', shapes: 'hình', 'color-shapes': 'hình và màu', symbols: 'ký hiệu' };
const operationLabels: Record<MathOperation, string> = { add: '+', subtract: '−', multiply: '×', divide: '÷' };

export function describeLevel(gameId: GameId, level: Level): string {
  const c = getGameContract(gameId).levels[level];
  switch (gameId) {
    case 'memory-cards': return `${c.cardCount} thẻ · ${Number(c.cardCount) / 2} cặp · ${Number(c.mismatchDelayMs) / 1000}s xem cặp sai · ${c.similarity === "similar" ? "Hình tương đồng" : "Hình đa dạng"}`;
    case 'position-memory': return `${c.columns}×${c.rows} ô · ${c.markedCells} ô cần nhớ · ${Number(c.memorizeMs) / 1000}s quan sát · ${c.rounds} vòng`;
    case 'odd-one-out': return `${Number(c.columns) * Number(c.rows)} hình · ${c.rounds} câu · ${c.variation === 'rotation' || c.variation === 'fine' ? `Hướng xoay ${c.rotationDegrees}°` : c.variation === 'mixed' ? 'Nhiều đặc điểm' : c.variation === 'detail' ? 'Chi tiết tương đồng' : c.variation === 'color' ? 'Màu sắc và hình' : 'Hình dạng'}`;
    case 'number-order': return `${c.columns}×${c.rows} ô · Tìm tăng dần từ ${c.start} đến ${Number(c.start) + (Number(c.columns) * Number(c.rows) - 1) * Number(c.step)} · Mỗi lần tăng ${c.step}`;
    case 'pattern': {
      const config = patternLevels[level];
      const kinds: readonly PatternKind[] = config.kinds;
      const terms = kinds.includes('multiply') && config.multiplicationTerms !== config.visibleTerms
        ? `${config.multiplicationTerms}–${config.visibleTerms}` : config.visibleTerms;
      return `${config.rounds} câu · ${terms} phần tử đã biết · ${kinds.map(kind => patternLabels[kind]).join(', ')}`;
    }
    case 'quick-math': {
      const config = quickMathLevels[level];
      return `${config.rounds} câu · ${config.steps} bước tính · Số đến ${config.maxOperand} · Toán hạng cộng/trừ từ ${config.minOperand} · ${config.operations.map(op => operationLabels[op]).join(' ')}`;
    }
    case 'reaction': return `${c.rounds} lượt · Mục tiêu ${(Number(c.targetWindowMs) / 1000).toFixed(2)}s · ${c.targetSize}px`;
    case 'maze': return `${c.columns}×${c.rows} ô · ${c.extraPassages === 0 ? 'Đường đi duy nhất' : 'Nhiều lối đi'} · đường giải mục tiêu ${c.minPath}–${c.maxPath} bước`;
  }
}
