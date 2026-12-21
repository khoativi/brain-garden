import { randomInt, type RandomSource } from '../../core/game-engine/random';

export interface ReactionTrial { waitMs: number; x: number; y: number }

export function generateReactionTrial(minWaitMs: number, maxWaitMs: number, random: RandomSource): ReactionTrial {
  return { waitMs: randomInt(minWaitMs, maxWaitMs, random), x: random(), y: random() };
}

export function generateReactionRounds(rounds: number, minWaitMs: number, maxWaitMs: number, random: RandomSource): ReactionTrial[] {
  const trials: ReactionTrial[] = [];
  for (let index = 0; index < rounds; index++) {
    trials.push(generateSeparatedTrial(minWaitMs, maxWaitMs, random, trials[index - 1]));
  }
  return trials;
}

export function generateSeparatedTrial(minWaitMs: number, maxWaitMs: number, random: RandomSource, previous?: ReactionTrial, following?: ReactionTrial): ReactionTrial {
  const neighbors = [previous, following].filter((trial): trial is ReactionTrial => trial !== undefined);
  const separated = (trial: ReactionTrial) => neighbors.every(other =>
    Math.hypot(trial.x - other.x, trial.y - other.y) >= .25 && Math.abs(trial.waitMs - other.waitMs) >= 120);
  let trial = generateReactionTrial(minWaitMs, maxWaitMs, random);
  for (let attempt = 1; attempt < 24 && !separated(trial); attempt++) trial = generateReactionTrial(minWaitMs, maxWaitMs, random);
  if (separated(trial)) return trial;

  // A deterministic bounded fallback preserves separation even for unlucky seed sequences.
  const distance = (point: { x: number; y: number }) =>
    Math.min(...neighbors.map(other => Math.hypot(point.x - other.x, point.y - other.y)));
  const points = [{ x: .02, y: .02 }, { x: .02, y: .98 }, { x: .98, y: .02 }, { x: .98, y: .98 }];
  points.sort((a, b) => distance(b) - distance(a));
  const gaps = [minWaitMs, maxWaitMs, Math.floor((minWaitMs + maxWaitMs) / 2)];
  const waitDistance = (waitMs: number) => Math.min(...neighbors.map(other => Math.abs(waitMs - other.waitMs)));
  gaps.sort((a, b) => waitDistance(b) - waitDistance(a));
  return { ...points[0], waitMs: gaps[0] };
}
