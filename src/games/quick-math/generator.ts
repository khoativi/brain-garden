import { generateDistinct } from '../../core/game-engine/replay';
import { randomInt, randomSelection, shuffle, type RandomSource } from '../../core/game-engine/random';
import { numericChoices, type Choices } from '../question/choices';
import type { MathConfig, MathOperation } from './config';

export interface MathQuestion extends Choices<number> {
  expression: string;
  explanation: string;
}

interface Calculation { expression: string; value: number; candidates: number[]; explanation: string; lastOperation: MathOperation }
const signs: Record<MathOperation, string> = { add: '+', subtract: '−', multiply: '×', divide: '÷' };

function calculate(left: number, operation: MathOperation, right: number): number {
  switch (operation) {
    case 'add': return left + right;
    case 'subtract': return left - right;
    case 'multiply': return left * right;
    case 'divide': return left / right;
  }
}

function binary(operation: MathOperation, config: MathConfig, random: RandomSource): Calculation {
  let left: number, right: number;
  const minimum = config.minOperand;
  if (operation === 'divide') {
    const minFactor = config.minFactor;
    right = randomInt(minFactor, Math.min(config.maxDivisor, Math.floor(config.maxOperand / minFactor)), random);
    const quotient = randomInt(minFactor, Math.min(Math.floor(config.maxOperand / right), config.maxResult), random);
    left = right * quotient;
  } else if (operation === 'multiply') {
    const minFactor = config.minFactor;
    left = randomInt(minFactor, Math.min(config.maxFactor, config.maxOperand, Math.floor(config.maxResult / minFactor)), random);
    right = randomInt(minFactor, Math.min(config.maxFactor, config.maxOperand, Math.floor(config.maxResult / left)), random);
  } else if (operation === 'add') {
    left = randomInt(minimum, Math.min(config.maxOperand, config.maxResult - minimum), random);
    right = randomInt(minimum, Math.min(config.maxOperand, config.maxResult - left), random);
  } else {
    left = randomInt(minimum * 2, Math.min(config.maxOperand, config.maxResult), random);
    right = randomInt(minimum, Math.min(left - minimum, config.maxOperand), random);
  }
  const value = calculate(left, operation, right);
  const expression = `${left} ${signs[operation]} ${right}`;
  return { expression, value, lastOperation: operation, explanation: `${expression} = ${value}`, candidates: [left + right, left - right, value + 1, value - 1, value + right, value - right] };
}

function extend(first: Calculation, config: MathConfig, random: RandomSource): Calculation {
  const value = first.value;
  // Enumerate legal positive operands for a second, different operation.
  const legal: { operation: MathOperation; right: number }[] = [];
  for (const operation of config.operations) {
    const cap = operation === 'multiply' ? config.maxFactor : operation === 'divide' ? config.maxDivisor : config.maxOperand;
    const minimum = operation === 'multiply' || operation === 'divide' ? config.minFactor : config.minOperand;
    for (let right = minimum; right <= Math.min(cap, config.maxOperand); right++) {
      const candidate = calculate(value, operation, right);
      if (Number.isInteger(candidate) && candidate >= config.minFactor && candidate <= config.maxResult && candidate !== value) legal.push({ operation, right });
    }
  }
  const alternatives = legal.filter(item => item.operation !== first.lastOperation);
  const candidates = alternatives.length ? alternatives : legal;
  const availableOperations = [...new Set(candidates.map(item => item.operation))];
  const operation = randomSelection(availableOperations, random);
  const { right } = randomSelection(candidates.filter(item => item.operation === operation), random);
  const result = calculate(value, operation, right);
  return {
    expression: `(${first.expression}) ${signs[operation]} ${right}`,
    value: result,
    lastOperation: operation,
    explanation: `${first.explanation}; ${value} ${signs[operation]} ${right} = ${result}`,
    candidates: [value, value + right, value - right, result + 1, result - 1, result + right, result - right],
  };
}

export function generateMathQuestions(config: MathConfig, random: RandomSource): MathQuestion[] {
  const questions: MathQuestion[] = [];
  const seen = new Set<string>();
  while (questions.length < config.rounds) {
    for (const operation of shuffle<MathOperation>(config.operations, random)) {
      const calculation = generateDistinct(() => {
        let result = binary(operation, config, random);
        for (let step = 1; step < config.steps; step++) result = extend(result, config, random);
        return result;
      }, item => item.expression, seen);
      seen.add(calculation.expression);
      questions.push({
        expression: calculation.expression,
        explanation: calculation.explanation,
        ...numericChoices(calculation.value, calculation.candidates, 0, config.maxResult, random),
      });
      if (questions.length === config.rounds) break;
    }
  }
  return questions;
}
