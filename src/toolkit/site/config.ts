import { DEFAULTS, EXAMPLES_ROOT, OFFICIAL_HOST, SDK_ROOT } from './constants.ts';
import { pageIdentity, record, slug, validRepo } from './logic.ts';
import type { OrpheSiteConfig } from './types.ts';
export interface ResolvedConfig {
  enabled: boolean; official: boolean; site: string; page: string; pathLanguage: string;
  lang: 'ja' | 'en' | 'auto'; analytics: string; results: boolean;
  feedback: false | { repo: string; formUrl: string; endpoint: string; button: 'auto' | 'hidden' };
  privacyUrl: string;
}
export function isOfficial(url: URL): boolean {
  return url.hostname === OFFICIAL_HOST && (url.pathname.startsWith(SDK_ROOT) || url.pathname.startsWith(EXAMPLES_ROOT));
}
export function httpsURL(value: unknown, allowQuery = false): string {
  if (typeof value !== 'string' || value.length > 2000) return '';
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password && !u.hash && (allowQuery || !u.search) ? value : ''; } catch { return ''; }
}
export function mergeConfig(before: OrpheSiteConfig, after: OrpheSiteConfig): OrpheSiteConfig {
  const merged = { ...before, ...after };
  if (before.feedback && after.feedback) merged.feedback = { ...before.feedback, ...after.feedback };
  if (before.analytics && after.analytics) merged.analytics = { ...before.analytics, ...after.analytics };
  return merged;
}
export function resolveConfig(url: URL, config: OrpheSiteConfig): ResolvedConfig {
  const official = isOfficial(url), isSDK = url.pathname.startsWith(SDK_ROOT);
  const requestedSite = slug(config.site);
  const site = official ? (requestedSite === 'sdk' || requestedSite === 'examples' ? requestedSite : isSDK ? 'sdk' : 'examples') : requestedSite || 'examples';
  // On other hosts even enabled:true never inherits an ORPHE destination.
  const root = isSDK ? SDK_ROOT : url.pathname.startsWith(EXAMPLES_ROOT) ? EXAMPLES_ROOT : '/';
  const page = pageIdentity(url.href, url.href, site, config.page, root);
  const pathLanguage = /^(en|ja)(?:\/|$)/i.exec(url.pathname.slice(root.length))?.[1] || '';
  const feedback = config.feedback === false ? false : {
    repo: validRepo(config.feedback?.repo ?? (official ? DEFAULTS.repos[isSDK ? 'sdk' : 'examples'] : '')),
    formUrl: httpsURL(config.feedback?.formUrl, true), endpoint: httpsURL(config.feedback?.endpoint),
    button: config.feedback?.button === 'hidden' ? 'hidden' as const : 'auto' as const,
  };
  return {
    enabled: config.enabled === true || ((config.enabled === undefined || config.enabled === 'auto') && official),
    official, site, page, pathLanguage, lang: config.lang === 'ja' || config.lang === 'en' ? config.lang : 'auto',
    analytics: config.analytics === false ? '' : httpsURL(config.analytics?.endpoint ?? (official ? DEFAULTS.endpoint : '')),
    results: config.results !== false, feedback, privacyUrl: httpsURL(config.privacyUrl ?? (official ? DEFAULTS.privacyUrl : ''), true),
  };
}
export function scriptConfig(tag: HTMLScriptElement | null): OrpheSiteConfig {
  if (!tag) return {};
  const get = (key: string) => tag.getAttribute(key) || undefined;
  return { page: get('data-page'), site: get('data-site'), lang: get('data-lang') as OrpheSiteConfig['lang'],
    feedback: get('data-feedback-button') === 'hidden' ? { button: 'hidden' } : undefined };
}
export function readQueue(value: unknown): unknown[][] {
  const queue = record(value).q;
  return Array.isArray(queue) ? queue.slice(0, 60).filter(Array.isArray) : [];
}
