import type { ComponentChildren } from 'preact';
export function QuestionLayout({ question, answers }: { question: ComponentChildren; answers: ComponentChildren }) {
  return <div class="grid size-full min-h-0 min-w-0 overflow-auto overscroll-contain"><div class="question-layout m-auto grid min-h-full w-full max-w-[800px] grid-cols-1 grid-rows-[minmax(0,1fr)_auto] items-stretch gap-3 p-2 md:p-3"><div class="grid min-h-0 min-w-0 place-items-center">{question}</div><div class="question-answers grid min-w-0 grid-cols-2 gap-2 md:gap-3">{answers}</div></div></div>;
}
