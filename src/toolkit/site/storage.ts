import { DEFAULTS, KEYS } from './constants.ts';
import { aggregate, capHistory, finite, path, record } from './logic.ts';
import type { SiteResult, SiteWindow } from './types.ts';
export function storage(w: SiteWindow) {
  const read = <T>(key: string, fallback: T): T => {
    try { const raw = w.localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw) as T; } catch { return fallback; }
  };
  const write = (key: string, value: unknown): boolean => { try { w.localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const legacy = (): boolean => { try { return w.localStorage.getItem('skipgc') === 't'; } catch { return false; } };
  let memoryOut = read<unknown>(KEYS.optOut, false) === true, dirty = false;
  let history = capHistory(read(KEYS.results, []), DEFAULTS.perGame, DEFAULTS.totalResults);
  const cleanActivity = (raw: unknown) => {
    const result: Record<string, number> = {};
    for (const [key, count] of Object.entries(record(raw)).slice(0, 500)) {
      if (key.length <= 200 && !/constructor|prototype|__proto__/.test(key) && finite(count) && count >= 0) result[key] = Math.min(1e9, count);
    }
    return result;
  };
  let activity = cleanActivity(read(KEYS.activity, {}));
  const optedOut = (): boolean => (w.navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true || memoryOut || read<unknown>(KEYS.optOut, false) === true || legacy();
  const refresh = (): SiteResult[] => { if (!dirty) history = capHistory(read(KEYS.results, history), DEFAULTS.perGame, DEFAULTS.totalResults); return history; };
  return {
    read, write, optedOut, refresh,
    optOut(value?: boolean): boolean {
      if (typeof value === 'boolean') {
        memoryOut = value; write(KEYS.optOut, value);
        if (!value && legacy()) { try { w.localStorage.removeItem('skipgc'); } catch { /* Storage may be unavailable. */ } }
      }
      return optedOut();
    },
    language(): string { try { return w.localStorage.getItem('orphe-core-insole-examples-language') || ''; } catch { return ''; } },
    changed(key: string | null): void {
      if (key === KEYS.optOut || key === null) memoryOut = read<unknown>(KEYS.optOut, false) === true;
      if (key === KEYS.activity || key === null) activity = cleanActivity(read(KEYS.activity, {}));
    },
    add(result: SiteResult): void { history = capHistory([result, ...refresh()], DEFAULTS.perGame, DEFAULTS.totalResults); dirty = !write(KEYS.results, history); },
    count(p: string): void {
      if (optedOut()) return;
      if (Object.keys(activity).length < 500 || Object.hasOwn(activity, p)) activity[p] = Math.min(1e9, (activity[p] || 0) + 1);
      write(KEYS.activity, activity);
    },
    clear(): boolean { history = []; activity = {}; const a = write(KEYS.results, []), b = write(KEYS.activity, {}); dirty = !a; return a && b; },
    stats() {
      const rows: { path: string | null; count: number }[] = Object.keys(activity).filter(p => !p.startsWith('result/')).map(p => ({ path: p, count: activity[p]! }));
      refresh().forEach(r => {
        rows.push({ path: path('result', r.game, r.outcome), count: 1 });
        Object.keys(r.buckets).forEach(metric => rows.push({ path: path('result', r.game, metric, r.buckets[metric]), count: 1 }));
      });
      return aggregate(rows);
    },
  };
}
export type SiteStorage = ReturnType<typeof storage>;
