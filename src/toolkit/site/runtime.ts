import { DEFAULTS, EVENT_NAMES, KEYS, METRIC_NAMES, OUTBOUND_HOSTS, VERSION } from './constants.ts';
import { mergeConfig, readQueue, resolveConfig, scriptConfig } from './config.ts';
import { bucket, language, publicPage, record, safe, safeProps, slug, validateResult } from './logic.ts';
import { analytics } from './analytics.ts';
import type { Analytics } from './analytics.ts';
import { storage } from './storage.ts';
import type { SiteStorage } from './storage.ts';
import { feedbackUI } from './feedback.ts';
import type { FeedbackUI } from './feedback.ts';
import { diagnosticLines } from './diagnostics.ts';
import type { BleStatus, DiagnosticProvider, OrpheSiteConfig, OrpheSiteInternalApi, SiteHit, SiteResult, SiteWindow } from './types.ts';

/** Isolated factory for tests; it has no test-host override and never patches platform APIs. */
export function createSite(w?: SiteWindow, initial: OrpheSiteConfig = {}, queued: unknown[][] = []): OrpheSiteInternalApi {
  const url = new URL(w?.location.href || 'file:///');
  let settings = initial, config = resolveConfig(url, settings), store: SiteStorage | undefined, transport: Analytics | undefined, ui: FeedbackUI | undefined;
  let liveLanguage: 'ja' | 'en' | undefined, connection = 'none', viewed = false, unsupported = false, active = false, suppressed = false;
  const debug: { hits: SiteHit[] } = { hits: [] }, errors: string[] = [], providers: DiagnosticProvider[] = [], buttons: HTMLButtonElement[] = [];
  const cleanup: (() => void)[] = [];
  const tag = w?.document.currentScript as HTMLScriptElement | null;
  const lang = safe((): 'ja' | 'en' => config.lang !== 'auto' ? config.lang : liveLanguage || language(url.searchParams.get('lang'), config.pathLanguage || settings.lang || w?.document.documentElement.getAttribute('data-lang'), w?.document.documentElement.lang, config.enabled ? store?.language() : ''), 'ja');
  const buttonVisible = () => config.enabled && !!config.feedback && config.feedback.button !== 'hidden';
  // A header button inside a container the page has hidden (display: none) is not an entry point: the floating button may take its place.
  const rendered = (button: HTMLButtonElement) => button.isConnected && (typeof button.getClientRects !== 'function' || button.getClientRects().length > 0);
  // A page may show or hide a header button's container after load (a tab, a collapsed panel): when the button's box appears or disappears, decide again.
  let boxes: ResizeObserver | undefined;
  const watchBox = safe((button: HTMLButtonElement) => {
    if (!w?.ResizeObserver) return;
    boxes ||= new w.ResizeObserver(safe(() => { ui?.refresh(); }, undefined));
    boxes.observe(button);
  }, undefined);
  const syncButtons = safe(() => {
    for (const button of buttons) {
      button.hidden = !buttonVisible();
      // feedback.hide() during play: keep the row's layout, only make the entry invisible and unfocusable.
      button.style.visibility = suppressed ? 'hidden' : '';
      button.title = lang() === 'en' ? 'Feedback' : '不具合・要望'; button.setAttribute('aria-label', button.title);
    }
    ui?.refresh();
  }, undefined);
  const diagnosticText = () => [
    'page: ' + publicPage(config.page), 'site: ' + (config.official ? config.site : 'custom'),
    'language: ' + lang(), 'SDK version: ' + VERSION, 'bluetooth request: ' + connection,
    'errors: ' + (errors.join(', ') || 'none'), 'last events: ' + (transport?.events.join(', ') || ''), ...diagnosticLines(providers),
  ].join('\n');
  function ensureUI(): FeedbackUI | undefined {
    if (!w || !config.enabled || !config.feedback || !store || !transport) return;
    if (!ui) ui = feedbackUI({ w, config: () => config, lang, setLanguage: value => { liveLanguage = value; syncButtons(); }, diagnostics: diagnosticText,
      optedOut: store.optedOut, send: transport.send, connection: () => connection, hasHeader: () => buttons.some(rendered), tag });
    return ui;
  }
  function listen(target: EventTarget, type: string, listener: (event: Event) => void): void {
    const wrapped = safe(listener, undefined); target.addEventListener(type, wrapped); cleanup.push(() => target.removeEventListener(type, wrapped));
  }
  const startUI = safe(() => { ensureUI()?.start(); }, undefined);
  function activate(): void {
    if (!w || !config.enabled || active) return;
    active = true; store ||= storage(w);
    // Privacy commands must precede the first view, including a queued legacy opt-out.
    for (const args of queued) if (args[0] === 'optOut' && typeof args[1] === 'boolean') store.optOut(args[1]);
    transport ||= analytics(w, () => config, store, debug, url.searchParams.get('sitekit-debug') === '1' || store.read<unknown>(KEYS.debug, 0) == 1);
    const rememberError = (raw: unknown) => {
      const name = record(raw).name;
      errors.push(typeof name === 'string' && ['TypeError', 'RangeError', 'ReferenceError', 'SyntaxError', 'URIError', 'EvalError'].includes(name) ? name : 'Error');
      if (errors.length > 3) errors.shift(); transport?.send('err');
    };
    listen(w, 'error', event => rememberError((event as ErrorEvent).error));
    listen(w, 'unhandledrejection', event => rememberError((event as PromiseRejectionEvent).reason));
    listen(w.document, 'click', event => {
      const target = event.target as Element | null;
      const a = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.closest('#orphe-site-kit')) return;
      const dest = new URL(a.href, url.href); if (!/^https?:$/.test(dest.protocol)) return;
      let door = a.getAttribute('data-door') || '';
      if (!door && dest.origin === url.origin) {
        if (/\/start\/(?:index\.html)?$/.test(dest.pathname)) door = 'start';
        if (/\/play\/(?:index\.html)?$/.test(dest.pathname)) door = 'play';
        if (/\/develop\/(?:index\.html)?$/.test(dest.pathname)) door = 'build';
      }
      if (door) transport?.send('door', door);
      if (dest.hostname !== url.hostname) transport?.send('out', OUTBOUND_HOSTS.includes(dest.hostname) ? dest.hostname : 'other');
    });
    listen(w, 'storage', event => { store?.changed((event as StorageEvent).key); syncButtons(); });
    if (!viewed) { transport.hit('/' + config.site + '/' + publicPage(config.page), false); viewed = true; }
    if (w.document.readyState === 'loading') listen(w.document, 'DOMContentLoaded', startUI); else startUI();
  }
  function deactivate(): void {
    cleanup.splice(0).forEach(fn => fn()); ui?.destroy(); ui = undefined; active = false;
  }
  const configure = safe((next: OrpheSiteConfig): void => {
    settings = mergeConfig(settings, next); config = resolveConfig(url, settings);
    if (!config.enabled) deactivate();
    else {
      activate();
      if (!config.feedback) { ui?.destroy(); ui = undefined; }
      else if (w?.document.body) startUI();
    }
    syncButtons();
  }, undefined);
  const api: OrpheSiteInternalApi = {
    get enabled() { return !!w && config.enabled; }, get lang() { return lang(); }, get page() { return config.page; }, get site() { return config.site; }, version: VERSION, debug,
    configure,
    track: safe((name, props) => { if (!config.enabled || !slug(name)) return; transport?.send('ev', EVENT_NAMES.includes(slug(name)) ? slug(name) : 'custom', undefined, undefined, safeProps(props)); }, undefined),
    result: safe(input => {
      if (!config.enabled || !config.results) return;
      const result = validateResult(input, config.page, Date.now()); if (!result) return;
      store?.add(result); transport?.send('result', result.outcome, undefined, result.game);
      for (const [metric, n] of Object.entries(result.metrics)) if (METRIC_NAMES.includes(slug(metric))) transport?.send('result', slug(metric), bucket(n)!, result.game);
    }, undefined),
    history: safe((game?: string): SiteResult[] => config.enabled && config.results && store ? JSON.parse(JSON.stringify(store.refresh().filter(r => !game || r.game === slug(game)))) as SiteResult[] : [], []),
    stats: safe(() => config.enabled && store ? store.stats() : { pages: [], games: [] }, { pages: [], games: [] }),
    clearHistory: safe(() => config.enabled ? store?.clear() || false : false, false),
    optOut: safe((value?: boolean) => config.enabled ? store?.optOut(value) ?? true : true, true),
    feedback: {
      open: safe(options => { if (config.enabled) ensureUI()?.open(options); }, undefined),
      show: safe(() => { if (!config.enabled) return; suppressed = false; ensureUI()?.show(); syncButtons(); }, undefined),
      hide: safe(() => { if (!config.enabled) return; suppressed = true; ui?.hide(); syncButtons(); }, undefined),
      isVisible: safe(() => config.enabled && !!ui?.isVisible(), false),
      get buttonVisible() { return buttonVisible(); },
      registerButton: safe((button: HTMLButtonElement) => { if (!config.enabled || !config.feedback || buttons.includes(button)) return; buttons.push(button); watchBox(button); syncButtons(); }, undefined),
    },
    ble: safe((status: BleStatus, detail?: { error?: string }) => {
      if (!config.enabled) return;
      // A disconnect only updates what a report shows; it is not an analytics event.
      if (status === 'disconnect') { connection = 'disconnected'; return; }
      if (!['attempt', 'ok', 'cancel', 'fail', 'unsupported'].includes(status)) return;
      if (status === 'unsupported') { if (unsupported) return; unsupported = true; }
      let error: string | undefined;
      if (status === 'fail') {
        const known = ['AbortError', 'SecurityError', 'NotSupportedError', 'NetworkError', 'InvalidStateError', 'NotAllowedError', 'TypeError', 'UnknownError', 'OperationError', 'TimeoutError', 'NotFoundError'];
        error = known.includes(detail?.error || '') ? detail!.error!.toLowerCase() : 'error';
      }
      connection = status + (error ? '/' + error : ''); transport?.send('ble', status, error);
    }, undefined),
    diagnostics: safe((provider: DiagnosticProvider) => { if (config.enabled && typeof provider === 'function' && !providers.includes(provider) && providers.length < 16) providers.push(provider); }, undefined),
    push: safe((command: string, ...args: unknown[]) => {
      if (command === 'configure') configure(args[0] as OrpheSiteConfig);
      else if (command === 'track') api.track(args[0] as string, args[1] as Record<string, string | number | boolean>);
      else if (command === 'result') api.result(args[0] as Parameters<OrpheSiteInternalApi['result']>[0]);
      else if (command === 'optOut') api.optOut(args[0] as boolean);
      else if (command === 'feedback.open') api.feedback.open(args[0] as { kind?: 'bug' | 'request' });
      else if (command === 'feedback.show') api.feedback.show();
      else if (command === 'feedback.hide') api.feedback.hide();
    }, undefined),
  };
  for (const args of queued) if (args[0] === 'configure') { settings = mergeConfig(settings, args[1] as OrpheSiteConfig); }
  config = resolveConfig(url, settings);
  safe(activate, undefined)();
  for (const args of queued) if (args[0] !== 'configure' && args[0] !== 'optOut') api.push(args[0] as string, ...args.slice(1));
  queued = [];
  return api;
}

const INSTANCE = Symbol.for('orphe.site.sdk.v1');
/** Both browser entry points use the same per-window instance, including when disabled. */
export function installSite(w?: SiteWindow): OrpheSiteInternalApi {
  if (!w) return createSite();
  const shared = w as unknown as Record<symbol, OrpheSiteInternalApi>;
  if (shared[INSTANCE]) return shared[INSTANCE];
  const api = createSite(w, scriptConfig(w.document.currentScript as HTMLScriptElement | null), readQueue(w.OrpheSite));
  shared[INSTANCE] = api; w.OrpheSite = api; w.configureOrpheSite = api.configure;
  return api;
}
