import type { Category } from '../../types/game';
import { categoryLabels } from '../../i18n/vi';
import { CategoryIcon } from './CategoryIcon';

type Skill = { category: Category; previous: number; current: number };
const center = 100;
const radius = 78;
const labelPositions = [
  'left-1/2 top-0 -translate-x-1/2',
  'right-0 top-[24%]', 'right-0 top-[63%]',
  'left-1/2 bottom-0 -translate-x-1/2',
  'left-0 top-[63%]', 'left-0 top-[24%]',
];
function point(index: number, distance: number) {
  const angle = -Math.PI / 2 + index * Math.PI / 3;
  return [center + Math.cos(angle) * distance, center + Math.sin(angle) * distance];
}
function polygon(values: readonly number[], scale: number) {
  return values.map((value, index) => point(index, radius * value / scale).join(',')).join(' ');
}
export function SkillRadar({ skills }: { skills: readonly Skill[] }) {
  const scale = Math.max(1, ...skills.flatMap(skill => [skill.previous, skill.current]));
  return <div>
    <div class="relative mx-auto h-60 max-w-120 max-sm:grid max-sm:h-auto max-sm:grid-cols-3 max-sm:gap-x-2 max-sm:gap-y-3" role="img" aria-label={skills.map(skill => `${categoryLabels[skill.category]}: ${skill.previous} lượt trước, ${skill.current} lượt hiện tại`).join('; ')}>
      <svg viewBox="0 0 200 200" class="absolute bottom-[7%] left-[17.5%] h-[86%] w-[65%] max-sm:static max-sm:col-span-3 max-sm:size-44 max-sm:justify-self-center" aria-hidden="true">
        {[.25, .5, .75, 1].map(level => <polygon key={level} points={polygon(Array(6).fill(level * scale), scale)} fill="none" stroke="#ded2ef" stroke-width="1.4" />)}
        {skills.map((skill, i) => <line key={skill.category} x1={center} y1={center} x2={point(i,radius)[0]} y2={point(i,radius)[1]} stroke="#ded2ef" stroke-width="1.2" />)}
        <polygon points={polygon(skills.map(skill => skill.previous), scale)} fill="#b478e919" stroke="#bd86f0" stroke-width="2.3" stroke-dasharray="5 4" stroke-linejoin="round" />
        <polygon points={polygon(skills.map(skill => skill.current), scale)} fill="#a251e64a" stroke="#a04de3" stroke-width="3" stroke-linejoin="round" />
        {skills.map((skill, i) => <circle key={skill.category} cx={point(i,radius*skill.current/scale)[0]} cy={point(i,radius*skill.current/scale)[1]} r="4" fill="#a04de3" stroke="#fff" stroke-width="1" />)}
      </svg>
      {skills.map((skill, index) => <span key={skill.category} class={`absolute flex max-w-24 flex-wrap items-center justify-center gap-1 text-center text-sm font-extrabold leading-tight text-title sm:max-w-none sm:flex-nowrap max-sm:static max-sm:max-w-none max-sm:translate-x-0 ${labelPositions[index]}`} data-category={skill.category}><CategoryIcon category={skill.category} size={17} />{categoryLabels[skill.category]} · {skill.current}</span>)}
    </div>
    <div class="mt-2 flex flex-wrap justify-center gap-3 text-sm font-bold text-muted"><span class="flex items-center gap-1"><i class="w-6 border-t-2 border-dashed border-[#bd86f0]" />7 ngày trước đó</span><span class="flex items-center gap-1"><i class="w-6 border-t-3 border-[#a04de3]" />7 ngày gần nhất</span></div>
  </div>;
}
