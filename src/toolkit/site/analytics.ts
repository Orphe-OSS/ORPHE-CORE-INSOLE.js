import { DEFAULTS } from './constants.ts';
import { countURL, limiter, path, publicPage, safe } from './logic.ts';
import type { ResolvedConfig } from './config.ts';
import type { SiteStorage } from './storage.ts';
import type { SiteHit, SiteWindow } from './types.ts';
export function analytics(w: SiteWindow, config: () => ResolvedConfig, store: SiteStorage, debug: { hits: SiteHit[] }, debugEnabled: boolean) {
  const allow = limiter(DEFAULTS.maxHits), events: string[] = [];
  const hit = safe((p: string | null, event: boolean = true, props?: Record<string, number | boolean>): boolean => {
    if (!config().enabled || !p || !allow(p, Date.now(), /^(result|ble)\//.test(p))) return false;
    const blocked = store.optedOut(), entry: SiteHit = { path: p, event, at: Date.now(), optedOut: blocked, sent: false };
    if (props && Object.keys(props).length) entry.props = props;
    events.push(p); if (events.length > 20) events.shift();
    if (!blocked) store.count(p);
    if (!blocked && config().analytics && typeof w.fetch === 'function') {
      // A rejected opaque fetch must never change a game's control flow.
      try {
        const pending = w.fetch(countURL(p, event, Math.random().toString(36).slice(2), config().analytics), {
          mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, redirect: 'error',
        });
        Promise.resolve(pending).catch(() => {}); entry.sent = true;
      } catch { /* Failed telemetry is deliberately lossy. */ }
    }
    if (debugEnabled) { debug.hits.push(entry); try { w.console.info('[OrpheSite]', entry); } catch { /* Console may be replaced. */ } }
    return true;
  }, false);
  return { hit, events, send: safe((type: string, action?: string, detail?: string, id?: string, props?: Record<string, number | boolean>) => hit(path(type, publicPage(id || config().page), action, detail), true, props), false) };
}
export type Analytics = ReturnType<typeof analytics>;
