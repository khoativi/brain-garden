import { ArtIcon } from '../../components/sprite/ArtIcon';
export type FeedbackKind = 'correct' | 'wrong' | 'info';
export function FeedbackLayer({ kind, message }: { kind: FeedbackKind; message: string }) {
  const icon = kind === 'correct' ? 'success' : kind === 'wrong' ? 'error' : 'info';
  const style = kind === 'correct' ? 'text-success effect-correct' : kind === 'wrong' ? 'text-danger effect-wrong' : 'text-primary';
  return <div role="status" class="feedback-layer pointer-events-none absolute inset-x-2 bottom-2.5 z-5 grid justify-items-center"><div class={`flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-sm font-bold shadow-soft ${style}`}><ArtIcon name={icon} size={23} />{message}</div></div>;
}
