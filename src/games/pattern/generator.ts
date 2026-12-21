import { generateDistinct, contentSignature } from '../../core/game-engine/replay';
import { randomInt, randomSelection, shuffle, uniqueRandomSelection, type RandomSource } from '../../core/game-engine/random';
import { makeChoices, numericChoices, type Choices } from '../question/choices';
import type { PatternConfig, PatternKind } from './config';

export const shapes = ['triangle', 'square', 'circle', 'diamond'] as const;
export const colors = ['đỏ', 'vàng', 'xanh dương', 'xanh lá'] as const;
export const symbols = ['star', 'lightning', 'puzzle', 'target'] as const;

export type Shape = typeof shapes[number];
export type Color = typeof colors[number];
export type Symbol = typeof symbols[number];
export type PatternTerm =
  | { kind: 'number'; value: number }
  | { kind: 'shape'; shape: Shape; color?: Color }
  | { kind: 'symbol'; symbol: Symbol };

export interface PatternQuestion extends Choices<PatternTerm> {
  kind: PatternKind;
  sequence: readonly PatternTerm[];
  explanation: string;
}

const numberTerm = (value: number): PatternTerm => ({ kind: 'number', value });
const shapeTerm = (shape: Shape, color?: Color): PatternTerm => ({ kind: 'shape', shape, color });
const symbolTerm = (symbol: Symbol): PatternTerm => ({ kind: 'symbol', symbol });
const key = (term: PatternTerm) => JSON.stringify(term);
const shapeNames: Record<Shape, string> = { triangle: 'tam giác', square: 'hình vuông', circle: 'hình tròn', diamond: 'hình thoi' };
const symbolNames: Record<Symbol, string> = { star: 'ngôi sao', lightning: 'tia sét', puzzle: 'mảnh ghép', target: 'mục tiêu' };

function numberQuestion(kind: PatternKind, sequence: number[], answer: number, candidates: number[], explanation: string, random: RandomSource): PatternQuestion {
  const choices = numericChoices(answer, candidates, 0, Math.max(30, answer * 2 + 10, ...sequence), random);
  return { kind, sequence: sequence.map(numberTerm), options: choices.options.map(numberTerm), correctIndex: choices.correctIndex, explanation };
}

export function generateArithmetic(config: PatternConfig, random: RandomSource): PatternQuestion {
  const step = randomInt(config.minStep, config.maxStep, random) * (randomInt(0, 1, random) ? 1 : -1);
  const start = randomInt(1, 12, random) + (step < 0 ? -step * config.visibleTerms : 0);
  const sequence = Array.from({ length: config.visibleTerms }, (_, i) => start + i * step);
  const answer = start + config.visibleTerms * step;
  return numberQuestion('arithmetic', sequence, answer, [answer - step, answer + step, answer + 1, answer - 1, answer + Math.abs(step) * 2],
    `Mỗi số ${step > 0 ? 'tăng' : 'giảm'} ${Math.abs(step)}. Số tiếp theo là ${answer}.`, random);
}

export function generateMultiplication(config: PatternConfig, random: RandomSource): PatternQuestion {
  const factor = randomInt(2, config.maxFactor, random);
  const count = config.multiplicationTerms;
  // Keep numeric sequences readable while graduating from four to six terms.
  const start = randomInt(1, Math.min(3, Math.floor(999 / factor ** count)), random);
  const sequence = Array.from({ length: count }, (_, i) => start * factor ** i);
  const last = sequence[sequence.length - 1];
  const answer = last * factor;
  return numberQuestion('multiply', sequence, answer, [last + factor, last * (factor - 1), last * (factor + 1), answer - factor],
    `Mỗi số gấp ${factor} lần số trước. ${last} × ${factor} = ${answer}.`, random);
}

