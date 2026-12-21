import { Sprite } from './Sprite';

const commonIcons = {
  calendar: 'calendar', trophy: 'trophy', star: 'star', gamepad: 'gamepad',
  home: 'home', settings: 'settings', stopwatch: 'stopwatch', target: 'target',
  lightning: 'lightning', lightbulb: 'lightbulb',
} as const;

type CommonIcon = keyof typeof commonIcons;
type ControlIcon = 'play' | 'pause' | 'close' | 'check' | 'success' | 'error' | 'arrow-left' | 'arrow-right' | 'arrow-up' | 'arrow-down' | 'repeat' | 'shuffle' | 'lock' | 'grid' | 'speaker' | 'music' | 'type' | 'sparkles' | 'preview' | 'help' | 'info' | 'hash' | 'chart' | 'layers' | 'footprints' | 'hand' | 'hourglass' | 'dot' | 'flame' | 'palette';
export type ArtIconName = CommonIcon | ControlIcon;

export function ArtIcon({ name, size = 23, class: className = '' }: { name: ArtIconName; size?: number | string; class?: string }) {
  const common = Object.hasOwn(commonIcons, name);
  const color = common || ['success', 'error', 'flame', 'hand', 'dot', 'hourglass'].includes(name);
  return <Sprite spriteId={`${common ? 'common' : 'controls'}/${name}`} size={size} aspectRatio={1} class={`art-icon ${color ? '' : 'art-glyph'} ${className}`} />;
}
