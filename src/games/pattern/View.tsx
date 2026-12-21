import { Sprite } from '../../components/sprite/Sprite';
import { QuestionLayout } from '../../core/layouts/QuestionLayout';
import type { GameViewProps } from '../../types/game';
import { QuestionChoices, StagePrompt, questionCardClass } from '../GamePresentation';
import type { PatternTerm } from './generator';

const shapeLabels = { triangle: 'Tam giác', square: 'Hình vuông', circle: 'Hình tròn', diamond: 'Hình thoi' };
const symbolLabels = { star: 'Ngôi sao', lightning: 'Tia sét', puzzle: 'Mảnh ghép', target: 'Mục tiêu' };
const nativeHue = { circle: 44, square: 211, triangle: 349, diamond: 114 };
const colorHue = { 'đỏ': 350, 'vàng': 44, 'xanh dương': 211, 'xanh lá': 114 };

function Term({ term, sequence = false }: { term: PatternTerm; sequence?: boolean }) {
  if (term.kind === 'number') return <strong class={sequence ? 'text-sm font-black tabular-nums sm:text-xl lg:text-2xl' : 'tabular-nums'}>{term.value}</strong>;
  if (term.kind === 'symbol') return <Sprite spriteId={`common/${term.symbol}`} size="74%" aspectRatio={1} label={symbolLabels[term.symbol]} class="pattern-shape max-w-18 shrink-0 drop-shadow-sm" />;
  const rotation = term.color ? colorHue[term.color] - nativeHue[term.shape] : 0;
  const label = `${shapeLabels[term.shape]}${term.color ? ' ' + term.color : ''}`;
  return <span class="pattern-shape grid w-[74%] max-w-18 place-items-center" style={{ filter: rotation ? `hue-rotate(${rotation}deg)` : undefined }}>
    <Sprite spriteId={`controls/shape-${term.shape}`} size="100%" aspectRatio={1} label={label} class="drop-shadow-sm" />
  </span>;
}

export default function View({ controller, paused }: GameViewProps) {
  if (controller?.gameId !== 'pattern') return null;
  const { questionIndex, selectedIndex } = controller.state;
  const { sequence, options, correctIndex, explanation } = controller.question;
  return <QuestionLayout question={<div class={questionCardClass}>
    <StagePrompt>{sequence[0].kind === 'number' ? 'Số nào tiếp theo trong dãy?' : 'Hình nào tiếp theo trong dãy?'}</StagePrompt>
    <div class="pattern-sequence grid w-full max-w-[570px] grid-cols-[repeat(var(--terms),minmax(0,1fr))] gap-1.5 max-sm:grid-cols-4 short-landscape:grid-cols-4" style={{ "--terms": sequence.length + 1 }}>
      {sequence.map((term, index) => <span class="pattern-slot grid aspect-square min-w-0 place-items-center rounded-xl bg-lavender shadow-button p-0.5 md:p-1" key={index}><Term term={term} sequence /></span>)}
      <span class="pattern-slot grid aspect-square min-w-0 place-items-center rounded-xl border-2 border-dashed border-[#b19acc] bg-lavender text-[length:clamp(1.5rem,4.2vmin,3rem)] font-black text-primary-strong">?</span>
    </div>
    {selectedIndex !== null && <p role="status" class="text-center text-sm font-semibold leading-snug text-muted">{explanation}</p>}
  </div>} answers={<QuestionChoices answers={options.map(term => <Term term={term} />)} correctIndex={correctIndex} selectedIndex={selectedIndex}
    questionIndex={questionIndex} paused={paused} onSelect={(index, question) => controller.select(index, question)} />} />;
}