export function generateAlternating(config: PatternConfig, random: RandomSource): PatternQuestion {
  const up = randomInt(config.minStep, Math.min(8, config.maxStep), random);
  const down = randomInt(config.minStep, Math.min(8, config.maxStep), random);
  const first = randomInt(1, 7, random);
  const second = randomInt(40, 55, random);
  const valueAt = (index: number) => index % 2 === 0 ? first + Math.floor(index / 2) * up : second - Math.floor(index / 2) * down;
  const sequence = Array.from({ length: config.visibleTerms }, (_, i) => valueAt(i));
  const answer = valueAt(config.visibleTerms);
  return numberQuestion('alternating', sequence, answer, [answer + up, answer - down, valueAt(config.visibleTerms - 1), valueAt(config.visibleTerms + 1)],
    `Hai dãy xen kẽ: vị trí lẻ tăng ${up}, vị trí chẵn giảm ${down}. Tiếp theo là ${answer}.`, random);
}

function repeatingQuestion(kind: PatternKind, cycle: readonly PatternTerm[], pool: readonly PatternTerm[], count: number, explanation: string, random: RandomSource): PatternQuestion {
  const sequence = Array.from({ length: count }, (_, i) => cycle[i % cycle.length]);
  const answer = cycle[count % cycle.length];
  return { kind, sequence, ...makeChoices(answer, pool, random, key), explanation };
}

export function generateShapes(config: PatternConfig, random: RandomSource): PatternQuestion {
  const cycle = uniqueRandomSelection(shapes, config.visibleTerms >= 6 ? 3 : 2, random);
  return repeatingQuestion('shapes', cycle.map(shape => shapeTerm(shape)), shapes.map(shape => shapeTerm(shape)), config.visibleTerms,
    `Lặp lại nhóm ${cycle.map(shape => shapeNames[shape]).join(' → ')}.`, random);
}

export function generateColorShapes(config: PatternConfig, random: RandomSource): PatternQuestion {
  // Advanced levels combine two independent cycles, each visible at least twice.
  const length = config.visibleTerms >= 6 ? 3 : 2;
  const cycleShapes = uniqueRandomSelection(shapes, config.independentColors ? 2 : length, random);
  const cycleColors = uniqueRandomSelection(colors, length, random);
  const termAt = (index: number) => shapeTerm(cycleShapes[index % cycleShapes.length], cycleColors[index % cycleColors.length]);
  const sequence = Array.from({ length: config.visibleTerms }, (_, index) => termAt(index));
  const next = config.visibleTerms;
  const nextShape = cycleShapes[next % cycleShapes.length];
  const nextColor = cycleColors[next % cycleColors.length];
  const answer = termAt(next);
  const distractors = [
    shapeTerm(nextShape, randomSelection(colors.filter(color => color !== nextColor), random)),
    shapeTerm(randomSelection(shapes.filter(shape => shape !== nextShape), random), nextColor),
    termAt(next + 1),
  ];
  return {
    kind: 'color-shapes', sequence, ...makeChoices(answer, distractors, random, key),
    explanation: `Hình lặp ${cycleShapes.map(shape => shapeNames[shape]).join(' → ')}; màu lặp ${cycleColors.join(' → ')}.`,
  };
}

export function generateSymbols(config: PatternConfig, random: RandomSource): PatternQuestion {
  const cycle = uniqueRandomSelection(symbols, config.visibleTerms >= 6 ? 3 : 2, random);
  return repeatingQuestion('symbols', cycle.map(symbolTerm), symbols.map(symbolTerm), config.visibleTerms,
    `Lặp lại nhóm ${cycle.map(symbol => symbolNames[symbol]).join(' → ')}.`, random);
}

const generators: Record<PatternKind, (config: PatternConfig, random: RandomSource) => PatternQuestion> = {
  arithmetic: generateArithmetic, multiply: generateMultiplication, alternating: generateAlternating,
  shapes: generateShapes, 'color-shapes': generateColorShapes, symbols: generateSymbols,
};

export function generatePatternQuestions(config: PatternConfig, random: RandomSource): PatternQuestion[] {
  const questions: PatternQuestion[] = [];
  const seen = new Set<string>();
  const signature = (question: PatternQuestion) => contentSignature(question.sequence);
  while (questions.length < config.rounds) {
    for (const kind of shuffle<PatternKind>(config.kinds, random)) {
      const question = generateDistinct(() => generators[kind](config, random), signature, seen);
      seen.add(signature(question));
      questions.push(question);
      if (questions.length === config.rounds) break;
    }
  }
  return questions;
}
