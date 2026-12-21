import type { ComponentChildren, JSX } from 'preact';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon' | 'danger' | 'success' | 'accent';
type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; children?: ComponentChildren };

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-linear-to-b from-[#b96bf3] via-[#9b53e5] to-[#8040ca] px-5 py-2 text-white shadow-primary-button [&_.art-glyph]:brightness-0 [&_.art-glyph]:invert',
  secondary: 'bg-linear-to-b from-[#fffcff] to-[#f0e9fb] px-5 py-2 text-title shadow-button',
  ghost: 'bg-transparent px-5 py-2 text-title hover:bg-primary-soft',
  icon: 'size-11 shrink-0 bg-linear-to-b from-[#fffcff] to-[#f0e9fb] p-2 text-title shadow-button',
  danger: 'bg-linear-to-b from-[#fff8fa] to-[#fbdde3] px-5 py-2 text-[#c90a27] shadow-danger-button',
  success: 'bg-linear-to-b from-[#80e834] via-[#32bc12] to-[#219809] px-5 py-2 text-white shadow-success-button text-shadow-[0_1px_2px_#226800aa] [&_.art-glyph]:brightness-0 [&_.art-glyph]:invert',
  accent: 'bg-linear-to-b from-[#fff4a1] to-[#ffd65b] px-6 py-2 text-sunlit-ink shadow-gold-button',
};

export function Button({ variant = 'primary', class: className, children, ...props }: Props) {
  return <button type="button" {...props} data-variant={variant} class={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border-0 text-sm font-extrabold leading-tight transition-[transform,box-shadow,filter] duration-100 enabled:hover:brightness-105 enabled:active:translate-y-0.5 enabled:active:scale-[.98] enabled:active:shadow-none disabled:opacity-50 ${variants[variant]} ${className ?? ''}`}>{children}</button>;
}
export function IconButton({ label, children, ...props }: Omit<Props, 'variant'> & { label: string }) {
  return <Button {...props} variant="icon" aria-label={label} title={label}>{children}</Button>;
}
