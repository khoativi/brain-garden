import type { ComponentChildren } from 'preact';
import { useLocation, Link } from 'wouter-preact';
import { vi } from '../i18n/vi';
import { IconButton } from '../components/ui/Button';
import { Sprite } from '../components/sprite/Sprite';
import { assetUrl, siteConfig } from '../core/site';

const navigation = [
  { href: '/', label: vi.home, short: vi.home, sprite: 'common/home' },
  { href: '/progress', label: vi.progress, short: vi.progress, sprite: 'common/trophy' },
];
function Navigation({ mobile = false }: { mobile?: boolean }) {
  const [location] = useLocation();
  return <nav aria-label="Điều hướng chính" class={mobile ? 'grid grid-cols-2 gap-1 px-2 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))]' : 'hidden items-center gap-2 md:flex'}>
    {navigation.map(({ href, label, short, sprite }) => <Link key={href} href={href} aria-current={location === href ? 'page' : undefined} class={`flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-center text-sm font-extrabold text-primary-strong transition-colors hover:bg-primary-soft aria-[current=page]:bg-linear-to-b aria-[current=page]:from-[#af63ef] aria-[current=page]:to-[#8339cb] aria-[current=page]:text-white aria-[current=page]:shadow-primary-button ${mobile ? 'min-h-12 flex-col rounded-control px-1 leading-tight' : 'lg:px-4 lg:text-base'}`}><Sprite spriteId={sprite} size={25} />{mobile ? short : label}</Link>)}
  </nav>;
}
export function Brand({ compact = false }: { compact?: boolean }) {
  return <img src={assetUrl('brand/logo.svg')} alt={siteConfig.name} width={466} height={112}
    class={`block w-auto max-w-full shrink-0 object-contain ${compact ? 'h-9' : 'h-10 lg:h-11'}`} />;
}
export function MobileNav() { return <div class="sticky bottom-0 z-20 border-t border-line bg-surface md:hidden short-landscape:static"><Navigation mobile /></div>; }
export function AppHeader({ onSettings }: { onSettings: () => void }) {
  return <header class="bg-surface pt-[max(.75rem,env(safe-area-inset-top))]"><div class="mx-auto flex max-w-[1344px] items-center justify-between gap-2 px-3 pb-3 lg:gap-4 lg:px-6"><Link href="/" aria-label="BrainGarden – Trang chủ"><Brand /></Link><Navigation /><IconButton label={vi.settings} onClick={onSettings}><Sprite spriteId="common/settings" size={27} /></IconButton></div></header>;
}
export function AppShell({ children, onSettings }: { children: ComponentChildren; onSettings: () => void }) {
  return <div class="flex min-h-dvh flex-col"><AppHeader onSettings={onSettings} /><main class="mx-auto w-full min-w-0 max-w-[1344px] flex-1 px-3 py-3 md:px-5 md:py-5 lg:px-6 short-desktop:py-3">{children}</main><MobileNav /></div>;
}
