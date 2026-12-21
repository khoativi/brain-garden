import type { ComponentChildren } from 'preact';
import { useEffect, useId, useRef } from 'preact/hooks';
import { ArtIcon } from '../sprite/ArtIcon';
import { IconButton } from './Button';
import { vi } from '../../i18n/vi';

export function Dialog({ open, title, icon, children, onClose, footer, kind, headerAction }: {
  open: boolean; title: string; icon?: ComponentChildren; kind?: string; headerAction?: ComponentChildren; children: ComponentChildren; onClose: () => void; footer?: ComponentChildren;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const width = kind === 'guide' ? 'max-w-[780px]' : kind === 'settings' || kind === 'result' ? 'max-w-[810px]' : kind === 'pause' ? 'max-w-[720px]' : 'max-w-[680px]';
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const previous = document.activeElement;
    dialog.showModal();
    headingRef.current?.focus({ preventScroll: true });
    return () => {
      if (dialog.open) dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);
  return <dialog ref={ref} class={`m-auto max-h-[calc(100dvh_-_24px)] w-[calc(100%_-_18px)] overflow-hidden rounded-3xl border-0 bg-linear-to-br from-white via-[#f5edff] to-[#fdf9ff] p-0 text-ink shadow-[0_12px_34px_#26113e66,inset_0_0_18px_#d8c6f444] open:flex open:flex-col backdrop:bg-[#21182caa] sm:w-[calc(100%_-_24px)] ${width} effect-enter`} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => {
      const dialog = ref.current;
      if (!dialog || event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}>
    <header class="grid shrink-0 grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-1.5 px-2.5 pt-2.5 pb-1.5 sm:px-4 sm:pt-3 short-landscape:py-1">
      <div class="min-w-0">{headerAction}</div>
      <h2 ref={headingRef} id={titleId} tabIndex={-1} class="flex min-w-0 items-center justify-center gap-2 text-center text-xl font-black leading-tight text-[#32108e] focus:outline-none sm:text-3xl short-landscape:text-xl">{icon && <span aria-hidden="true" class="grid shrink-0 place-items-center max-sm:[&>.relative]:max-w-8">{icon}</span>}{title}</h2>
      <IconButton label={vi.close} onClick={onClose}><ArtIcon name="close" size={20} /></IconButton>
    </header>
    <div class={`grid min-h-0 gap-3 overflow-auto px-3 pt-2 pb-3 md:px-4 short-landscape:py-1.5 ${kind === 'pause' ? 'rounded-b-3xl bg-[image:var(--garden-image)] bg-cover bg-bottom pb-5' : ''}`}>{children}</div>
    {footer && <footer class={`grid shrink-0 gap-2 px-3 pt-2 pb-4 md:px-4 short-landscape:py-1.5 ${kind === 'result' ? '' : 'justify-center'}`}>{footer}</footer>}
  </dialog>;
}
