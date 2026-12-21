import type { ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';
import { ArtIcon } from '../sprite/ArtIcon';
import { categoryLabels, difficultyLabels, vi } from '../../i18n/vi';
import type { Category, Difficulty } from '../../types/game';
import { Sprite } from '../sprite/Sprite';
import { CategoryIcon } from './CategoryIcon';

export const panelClass = 'rounded-panel bg-surface shadow-soft';
export const screenClass = 'grid gap-4 max-md:gap-3 effect-enter';

export function Badge({ children, category }: { children: ComponentChildren; category?: Category }) {
  return <span data-category={category} class="inline-flex w-fit max-w-full min-w-0 items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--category-color,var(--color-primary))_12%,white)] px-2 py-1 text-sm font-bold leading-tight text-[color:var(--category-color,var(--color-primary-strong))]">{children}</span>;
}

export function StatTile({ label, value, icon, compactLabel, class: className = '', iconClass = '', valueClass = '' }: { label: string; value: ComponentChildren; icon?: ComponentChildren; compactLabel?: string; class?: string; iconClass?: string; valueClass?: string }) {
  return <div class={`stat-tile ${panelClass} flex min-w-0 items-center gap-2 p-3 ${className}`}>{icon && <span class={`stat-icon grid size-9 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-strong ${iconClass}`} aria-hidden="true">{icon}</span>}<div class="min-w-0"><div class="min-w-0 text-sm font-semibold leading-tight text-muted" title={label}>{compactLabel ? <><span class="hidden md:inline short-landscape:hidden">{label}</span><span class="md:hidden short-landscape:inline">{compactLabel}</span></> : label}</div><div class={`stat-value mt-0.5 text-lg font-black leading-tight text-title tabular-nums ${valueClass}`}>{value}</div></div></div>;
}
export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const bounded = Math.min(Math.max(value, 0), Math.max(max, 0));
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={Math.max(max, 1)} aria-valuenow={bounded} class="h-3 w-full overflow-hidden rounded-full bg-primary-soft"><div class="h-full rounded-full bg-linear-to-b from-[#8bf23a] to-[#29bd35]" style={{ width: `${max > 0 ? 100 * bounded / max : 0}%` }} /></div>;
}
export function EmptyState({ title, children, action }: { title: string; children?: ComponentChildren; action?: ComponentChildren }) {
  return <section class={`${panelClass} grid min-h-64 place-content-center justify-items-center gap-3 p-6 text-center`}><Sprite spriteId="common/mascot" size={104} /><h2 class="text-xl">{title}</h2>{children && <p class="text-sm text-muted">{children}</p>}{action}</section>;
}
export function CategoryFilter({ value, onChange }: { value: Category | 'all'; onChange: (value: Category | 'all') => void }) {
  const options: readonly (Category | 'all')[] = ['all', 'memory', 'focus', 'logic', 'math', 'reaction', 'spatial'];
  return <div class="flex min-w-0 max-w-full flex-wrap items-center gap-2 max-md:w-full max-md:flex-nowrap max-md:gap-1.5 max-md:overflow-x-auto max-md:overscroll-x-contain max-md:px-1 max-md:py-1.5 short-landscape:w-full short-landscape:flex-nowrap short-landscape:overflow-x-auto short-landscape:overscroll-x-contain short-landscape:px-1 short-landscape:py-1.5" role="group" aria-label="Chọn theo kỹ năng">{options.map(option =>
    <button type="button" key={option} class="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-0 bg-linear-to-b from-white to-lavender px-2 py-1.5 text-sm font-bold text-[color:var(--category-color,var(--color-primary-strong))] shadow-button transition-transform active:scale-95 aria-pressed:from-[#b76cf0] aria-pressed:to-[#8840cf] aria-pressed:text-white aria-pressed:shadow-primary-button aria-pressed:[&_.art-glyph]:brightness-0 aria-pressed:[&_.art-glyph]:invert sm:px-3" data-category={option === 'all' ? undefined : option} aria-pressed={value === option} onClick={() => onChange(option)}><CategoryIcon category={option} />{option === 'all' ? vi.all : categoryLabels[option]}</button>)}</div>;
}

