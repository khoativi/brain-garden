import identity from '../../site.config.json';

export const siteConfig = {
  ...identity,
  url: import.meta.env.VITE_SITE_URL || undefined,
  basePath: import.meta.env.BASE_URL,
  repositoryUrl: import.meta.env.VITE_REPOSITORY_URL || undefined,
} as const;

/** Public assets remain addressable under either a root or a repository base path. */
export function assetUrl(path: string): string {
  return siteConfig.basePath + path.replace(/^\/+/, '');
}
