import { DEFAULTS, EDGES, OUTCOMES, PAGE_IDS } from './constants.ts';
import type { GameStats, PageStats, SiteResult, SiteStats } from './types.ts';
export function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
export function safe<A extends unknown[], R>(fn: (...args: A) => R, fallback: R): (...args: A) => R {
  return (...args) => { try { return fn(...args); } catch { return fallback; } };
}
export function slug(value: unknown): string {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/i.test(value) && !/^(constructor|prototype|__proto__)$/i.test(value) ? value.toLowerCase() : '';
}
export function finite(value: unknown): value is number { return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= 1e12; }
export function publicPage(id: string): string { return PAGE_IDS.includes(id) ? id : id.startsWith('sdk-') ? 'sdk-other' : 'other'; }
export function language(query: unknown, data: unknown, html: unknown, stored: unknown): 'ja' | 'en' {
  for (const value of [query, data, stored, html]) if (typeof value === 'string' && /^(ja|en)(-|$)/i.test(value)) return value.slice(0, 2).toLowerCase() as 'ja' | 'en';
  return 'ja';
}
export function pageIdentity(href: string, script: string, site: string, explicit?: string, root?: string): string {
  const current = new URL(href), base = root ?? new URL('../../', script).pathname;
  const relative = current.pathname.startsWith(base) ? current.pathname.slice(base.length) : '';
  const parts = relative.replace(/(?:^|\/)index\.html$/i, '').replace(/\.html$/i, '').split('/').filter(Boolean);
  if (/^(en|ja)$/i.test(parts[0] || '')) parts.shift();
  const id = slug(explicit) || slug(parts.join('-')) || (parts.length ? 'other' : site === 'sdk' ? 'home' : 'gallery');
  return site === 'sdk' && !id.startsWith('sdk-') ? 'sdk-' + id : id;
}
export function countURL(p: string, event: boolean, random: string, endpoint = DEFAULTS.endpoint): string {
  return endpoint + '?p=' + encodeURIComponent(p) + '&t=' + encodeURIComponent(p) + '&e=' + (event ? 'true' : 'false') + '&ns=true&r=&rnd=' + random;
}
export function bucket(value: unknown, edges?: unknown): string | null {
  if (!finite(value)) return null;
  const bounds: number[] = Array.isArray(edges) && edges.length > 0 && edges.length <= 24 && edges.every((n: unknown, i) => finite(n) && (i === 0 || n > edges[i - 1])) ? edges : EDGES;
  const label = (n: number) => String(n).replace(/-/g, 'neg').replace(/\./g, 'p');
  if (value < bounds[0]!) return 'lt-' + label(bounds[0]!);
  for (let i = 1; i < bounds.length; i++) if (value < bounds[i]!) return label(bounds[i - 1]!) + '-lt-' + label(bounds[i]!);
  return label(bounds[bounds.length - 1]!) + '-plus';
}
export function path(type: string, rawPage: unknown, rawAction?: unknown, detail?: unknown): string | null {
  const page = slug(rawPage); if (!page) return null;
  if (type === 'err') return 'err/' + page;
  if (type === 'out') return typeof rawAction === 'string' && /^[a-z0-9.-]{1,253}$/.test(rawAction) ? 'out/' + page + '/' + rawAction : null;
  const action = slug(rawAction); if (!action) return null;
  if (type === 'door' && !['start', 'play', 'build'].includes(action)) return null;
  if (type === 'ble' && !['attempt', 'ok', 'cancel', 'fail', 'unsupported'].includes(action)) return null;
  if (type === 'feedback' && !['open', 'github', 'copy', 'form'].includes(action)) return null;
  if (!['ev', 'door', 'ble', 'result', 'feedback'].includes(type) || (detail != null && !slug(detail))) return null;
  return type + '/' + page + '/' + action + (detail ? '/' + slug(detail) : '');
}
export function limiter(max: number): (key: string, now: number, occurrence?: boolean) => boolean {
  const seen: Record<string, number> = Object.create(null); let count = 0;
  return (key, now, occurrence) => {
    if (count >= max || (!occurrence && seen[key] !== undefined && now - seen[key]! < 1000)) return false;
    seen[key] = now; count++; return true;
  };
}
export function safeProps(input: unknown): Record<string, number | boolean> {
  const out: Record<string, number | boolean> = {}, values = record(input);
  Object.keys(values).slice(0, 8).forEach(key => {
    if (!slug(key) || /device|serial|mac|email|user|name|id$/i.test(key)) return;
    const value = values[key]; if (finite(value) || typeof value === 'boolean') out[key] = value;
  });
  return out;
}
export function validateResult(raw: unknown, page: string, now: number): SiteResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const input = record(raw), game = slug(input.game || page), outcome = input.outcome || 'finish';
  if (!game || typeof outcome !== 'string' || !OUTCOMES.includes(outcome)) return null;
  const metrics: Record<string, number> = {}, buckets: Record<string, string> = {};
  const rawMetrics = record(input.metrics), rawBuckets = record(input.buckets);
  Object.keys(rawMetrics).slice(0, 32).forEach(key => {
    const name = slug(key), n = rawMetrics[key];
    if (!name || /device|serial|mac|email|user|name|id$/.test(name) || !finite(n) || Object.keys(metrics).length >= 12) return;
    metrics[key] = n; buckets[key] = bucket(n, rawBuckets[key])!;
  });
  const result: SiteResult = { game, outcome, metrics, buckets, at: now };
  if (slug(input.mode)) result.mode = slug(input.mode);
  return result;
}
export function capHistory(items: unknown, perGame: number, total: number): SiteResult[] {
  const counts: Record<string, number> = Object.create(null), out: SiteResult[] = [];
  (Array.isArray(items) ? items : []).slice(0, 5000).sort((a: unknown, b: unknown) => Number(record(b).at || 0) - Number(record(a).at || 0)).forEach((raw: unknown) => {
    const item = record(raw);
    if (typeof item.at !== 'number' || !Number.isFinite(item.at) || item.at < 0 || item.at > 8640000000000000) return;
    const clean = validateResult(item, '', item.at); if (!clean) return;
    const buckets = record(item.buckets);
    Object.keys(clean.buckets).forEach(key => { if (slug(buckets[key])) clean.buckets[key] = buckets[key] as string; });
    if ((counts[clean.game] || 0) >= perGame || out.length >= total) return;
    counts[clean.game] = (counts[clean.game] || 0) + 1; out.push(clean);
  });
  return out;
}
export function wellFormed(value: unknown): string { return String(value).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, s => s.length === 2 ? s : '\uFFFD'); }
export function validRepo(repo: unknown): string {
  return typeof repo === 'string' && /^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/i.test(repo) && !repo.endsWith('/..') && !repo.endsWith('/.') ? repo : '';
}
export function issueURL(repo: string, title: string, body: string, limit = DEFAULTS.issueUrlLimit): { url: string; truncated: boolean } {
  repo = repo === 'sdk' || repo === 'examples' ? DEFAULTS.repos[repo] : validRepo(repo);
  if (!repo) return { url: '', truncated: false };
  const base = 'https://github.com/' + repo + '/issues/new?title=' + encodeURIComponent(wellFormed(wellFormed(title).slice(0, 100))) + '&body=';
  const text = wellFormed(body), suffix = '\n\n[Report shortened. Use Copy for the full report.]';
  if ((base + encodeURIComponent(text)).length <= limit) return { url: base + encodeURIComponent(text), truncated: false };
  let lo = 0, hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if ((base + encodeURIComponent(wellFormed(text.slice(0, mid)) + suffix)).length <= limit) lo = mid;
    else hi = mid - 1;
  }
  return { url: base + encodeURIComponent(wellFormed(text.slice(0, lo)) + suffix), truncated: true };
}
export function aggregate(rows: { path: string | null; count: number }[]): SiteStats {
  const pages: Record<string, PageStats> = Object.create(null), games: Record<string, GameStats> = Object.create(null);
  const page = (id: string): PageStats => pages[id] || (pages[id] = { page: id, views: 0, doors: { start: 0, play: 0, build: 0 }, attempts: 0, ok: 0, cancel: 0, fail: 0, unsupported: 0, feedback: 0, errors: 0 });
  for (const row of rows || []) {
    const p = String(row.path || '').toLowerCase(), n = row.count, bits = p.split('/');
    if (!finite(n) || n < 0) continue;
    if (/^\/(examples|sdk)\/[a-z0-9-]+$/.test(p)) { page(bits[2]!).views += n; continue; }
    const id = bits[1]; if (!slug(id)) continue;
    if (bits[0] === 'result') {
      const item = games[id!] || (games[id!] = { game: id!, plays: 0, outcomes: { finish: 0, win: 0, lose: 0, quit: 0, timeout: 0 }, histograms: {} });
      if (bits.length === 3 && OUTCOMES.includes(bits[2]!)) { item.plays += n; item.outcomes[bits[2]!]! += n; }
      if (bits.length === 4 && slug(bits[2]) && slug(bits[3])) {
        const hist = item.histograms[bits[2]!] || (item.histograms[bits[2]!] = {}); hist[bits[3]!] = (hist[bits[3]!] || 0) + n;
      }
      continue;
    }
    if (!['door', 'ble', 'feedback', 'err'].includes(bits[0]!)) continue;
    const item = page(id!);
    if (bits[0] === 'door' && ['start', 'play', 'build'].includes(bits[2]!)) item.doors[bits[2]!]! += n;
    if (bits[0] === 'ble') {
      if (bits[2] === 'attempt') item.attempts += n;
      else if (['ok', 'cancel', 'fail', 'unsupported'].includes(bits[2]!)) item[bits[2] as 'ok' | 'cancel' | 'fail' | 'unsupported'] += n;
    }
    if (bits[0] === 'feedback' && bits[2] === 'open') item.feedback += n;
    if (bits[0] === 'err') item.errors += n;
  }
  return { pages: Object.keys(pages).sort().map(key => { const p = pages[key]!; p.connectionRate = p.attempts ? p.ok / p.attempts : null; return p; }), games: Object.keys(games).sort().map(key => games[key]!) };
}
