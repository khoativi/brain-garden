import { useEffect, useState } from 'preact/hooks';
import { atlasImageUrl, getLoadedAtlas, loadAtlas, type AtlasManifest } from './atlas';

interface Props { spriteId: string; size?: number | string; aspectRatio?: number; label?: string; class?: string }
export function Sprite({ spriteId, size = 64, aspectRatio, label, class: className }: Props) {
  const [atlasId, frameId] = spriteId.split('/');
  const [manifest, setManifest] = useState<AtlasManifest | undefined>(() => getLoadedAtlas(atlasId));
  useEffect(() => {
    let active = true;
    loadAtlas(atlasId).then(value => { if (active) setManifest(value); }, () => { if (active) setManifest(undefined); });
    return () => { active = false; };
  }, [atlasId]);
  const current = manifest?.id === atlasId ? manifest : getLoadedAtlas(atlasId);
  const frame = current?.frames[frameId];
  const realRatio = frame ? frame.w / frame.h : 1;
  const ratio = aspectRatio && aspectRatio > 0 ? aspectRatio : realRatio;
  // Preact 10 adds px to numeric aspectRatio values, which CSS then ignores.
  return <span class={`relative inline-grid max-w-full shrink-0 place-items-center overflow-hidden ${className ?? ''}`} style={{ width: size, aspectRatio: String(ratio) }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label || undefined}>
    {current && frame ? <span style={{
      display: 'block', width: `${Math.min(1, realRatio / ratio) * 100}%`, aspectRatio: `${frame.w} / ${frame.h}`,
      backgroundImage: `url("${atlasImageUrl(current)}")`, backgroundRepeat: 'no-repeat',
      backgroundSize: `${current.width / frame.w * 100}% ${current.height / frame.h * 100}%`,
      backgroundPosition: `${current.width === frame.w ? 0 : frame.x / (current.width - frame.w) * 100}% ${current.height === frame.h ? 0 : frame.y / (current.height - frame.h) * 100}%`,
    }} /> : <span class="h-3/4 w-3/4 rounded-control border-2 border-dashed border-primary/30 bg-primary-soft" />}
  </span>;
}
