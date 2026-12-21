import { useEffect, useState } from 'preact/hooks';
import { ArtIcon } from '../components/sprite/ArtIcon';
import { Dialog } from '../components/ui/Dialog';
import { Button, IconButton } from '../components/ui/Button';
import { Sprite } from '../components/sprite/Sprite';
import { settings, updateSettings, settingsStatus, flushSettings, type Settings as SettingsState } from '../core/settings/settings';
import { audioService } from '../core/audio/AudioService';
import { assetUrl } from '../core/site';
import { vi } from '../i18n/vi';

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (checked: boolean) => void }) {
  return <label class="relative grid h-11 w-13 shrink-0 cursor-pointer items-center">
    <input type="checkbox" role="switch" aria-label={label} checked={value} class="peer absolute inset-0 size-full cursor-pointer opacity-0" onChange={event => onChange(event.currentTarget.checked)} />
    <span aria-hidden="true" class="h-7 w-12.5 rounded-full bg-[#aca5c8] p-0.75 shadow-inner transition-colors peer-checked:bg-primary peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-primary-strong peer-checked:[&>span]:translate-x-5.5"><span class="block size-5.5 rounded-full bg-white shadow-sm transition-transform" /></span>
  </label>;
}
const themes: readonly { id: SettingsState['theme']; label: string; image: string }[] = [
  { id: 'garden', label: 'Khu vườn', image: assetUrl('assets/backgrounds/garden.webp') }, { id: 'night', label: 'Đêm sao', image: assetUrl('assets/backgrounds/night.webp') }, { id: 'sunset', label: 'Hoàng hôn', image: assetUrl('assets/backgrounds/sunset.webp') },
];

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const value = settings.value;
  const status = settingsStatus.value;
  const [saving, setSaving] = useState(false);
  useEffect(() => () => { audioService.previewMusic(false); }, []);
  function close() { audioService.previewMusic(false); onClose(); }
  async function save() {
    if (saving) return;
    setSaving(true);
    try { if (await flushSettings()) close(); }
    finally { setSaving(false); }
  }
  return <Dialog kind="settings" open={open} title={vi.settings} icon={<Sprite spriteId="common/settings" size={42} />} onClose={close}
    footer={<Button class="min-h-12 min-w-[min(245px,100%)] text-lg! font-black! short-landscape:min-h-11" disabled={status === 'loading' || saving} onClick={save}><ArtIcon name="check" size={25} />{saving ? 'Đang lưu…' : 'Lưu cài đặt'}</Button>}>
    {status === 'error' && <p role="alert" class="rounded-control bg-[#fff0ef] p-2 text-sm font-bold text-danger">Không thể lưu cài đặt trên thiết bị. Các thay đổi vẫn có hiệu lực trong phiên hiện tại.</p>}
    <div class="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,115px)_minmax(0,1fr)] short-landscape:grid-cols-[minmax(0,96px)_minmax(0,1fr)]">
      <div class="relative hidden place-items-center sm:grid short-landscape:grid"><Sprite spriteId="common/mascot" size="100%" /><div class="absolute right-0 bottom-[5%] w-[39%]"><Sprite spriteId="common/settings" size="100%" /></div></div>
      <div class="grid min-w-0 gap-2.5">
        <div class="rounded-panel bg-linear-to-b from-white to-[#f6f0fc] p-3 shadow-soft grid min-w-0 grid-cols-[30px_minmax(0,1fr)_52px] items-center gap-2 md:grid-cols-[30px_minmax(0,.9fr)_52px_minmax(0,1.3fr)]">
          <ArtIcon name="speaker" size={31} /><div class="min-w-0 [&>h3]:text-base [&>small]:block [&>small]:text-sm [&>small]:leading-tight"><h3>Âm thanh</h3><small>Hiệu ứng trong trò chơi</small></div>
          <Toggle label="Âm thanh" value={value.soundEnabled} onChange={enabled => { audioService.activate(); updateSettings({ soundEnabled: enabled }); }} />
          <div class="col-start-2 col-span-2 grid min-w-0 grid-cols-[44px_minmax(30px,1fr)_auto] items-center gap-1.5 text-sm font-black text-title md:col-start-auto md:col-span-1"><IconButton class="border-transparent! bg-none! shadow-none!" label="Nghe thử hiệu ứng" disabled={!value.soundEnabled} onClick={() => { audioService.activate(); audioService.play('game.correct', true); }}><ArtIcon name="speaker" size={18} /></IconButton><input aria-label="Âm lượng hiệu ứng" type="range" class="volume-range h-11 w-full appearance-none accent-primary disabled:opacity-50" min="0" max="1" step=".05" value={value.soundVolume} style={{ '--volume': `${value.soundVolume * 100}%` }} onInput={e => updateSettings({ soundVolume: Number(e.currentTarget.value) })} disabled={!value.soundEnabled} /><output>{Math.round(value.soundVolume * 100)}%</output></div>
        </div>
        <div class="rounded-panel bg-linear-to-b from-white to-[#f6f0fc] p-3 shadow-soft grid min-w-0 grid-cols-[30px_minmax(0,1fr)_52px] items-center gap-2 md:grid-cols-[30px_minmax(0,.9fr)_52px_minmax(0,1.3fr)]">
          <ArtIcon name="music" size={31} /><div class="min-w-0 [&>h3]:text-base [&>small]:block [&>small]:text-sm [&>small]:leading-tight"><h3>Nhạc nền</h3><small>Nhạc nhẹ khi luyện tập</small></div>
          <Toggle label="Nhạc nền" value={value.musicEnabled} onChange={enabled => { updateSettings({ musicEnabled: enabled }); audioService.previewMusic(enabled); }} />
          <div class="col-start-2 col-span-2 grid min-w-0 grid-cols-[44px_minmax(30px,1fr)_auto] items-center gap-1.5 text-sm font-black text-title md:col-start-auto md:col-span-1"><IconButton class="border-transparent! bg-none! shadow-none!" label="Nghe thử nhạc nền" onClick={() => { updateSettings({ musicEnabled: true }); audioService.previewMusic(true); }}><ArtIcon name="speaker" size={18} /></IconButton><input aria-label="Âm lượng nhạc" type="range" class="volume-range h-11 w-full appearance-none accent-primary disabled:opacity-50" min="0" max="1" step=".05" value={value.musicVolume} style={{ '--volume': `${value.musicVolume * 100}%` }} onInput={e => updateSettings({ musicVolume: Number(e.currentTarget.value) })} disabled={!value.musicEnabled} /><output>{Math.round(value.musicVolume * 100)}%</output></div>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 short-landscape:grid-cols-2">
      <section class="rounded-panel bg-linear-to-b from-white to-[#f6f0fc] p-3 shadow-soft min-w-0 [&>h3]:mb-2 [&>h3]:flex [&>h3]:items-center [&>h3]:gap-1.5 [&>h3]:text-base"><h3><ArtIcon name="palette" size={24} />Giao diện</h3><div class="grid grid-cols-3 gap-2" role="group" aria-label="Giao diện">{themes.map(theme => <button type="button" key={theme.id} aria-label={theme.label} aria-pressed={value.theme === theme.id} onClick={() => updateSettings({ theme: theme.id })} class="group relative grid min-w-0 justify-items-center gap-1 text-center text-sm"><span style={{ backgroundImage: `url(${theme.image})` }} class="block aspect-[1.45] min-h-11 w-full rounded-xl border-2 border-white bg-cover bg-center shadow-soft group-aria-pressed:outline-2 group-aria-pressed:outline-primary" />{value.theme === theme.id && <span class="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full border-2 border-white bg-primary shadow-soft [&_.art-glyph]:brightness-0 [&_.art-glyph]:invert"><ArtIcon name="check" size={14} /></span>}<small>{theme.label}</small></button>)}</div></section>
      <section class="rounded-panel bg-linear-to-b from-white to-[#f6f0fc] p-3 shadow-soft min-w-0 [&>h3]:mb-2 [&>h3]:flex [&>h3]:items-center [&>h3]:gap-1.5 [&>h3]:text-base"><h3><ArtIcon name="type" size={23} />Kích thước chữ</h3><div class="grid grid-cols-3 gap-2" role="group" aria-label="Kích thước chữ">{(['small', 'normal', 'large'] as const).map((scale, index) => <button key={scale} type="button" class="group relative grid min-w-0 justify-items-center gap-1 text-sm" aria-pressed={value.textScale === scale} onClick={() => updateSettings({ textScale: scale })}><span class={`grid min-h-11 w-full place-items-center rounded-control bg-linear-to-b from-white to-lavender font-black text-title shadow-button group-aria-pressed:ring-2 group-aria-pressed:ring-primary group-aria-pressed:bg-none group-aria-pressed:bg-primary-soft ${['text-base','text-xl','text-2xl'][index]}`}>A</span><small>{['Nhỏ', 'Vừa', 'Lớn'][index]}</small>{value.textScale === scale && <span class="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full border-2 border-white bg-primary shadow-soft [&_.art-glyph]:brightness-0 [&_.art-glyph]:invert"><ArtIcon name="check" size={14} /></span>}</button>)}</div></section>
    </div>
    <div class="rounded-panel bg-linear-to-b from-white to-[#f6f0fc] p-3 shadow-soft grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 [&>div>h3]:text-base [&>div>small]:text-sm"><ArtIcon name="sparkles" size={30} /><div><h3>Giảm hiệu ứng chuyển động</h3><small>Hạn chế chuyển động và hiệu ứng trang trí</small></div><Toggle label="Giảm hiệu ứng chuyển động" value={value.reducedMotion} onChange={reducedMotion => updateSettings({ reducedMotion })} /></div>
  </Dialog>;
}
