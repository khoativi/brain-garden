import { useState } from 'preact/hooks';
import { ArtIcon } from '../sprite/ArtIcon';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Sprite } from '../sprite/Sprite';

export function GamePause({ open, onClose, onRestart, onExit }: {
  open: boolean; onClose: () => void; onRestart: () => void; onExit: () => void;
}) {
  const [confirm, setConfirm] = useState<'restart' | 'exit' | null>(null);
  function dismiss() { setConfirm(null); onClose(); }
  return <Dialog kind="pause" open={open} title={confirm ? (confirm === 'restart' ? 'Chơi lại trò chơi?' : 'Thoát trò chơi?') : 'Tạm dừng trò chơi'}
    icon={<span class="grid size-9 shrink-0 place-items-center rounded-full bg-linear-to-b from-[#ce83ff] to-[#8a2dde] shadow-raised [&_.art-glyph]:brightness-0 [&_.art-glyph]:invert sm:size-11"><ArtIcon name="pause" size={25} /></span>} onClose={dismiss}>
    <div class="grid grid-cols-1 items-end gap-3 min-[400px]:grid-cols-[minmax(0,.79fr)_minmax(0,1.21fr)] short-landscape:grid-cols-[minmax(0,.79fr)_minmax(0,1.21fr)]">
      <div class="relative isolate mx-auto grid w-full max-w-44 min-w-0 place-items-center sm:max-w-none">
        <div class="absolute -bottom-1 left-0 -z-10 w-1/2"><Sprite spriteId="common/garden" size="100%" /></div><Sprite spriteId="common/mascot" size="94%" />
        <span class="absolute bottom-[15%] left-[53%] grid size-12 -rotate-12 place-items-center rounded-2xl bg-linear-to-b from-[#b970f5] to-[#7229d1] shadow-raised [&_.art-glyph]:brightness-0 [&_.art-glyph]:invert sm:size-17"><ArtIcon name="pause" size="65%" /></span>
      </div>
      {confirm ? <div class="grid min-w-0 self-center gap-3 rounded-panel bg-[#fffcffe8] p-2 shadow-soft sm:p-3 [&>button]:min-h-12 [&>button]:gap-2 [&>button]:text-base sm:[&>button]:min-h-14 sm:[&>button]:text-xl short-landscape:[&>button]:min-h-11">
        <p class="text-center text-sm text-muted">Bạn sẽ rời khỏi lượt chơi hiện tại.</p>
        <Button variant={confirm === 'exit' ? 'danger' : 'success'} onClick={() => { const action = confirm; setConfirm(null); if (action === 'restart') onRestart(); else onExit(); }}>
          {confirm === 'restart' ? 'Chơi lại' : 'Thoát trò chơi'}
        </Button>
        <Button variant="secondary" onClick={() => setConfirm(null)}>Quay lại</Button>
      </div> : <div class="grid min-w-0 self-center gap-3 rounded-panel bg-[#fffcffe8] p-2 shadow-soft sm:p-3 [&>button]:min-h-12 [&>button]:gap-2 [&>button]:text-base sm:[&>button]:min-h-14 sm:[&>button]:text-xl short-landscape:[&>button]:min-h-11">
        <Button variant="success" onClick={dismiss}><ArtIcon name="play" size={34} />Tiếp tục</Button>
        <Button variant="secondary" onClick={() => setConfirm('restart')}><ArtIcon name="repeat" size={32} />Chơi lại</Button>
        <Button variant="danger" onClick={() => setConfirm('exit')}><ArtIcon name="home" size={36} />Thoát trò chơi</Button>
      </div>}
    </div>
  </Dialog>;
}
