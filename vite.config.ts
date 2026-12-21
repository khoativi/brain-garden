import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import tailwindcss from '@tailwindcss/vite';
import site from './site.config.json';

function normalizeBase(value: string): string {
  const path = value.trim().replace(/^\/+|\/+$/g, '');
  if (path && (path.includes('?') || path.includes('#') || path.includes('\\') || path.split('/').some(part => !part || part === '.' || part === '..'))) {
    throw new Error('VITE_BASE_PATH phải là đường dẫn từ root, ví dụ /repository/.');
  }
  return path ? `/${path}/` : '/';
}

function resolveSite(env: Record<string, string>) {
  const rawUrl = env.VITE_SITE_URL?.trim();
  let siteUrl: string | undefined;
  let urlBase: string | undefined;
  if (rawUrl) {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
      throw new Error('VITE_SITE_URL phải là URL HTTPS production, không kèm query, hash hoặc thông tin đăng nhập.');
    }
    urlBase = normalizeBase(url.pathname);
    url.pathname = urlBase;
    siteUrl = url.href;
  }
  const base = normalizeBase(env.VITE_BASE_PATH?.trim() || urlBase || '/');
  if (urlBase && base !== urlBase) throw new Error('VITE_BASE_PATH và pathname của VITE_SITE_URL phải trùng nhau.');
  if (env.VITE_REQUIRE_SITE_URL === 'true' && !siteUrl) throw new Error('Thiếu VITE_SITE_URL cho deployment.');
  const rawRepository = env.VITE_REPOSITORY_URL?.trim();
  let repositoryUrl: string | undefined;
  if (rawRepository) {
    const url = new URL(rawRepository);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
      throw new Error('VITE_REPOSITORY_URL phải là URL HTTPS công khai, không chứa credential.');
    }
    repositoryUrl = url.href;
  }
  return { base, siteUrl, repositoryUrl };
}

function metadataPlugin(config: ReturnType<typeof resolveSite>, production: boolean): Plugin {
  const { base, siteUrl } = config;
  const indexable = production && Boolean(siteUrl);
  const absoluteImage = siteUrl ? new URL(site.ogImage, siteUrl).href : undefined;
  const meta = (name: string, content: string, property = false): HtmlTagDescriptor => ({
    tag: 'meta', attrs: { [property ? 'property' : 'name']: name, content }, injectTo: 'head',
  });
  return {
    name: 'brain-garden-site-metadata',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const tags: HtmlTagDescriptor[] = [
          meta('theme-color', site.themeColor),
          meta('application-name', site.name),
          meta('description', site.description),
          meta('robots', indexable ? 'index,follow' : 'noindex,nofollow'),
          meta('og:type', 'website', true),
          meta('og:site_name', site.name, true),
          meta('og:title', site.title, true),
          meta('og:description', site.description, true),
          meta('og:locale', site.ogLocale, true),
          meta('twitter:card', 'summary_large_image'),
          meta('twitter:title', site.title),
          meta('twitter:description', site.description),
          ...[
            { rel: 'icon', href: base + 'favicon.svg', type: 'image/svg+xml' },
            { rel: 'icon', href: base + 'favicon-32x32.png', type: 'image/png', sizes: '32x32' },
            { rel: 'icon', href: base + 'favicon-16x16.png', type: 'image/png', sizes: '16x16' },
            { rel: 'shortcut icon', href: base + 'favicon.ico' },
            { rel: 'apple-touch-icon', href: base + 'apple-touch-icon.png', sizes: '180x180' },
          ].map(attrs => ({ tag: 'link', attrs, injectTo: 'head' } as const)),
        ];
        if (siteUrl && absoluteImage) {
          tags.push(
            { tag: 'link', attrs: { rel: 'canonical', href: siteUrl }, injectTo: 'head' },
            meta('og:url', siteUrl, true),
            meta('og:image', absoluteImage, true),
            meta('og:image:width', '1200', true),
            meta('og:image:height', '630', true),
            meta('og:image:alt', site.ogImageAlt, true),
            meta('twitter:image', absoluteImage),
            meta('twitter:image:alt', site.ogImageAlt),
          );
        }
        const structuredData = {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: site.name,
          description: site.description,
          url: siteUrl,
          applicationCategory: 'GameApplication',
          operatingSystem: 'Any',
          browserRequirements: 'JavaScript and a modern web browser; IndexedDB recommended for local storage.',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'VND' },
          inLanguage: site.locale,
          softwareVersion: site.version,
        };
        tags.push({
          tag: 'script', attrs: { type: 'application/ld+json' },
          children: JSON.stringify(structuredData).replace(/</g, '\\u003c'), injectTo: 'head',
        });
        return { html: html.replace('<title>BrainGarden</title>', `<title>${site.title}</title>`), tags };
      },
    },
    generateBundle() {
      const robots = siteUrl && indexable ? `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', siteUrl).href}\n` : 'User-agent: *\nDisallow: /\n';
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
      if (siteUrl && indexable) {
        const escaped = siteUrl.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        this.emitFile({
          type: 'asset', fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escaped}</loc></url></urlset>\n`,
        });
      }
      this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' });
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const config = resolveSite(loadEnv(mode, '.', 'VITE_'));
  return {
    base: config.base,
    define: {
      'import.meta.env.VITE_SITE_URL': JSON.stringify(config.siteUrl ?? ''),
      'import.meta.env.VITE_REPOSITORY_URL': JSON.stringify(config.repositoryUrl ?? ''),
    },
    plugins: [preact(), tailwindcss(), metadataPlugin(config, command === 'build')],
  };
});
