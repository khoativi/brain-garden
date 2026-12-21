export type ReactionOutcome = 'hit' | 'early' | 'miss' | 'timeout';

export function measureResponse(shownAt: number | null, inputAt: number, windowMs: number, hitTarget: boolean):
  { outcome: ReactionOutcome; reactionMs: number | null } {
  if (shownAt === null || inputAt < shownAt) return { outcome: 'early', reactionMs: null };
  const elapsed = inputAt - shownAt;
  if (elapsed >= windowMs) return { outcome: 'timeout', reactionMs: null };
  return hitTarget ? { outcome: 'hit', reactionMs: elapsed } : { outcome: 'miss', reactionMs: null };
}
