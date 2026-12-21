import { useSyncExternalStore } from 'preact/compat';

function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback);
  window.addEventListener('popstate', callback);
  return () => {
    window.removeEventListener('hashchange', callback);
    window.removeEventListener('popstate', callback);
  };
}

function readHash(): string {
  const hash = window.location.hash.slice(1);
  return hash.startsWith('/') ? hash : '/';
}

function readPath(): string {
  return readHash().split('?', 1)[0] || '/';
}

function readSearch(): string {
  const hash = readHash();
  const index = hash.indexOf('?');
  return index < 0 ? '' : hash.slice(index + 1);
}

function navigate(to: string, options: { replace?: boolean; state?: unknown } = {}) {
  const hash = to.startsWith('/') ? to : '/' + to;
  const url = new URL(window.location.href);
  url.hash = hash;
  if (url.href === window.location.href && !options.replace) return;
  window.history[options.replace ? 'replaceState' : 'pushState'](options.state ?? null, '', url);
  // pushState/replaceState do not emit hashchange themselves.
  window.dispatchEvent(new Event('hashchange'));
}

export function useHashRoute(): [string, typeof navigate] {
  return [useSyncExternalStore(subscribe, readPath), navigate];
}

export function useHashSearch(): string {
  return useSyncExternalStore(subscribe, readSearch);
}

export const hashHref = (path: string) => '#' + path;
