import { useEffect, useState } from 'preact/hooks';
import { Route, Switch, Redirect, useSearch } from 'wouter-preact';
import { effect } from '@preact/signals';
import { AppShell } from './AppShell';
import { SettingsDialog } from './SettingsDialog';
import { Home } from '../pages/Home';
import { Progress } from '../pages/Progress';
import { Play } from '../pages/Play';
import { initializeSettings, settings } from '../core/settings/settings';
import { audioSources } from '../core/audio/sources';
import { audioService } from '../core/audio/AudioService';
import { preloadAtlas } from '../components/sprite/atlas';
import { connectStorage } from '../core/storage/repository';

function FormerDailyRoute() {
  const search = new URLSearchParams(useSearch());
  const date = search.get('date');
  return <Redirect to={date ? `/progress?date=${encodeURIComponent(date)}` : '/progress'} replace />;
}

export function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  useEffect(() => {
    const disconnectStorage = connectStorage();
    void initializeSettings();
    audioService.configure(audioSources);
    audioService.connect();
    void preloadAtlas('common');
    void preloadAtlas('controls');
    const dispose = effect(() => {
      document.documentElement.dataset.theme = settings.value.theme;
      document.documentElement.dataset.reducedMotion = String(settings.value.reducedMotion);
      document.documentElement.style.fontSize = { small: '90%', normal: '100%', large: '115%' }[settings.value.textScale];
    });
    return () => { disconnectStorage(); audioService.disconnect(); dispose(); };
  }, []);

  return <Switch>
    <Route path="/play/:gameId">{params => <Play gameId={params.gameId} />}</Route>
    <Route>
      <AppShell onSettings={() => setSettingsOpen(true)}>
        <Switch><Route path="/" component={Home} /><Route path="/daily" component={FormerDailyRoute} /><Route path="/progress" component={Progress} /><Route><h1>Không tìm thấy trang</h1></Route></Switch>
        <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </AppShell>
    </Route>
  </Switch>;
}