const defaultDescriptions = { easy: 'Làm quen', medium: 'Vừa sức', hard: 'Thử thách' };
export function DifficultySelector({ value, onChange, options = ['easy', 'medium', 'hard'], descriptions = defaultDescriptions }: { value: Difficulty; onChange: (value: Difficulty) => void; options?: readonly Difficulty[]; descriptions?: Record<Difficulty, string> }) {
  const name = useId();
  return <fieldset class="rounded-panel bg-surface p-2.5 shadow-soft"><legend class="flex items-center gap-1.5 px-1 text-base font-black text-title"><ArtIcon name="chart" size={25} />Chọn độ khó</legend><div class="grid grid-cols-3 gap-1.5 sm:gap-2.5">{options.map((option, index) =>
    <label key={option} class="relative grid min-h-20 cursor-pointer content-center justify-items-center gap-1 rounded-control bg-linear-to-b from-white to-lavender p-1 text-center text-sm font-extrabold text-title shadow-button has-checked:from-[#f9d6fd] has-checked:to-[#eee1fa] has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-3 has-focus-visible:outline-primary">
      <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} class="sr-only" />
      <span class="flex gap-0.5" aria-hidden="true">{Array.from({ length: index + 1 }, (_, i) => <Sprite key={i} spriteId="common/star" size={19} />)}</span>
      <span class="font-black">{difficultyLabels[option]}</span><small class="text-sm font-semibold leading-tight">{descriptions[option]}</small>
      {value === option && <span class="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full border-2 border-white bg-primary shadow-soft [&_.art-glyph]:brightness-0 [&_.art-glyph]:invert"><ArtIcon name="check" size={13} /></span>}
    </label>)}</div></fieldset>;
}
export function DailyBanner({ title, highlight, headingPrefix, children, actions, illustration = 'checklist', compact = false }: {
  title: string; highlight?: string; headingPrefix?: string; children?: ComponentChildren; actions?: ComponentChildren; illustration?: 'checklist' | 'trophy'; compact?: boolean;
}) {
  return <section class={`relative isolate grid grid-cols-[minmax(0,1.5fr)_minmax(0,.8fr)] items-center gap-2 overflow-hidden rounded-[25px] bg-[image:var(--hero-background)] px-3 py-4 text-white shadow-soft md:grid-cols-[minmax(0,.8fr)_minmax(0,2fr)_minmax(0,.8fr)] md:px-8 ${compact ? 'md:min-h-40 md:py-3' : 'md:min-h-54 md:py-5 short-desktop:min-h-40 short-desktop:py-2'}`}>
    <div class="banner-landscape absolute inset-0 -z-10 bg-[image:var(--garden-image)] bg-cover bg-bottom bg-no-repeat" aria-hidden="true" />
    <div class={`relative z-1 w-full -rotate-6 justify-self-center drop-shadow-md ${compact ? 'max-w-36' : 'max-w-36 md:max-w-52 short-desktop:max-w-36'}`}><Sprite spriteId="common/mascot" size="100%" /></div>
    <div class="relative z-2 order-first min-w-0 text-left md:order-0 md:text-center">
      <h1 class={`text-white font-black leading-tight tracking-tight text-balance ${compact ? 'text-2xl md:text-4xl' : 'text-2xl md:text-4xl lg:text-5xl short-desktop:text-4xl'}`}>{headingPrefix && <span class="sr-only">{headingPrefix}</span>}{title}{highlight && <> <span class="text-sunlit">{highlight}</span></>}</h1>
      {children && <div class="mx-auto mt-2 max-w-xl text-sm font-semibold leading-snug text-white text-shadow-sm md:text-base">{children}</div>}
      {actions && <div class="mt-3 flex flex-wrap justify-start gap-2 md:justify-center md:gap-3 md:mt-4 short-desktop:mt-2">{actions}</div>}
    </div>
    <div class={`relative z-1 hidden w-full rotate-6 justify-self-center drop-shadow-md md:block ${compact ? 'max-w-30' : 'max-w-38 short-desktop:max-w-30'}`}><Sprite spriteId={`common/${illustration}`} size="90%" /></div>
  </section>;
}
