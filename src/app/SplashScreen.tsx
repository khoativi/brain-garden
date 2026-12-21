import { useEffect, useState } from 'preact/hooks';
import { createStartupTasks, runStartupTask, type StartupTask } from '../core/startup';
import { assetUrl, siteConfig } from '../core/site';
import { Button } from '../components/ui/Button';

export function useStartup() {
  const [tasks] = useState(createStartupTasks);
  const [queue, setQueue] = useState(tasks);
  const [progress, setProgress] = useState<{ loaded: number; running: boolean; failed: StartupTask[] }>({ loaded: 0, running: true, failed: [] });
  const [bypassed, setBypassed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let loaded = tasks.length - queue.length;
    const failed: StartupTask[] = [];
    setProgress({ loaded, running: true, failed: [] });
    void Promise.all(queue.map(async task => {
      try {
        await runStartupTask(task, controller.signal);
        loaded++;
      } catch {
        failed.push(task);
      }
      if (!controller.signal.aborted) setProgress({ loaded, running: true, failed: [...failed] });
    })).then(() => {
      if (!controller.signal.aborted) setProgress({ loaded, running: false, failed });
    });
    return () => controller.abort();
  }, [queue, tasks]);

  return {
    ready: bypassed || (!progress.running && progress.failed.length === 0),
    percent: Math.floor(progress.loaded / tasks.length * 100),
    failed: progress.running ? 0 : progress.failed.length,
    retry: () => setQueue(progress.failed),
    proceed: () => setBypassed(true),
  };
}

interface Props { percent: number; failed: number; retry: () => void; proceed: () => void }

export function SplashScreen({ percent, failed, retry, proceed }: Props) {
  return <main class="startup-screen" aria-label="BrainGarden đang khởi động">
    <div class="startup-content">
      <img class="startup-logo" src={assetUrl('brand/logo.svg')} width={466} height={112} alt="BrainGarden" />
      <p class="startup-tagline">{siteConfig.tagline}</p>
      <div class="startup-progress" role="progressbar" aria-label="Tiến độ tải tài nguyên" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div class="startup-progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <div class="startup-status"><span>{failed ? 'Một số tài nguyên chưa tải được' : 'Đang chuẩn bị khu vườn...'}</span><strong>{percent}%</strong></div>
      {failed > 0 && <div class="mt-5 space-y-3" role="status">
        <p class="text-sm text-muted">Không tải được {failed} tài nguyên. Bạn có thể thử lại hoặc tiếp tục với những tài nguyên đã có.</p>
        <div class="flex flex-wrap justify-center gap-3">
          <Button onClick={retry}>Thử lại</Button>
          <Button variant="secondary" onClick={proceed}>Tiếp tục</Button>
        </div>
      </div>}
    </div>
  </main>;
}
