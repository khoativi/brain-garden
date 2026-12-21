import { QuestionLayout } from '../../core/layouts/QuestionLayout';
import type { GameViewProps } from '../../types/game';
import { QuestionChoices, StagePrompt, questionCardClass } from '../GamePresentation';

export default function View({ controller, paused }: GameViewProps) {
  if (controller?.gameId !== 'quick-math') return null;
  const { questionIndex, selectedIndex } = controller.state;
  const { expression, options, correctIndex, explanation } = controller.question;
  return <QuestionLayout question={<div class={questionCardClass}>
    <StagePrompt>Tính nhanh kết quả!</StagePrompt>
    <div class={`math-expression flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center font-black leading-tight tracking-tight text-title tabular-nums ${expression.length > 12 ? 'text-[length:clamp(1.3rem,5.5vmin,3rem)]' : 'text-[length:clamp(2rem,7vmin,4.3rem)]'}`}>
      <span class="min-w-0">{expression}</span><span class="inline-flex items-center gap-1">= <span class="inline-grid h-[1.2em] min-w-[1.15em] place-items-center rounded-xl bg-primary-soft text-primary">?</span></span>
    </div>
    {selectedIndex !== null && <p role="status" class="text-center text-sm font-semibold leading-snug text-muted">{explanation}</p>}
  </div>} answers={<QuestionChoices answers={options} correctIndex={correctIndex} selectedIndex={selectedIndex}
    questionIndex={questionIndex} paused={paused} onSelect={(index, question) => controller.select(index, question)} />} />;
}
