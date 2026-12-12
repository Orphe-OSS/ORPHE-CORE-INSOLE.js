import { Window } from 'happy-dom';
import { createSite } from '../../../src/toolkit/site/runtime.ts';
import type { OrpheSiteConfig, SiteWindow } from '../../../src/toolkit/site/types.ts';
export function browser(options: { href?: string; stored?: Record<string, string | undefined>; disabled?: boolean; gpc?: boolean; queue?: unknown[][]; config?: OrpheSiteConfig } = {}) {
  const dom = new Window({ url: options.href || 'https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js-EXAMPLE/GAME-PINGPONG/index.html?sitekit-debug=1&email=private#secret' });
  const w = dom as unknown as SiteWindow;
  const calls: { url: string; options?: RequestInit }[] = [], data = new Map(Object.entries(options.stored || {}).filter((entry): entry is [string, string] => typeof entry[1] === 'string'));
  Object.defineProperty(w, 'localStorage', { configurable: true, value: {
    getItem(key: string) { if (options.disabled) throw Error('disabled'); return data.get(key) ?? null; },
    setItem(key: string, value: string) { if (options.disabled) throw Error('quota'); data.set(key, value); },
    removeItem(key: string) { data.delete(key); },
  } });
  Object.defineProperty(w.navigator, 'globalPrivacyControl', { configurable: true, value: options.gpc });
  w.fetch = ((url: string | URL | Request, opts?: RequestInit) => { calls.push({ url: String(url), options: opts }); return Promise.resolve(new Response('{"ok":true}')); }) as typeof fetch;
  w.console.info = () => {};
  const api = createSite(w, options.config || {}, options.queue || []);
  w.OrpheSite = api;
  return { w, dom, api, calls, data, ready: () => w.document.dispatchEvent(new w.Event('DOMContentLoaded')) };
}
export const paths = (b: ReturnType<typeof browser>) => b.calls.map(call => new URL(call.url).searchParams.get('p'));
