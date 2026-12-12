/// <reference lib="dom" />
export interface OrpheSiteConfig {
  enabled?: boolean | 'auto';
  site?: string;
  page?: string;
  lang?: 'ja' | 'en' | 'auto';
  analytics?: false | { endpoint: string };
  results?: boolean;
  feedback?: false | { repo?: string; formUrl?: string; endpoint?: string; button?: 'auto' | 'hidden' };
  privacyUrl?: string;
}
export interface SiteResultInput {
  game: string;
  outcome: string;
  metrics?: Record<string, number>;
  mode?: string;
  buckets?: Record<string, number[]>;
}
export interface SiteResult {
  game: string;
  outcome: string;
  metrics: Record<string, number>;
  buckets: Record<string, string>;
  at: number;
  mode?: string;
}
export interface SiteHit {
  path: string;
  event: boolean;
  at: number;
  optedOut: boolean;
  sent: boolean;
  props?: Record<string, number | boolean>;
}
/** 'disconnect' is local state for the report's diagnostics only; it is never sent. */
export type BleStatus = 'attempt' | 'ok' | 'cancel' | 'fail' | 'unsupported' | 'disconnect';
export type DiagnosticProvider = () => Record<string, string | number | boolean>;
export interface OrpheSiteApi {
  readonly enabled: boolean;
  readonly lang: 'ja' | 'en';
  configure(config: OrpheSiteConfig): void;
  track(name: string, props?: Record<string, string | number | boolean>): void;
  result(r: SiteResultInput): void;
  history(game?: string): unknown[];
  feedback: { open(opts?: { kind?: 'bug' | 'request' }): void; show(): void; hide(): void };
  optOut(value?: boolean): void;
  debug?: { hits: unknown[] };
}
export interface OrpheSiteInternalApi extends OrpheSiteApi {
  readonly version: string;
  readonly page: string;
  readonly site: string;
  ble(status: BleStatus, detail?: { error?: string }): void;
  diagnostics(provider: DiagnosticProvider): void;
  history(game?: string): SiteResult[];
  optOut(value?: boolean): boolean;
  stats(): SiteStats;
  clearHistory(): boolean;
  feedback: OrpheSiteApi['feedback'] & { isVisible(): boolean; readonly buttonVisible?: boolean; registerButton?(button: HTMLButtonElement): void };
  push(command: string, ...args: unknown[]): void;
  debug: { hits: SiteHit[] };
}
export interface PageStats {
  page: string; views: number; doors: Record<string, number>; attempts: number; ok: number;
  cancel: number; fail: number; unsupported: number; feedback: number; errors: number; connectionRate?: number | null;
}
export interface GameStats {
  game: string; plays: number; outcomes: Record<string, number>; histograms: Record<string, Record<string, number>>;
}
export interface SiteStats { pages: PageStats[]; games: GameStats[] }
export type SiteWindow = Window & typeof globalThis & { OrpheSite?: OrpheSiteInternalApi | { q: unknown[][] }; configureOrpheSite?: (config: OrpheSiteConfig) => void };
