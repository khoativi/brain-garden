import { render } from 'preact';
import { Router } from 'wouter-preact';
import { useHashRoute, useHashSearch, hashHref } from './app/hashRouting';
import { App } from './app/App';
import '@fontsource-variable/nunito';
import './styles/global.css';
import './styles/effects.css';
import './styles/screens.css';
import './styles/dialogs.css';
import './styles/games.css';

const root = document.getElementById('app');
if (!root) throw new Error('Missing application root');
render(<Router hook={useHashRoute} searchHook={useHashSearch} hrefs={hashHref}><App /></Router>, root);
