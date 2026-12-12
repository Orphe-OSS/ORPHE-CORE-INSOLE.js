import { installSite, createSite } from './runtime.ts';
import type { OrpheSiteConfig, SiteWindow } from './types.ts';
export type { OrpheSiteApi, OrpheSiteConfig, OrpheSiteInternalApi, SiteResultInput, SiteResult } from './types.ts';
// Hostile/unsupported browser environments must still get a callable no-op API.
export const site = (() => {
  try { return installSite(typeof window === 'undefined' ? undefined : window as SiteWindow); }
  catch { return createSite(); }
})();
export function configureOrpheSite(config: OrpheSiteConfig): void { site.configure(config); }
