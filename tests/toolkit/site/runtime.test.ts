import test from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { browser, paths } from './helpers.ts';
import { createSite } from '../../../src/toolkit/site/runtime.ts';
import type { SiteResultInput, SiteWindow } from '../../../src/toolkit/site/types.ts';
const result = (overrides: Record<string, unknown> = {}) => ({ game: 'GAME-PINGPONG', outcome: 'finish', ...overrides }) as SiteResultInput;

for (const href of ['https://example.com/', 'http://localhost/', 'file:///tmp/index.html', 'https://someone.github.io/ORPHE-CORE-INSOLE.js/', 'https://orphe-oss.github.io/other/', 'https://orphe-oss.github.io.attacker.test/ORPHE-CORE-INSOLE.js/', 'https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js-evil/']) {
  test(`inert load and every disabled API: ${href}`, () => {
    const w = new Window({ url: href }) as unknown as SiteWindow;
    const attempts: string[] = [];
    const fail = (name: string) => () => { attempts.push(name); throw Error(name); };
    Object.defineProperty(w, 'localStorage', { get: fail('storage') });
    w.fetch = fail('fetch'); w.Image = fail('Image') as unknown as typeof Image;
    w.navigator.sendBeacon = fail('beacon'); w.addEventListener = fail('window listener'); w.document.addEventListener = fail('document listener');
    w.document.createElement = fail('create element'); w.document.documentElement.appendChild = fail('insert DOM');
    const api = createSite(w, { page: 'GAME-PINGPONG', site: 'examples' });
    assert.equal(api.enabled, false); api.track('ready'); api.result(result()); api.history(); api.stats(); api.clearHistory();
    api.feedback.open(); api.feedback.hide(); api.feedback.show(); api.feedback.isVisible(); api.ble('attempt');
    api.diagnostics(() => { throw Error('should not be evaluated'); }); api.optOut(true);
    api.configure({ lang: 'en', feedback: { repo: 'Example/project' } }); assert.equal(api.lang, 'en');
    assert.deepEqual(attempts, []);
  });
}
test('only official paths send; exact format, credentials, referrer and redirect policy', () => {
  const b = browser(); assert.equal(b.calls.length, 1);
  const call = b.calls[0]!, url = new URL(call.url);
  assert.equal(url.origin, 'https://kikyu.goatcounter.com'); assert.deepEqual([...url.searchParams.keys()], ['p', 't', 'e', 'ns', 'r', 'rnd']);
  assert.equal(url.searchParams.get('p'), '/examples/game-pingpong'); assert.equal(url.searchParams.get('t'), '/examples/game-pingpong');
  assert.equal(url.searchParams.get('ns'), 'true'); assert.equal(url.searchParams.get('r'), '');
  assert.deepEqual(call.options, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, redirect: 'error' });
  assert.ok(!call.url.includes('private')); assert.ok(!call.url.includes('secret'));
});
test('developer opt-in merges config and uses only own endpoint; enabled:true never inherits destinations', () => {
  const b = browser({ href: 'https://example.com/my-app/?sitekit-debug=1' });
  b.api.configure({ enabled: true, site: 'my-project', page: 'custom-game', analytics: { endpoint: 'https://metrics.example/count' }, feedback: { repo: 'Owner/project', button: 'hidden' } });
  b.api.track('ready'); b.api.result(result({ game: 'custom-game', metrics: { score: 12 } }));
  assert.equal(b.api.enabled, true); assert.equal(b.api.history().length, 1);
  assert.ok(b.calls.every(c => c.url.startsWith('https://metrics.example/count?')));
  b.api.configure({ lang: 'en' }); b.api.feedback.open();
  const scope = b.w.document.querySelector('#orphe-site-kit')!.shadowRoot!;
  assert.match(scope.querySelector<HTMLAnchorElement>('.orphe-sk-primary')!.href, /^https:\/\/github.com\/Owner\/project\/issues\/new/);
  assert.equal(scope.querySelector('.orphe-sk-float'), null);
  const c = browser({ href: 'https://example.com/' }); c.api.configure({ enabled: true }); c.api.track('ready'); c.api.feedback.open();
  assert.equal(c.calls.length, 0); assert.equal(c.w.document.querySelector('#orphe-site-kit')!.shadowRoot!.querySelector<HTMLElement>('.orphe-sk-primary')!.hidden, true);
});
test('queued configuration and opt-out precede the first page view', () => {
  const a = browser({ queue: [['optOut', true], ['track', 'ready']] }); assert.equal(a.calls.length, 0);
  const b = browser({ queue: [['configure', { analytics: { endpoint: 'https://custom.example/count' }, page: 'play' }]] });
  assert.equal(b.calls.length, 1); assert.ok(b.calls[0]!.url.startsWith('https://custom.example/count?')); assert.equal(paths(b)[0], '/examples/play');
  const c = browser({ queue: [['configure', { enabled: false }]] }); assert.equal(c.calls.length, 0); assert.equal(c.data.size, 0);
});
test('stored opt-out, GPC and legacy skipgc stop first request but explicit results still save', () => {
  for (const config of [{ stored: { 'orphe.site.optout': 'true' } }, { gpc: true }, { stored: { skipgc: 't' } }]) {
    const b = browser(config); assert.equal(b.calls.length, 0); assert.equal(b.api.optOut(), true);
    b.api.result(result({ metrics: { score: 42 } })); assert.equal(b.api.history().length, 1); assert.equal(b.calls.length, 0);
  }
  const b = browser({ gpc: true }); assert.equal(b.api.optOut(false), true);
  const c = browser({ stored: { skipgc: 't' } }); assert.equal(c.api.optOut(false), false); assert.equal(c.data.has('skipgc'), false);
  c.api.track('ready'); assert.equal(c.calls.length, 1);
});
test('quota/disabled/malformed storage and hostile values cannot break public methods', () => {
  for (const opts of [{ disabled: true }, { stored: { 'orphe.site.results.v1': '{bad', 'orphe.site.activity.v1': 'null' } }]) {
    const b = browser(opts); b.api.result(result({ metrics: { score: 5 } })); assert.equal(b.api.history().length, 1);
    b.api.optOut(true); assert.equal(b.api.optOut(), true); assert.doesNotThrow(() => b.api.feedback.open());
    assert.doesNotThrow(() => b.api.track({ get bad() { throw Error('bad'); } } as unknown as string));
    assert.doesNotThrow(() => b.api.result({ get metrics() { throw Error('bad'); } } as unknown as SiteResultInput));
  }
});
test('queue drains, history caps and privacy updates across tabs', () => {
  const b = browser({ queue: [['track', 'ready'], ['result', result({ game: 'A', metrics: { score: 1 } })]] });
  assert.equal(b.api.history('a').length, 1); for (let i = 0; i < 70; i++) b.api.result(result({ game: 'A', metrics: { score: i } }));
  assert.equal(b.api.history('A').length, 50); assert.equal(b.api.history('A')[0]!.metrics.score, 69); assert.ok(b.api.debug.hits.length <= 60);
  b.data.set('orphe.site.optout', 'true'); b.w.dispatchEvent(new b.w.StorageEvent('storage', { key: 'orphe.site.optout' })); assert.equal(b.api.optOut(), true);
  b.data.set('orphe.site.activity.v1', 'null'); assert.doesNotThrow(() => b.w.dispatchEvent(new b.w.StorageEvent('storage', { key: 'orphe.site.activity.v1' })));
});
test('error observers neither cancel events nor retain raw text; stats and clear remain compatible', () => {
  const b = browser(), event = new b.w.ErrorEvent('error', { cancelable: true, message: 'private error', filename: '/Users/private/path', error: new TypeError('private error') });
  b.w.dispatchEvent(event); assert.equal(event.defaultPrevented, false);
  b.api.result(result({ outcome: 'win', metrics: { score: 12, durationS: 30 } })); const stats = b.api.stats();
  assert.equal(stats.games[0]!.plays, 1); assert.equal(stats.games[0]!.histograms.score!['10-lt-20'], 1);
  assert.ok(!JSON.stringify(b.api.debug).includes('private')); assert.equal(b.api.clearHistory(), true); assert.equal(b.api.history().length, 0); assert.equal(b.api.stats().pages.length, 0);
});
test('quota errors retain new results even with old persisted history', () => {
  const b = browser({ stored: { 'orphe.site.results.v1': JSON.stringify([result({ game: 'old', at: 1 })]) } });
  b.w.localStorage.setItem = () => { throw Error('quota'); };
  b.api.result(result({ game: 'new', metrics: { score: 12 } })); assert.equal(b.api.history().length, 2); assert.equal(b.api.history()[0]!.game, 'new');
  assert.equal(b.api.clearHistory(), false); assert.equal(b.api.history().length, 0);
});
test('R05 arbitrary slugs/domains/custom edges never reach network', () => {
  const b = browser({ config: { page: 'private-person', site: 'private-person' } });
  b.api.track('private-person'); b.api.result(result({ game: 'private-person', metrics: { score: 12, 'private-person': 23 }, buckets: { score: [0, 12.3456789, 20] } }));
  const a = b.w.document.createElement('a'); a.href = 'https://private-person.example/a?email=secret'; b.w.document.body.appendChild(a); a.dispatchEvent(new b.w.MouseEvent('click', { bubbles: true }));
  const urls = JSON.stringify(b.calls); assert.ok(!urls.includes('private-person')); assert.ok(!urls.includes('3456789')); assert.ok(urls.includes('10-lt-20')); assert.ok(urls.includes('custom')); assert.equal(paths(b).at(-1), 'out/other/other');
});
test('R09 SDK full path identity works with CDN bundles and locale paths', () => {
  for (const [path, page, lang] of [['index.html', 'sdk-home', 'ja'], ['en/index.html', 'sdk-home', 'en'], ['en/docs/guide/index.html', 'sdk-docs-guide', 'en'], ['docs/guide.html', 'sdk-docs-guide', 'ja']]) {
    const b = browser({ href: 'https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js/' + path }); assert.equal(b.api.page, page); assert.equal(b.api.lang, lang);
  }
  const b = browser({ config: { lang: 'en', page: 'start', site: 'sdk' } }); assert.equal(b.api.lang, 'en'); assert.equal(b.api.page, 'sdk-start');
});
test('explicit BLE notifications preserve rapid occurrences and bound error names', () => {
  const b = browser();
  for (let i = 0; i < 2; i++) { b.api.result(result({ metrics: { score: 2 } })); b.api.ble('attempt'); b.api.ble('ok'); }
  for (const p of ['result/game-pingpong/finish', 'ble/game-pingpong/attempt', 'ble/game-pingpong/ok']) assert.equal(paths(b).filter(path => path === p).length, 2);
  b.api.ble('cancel'); b.api.ble('fail', { error: 'NetworkError' }); b.api.ble('fail', { error: 'private-device' }); b.api.ble('unsupported'); b.api.ble('unsupported');
  assert.ok(paths(b).includes('ble/game-pingpong/fail/networkerror')); assert.ok(paths(b).includes('ble/game-pingpong/fail/error'));
  assert.equal(paths(b).filter(p => p?.endsWith('/unsupported')).length, 1); assert.ok(!JSON.stringify(b.calls).includes('private-device'));
});
test('R00/R01 replacement: no Bluetooth access, wrapper, observer or activation listener', () => {
  const w = new Window({ url: 'https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js/' }) as unknown as SiteWindow;
  let reads = 0; Object.defineProperty(w.navigator, 'bluetooth', { get() { reads++; throw Error('do not inspect'); } });
  w.fetch = (() => Promise.resolve(new Response())) as typeof fetch;
  const api = createSite(w); api.ble('unsupported'); assert.equal(reads, 0);
});
test('disable detaches module listeners/UI, reenable does not double-count the view', () => {
  const b = browser(); b.api.feedback.open(); assert.ok(b.w.document.querySelector('#orphe-site-kit'));
  b.api.configure({ enabled: false }); const count = b.calls.length, data = JSON.stringify([...b.data]);
  b.api.track('ready'); b.api.result(result()); b.w.dispatchEvent(new b.w.ErrorEvent('error')); b.api.feedback.open();
  assert.equal(b.calls.length, count); assert.equal(JSON.stringify([...b.data]), data); assert.equal(b.w.document.querySelector('#orphe-site-kit'), null);
  b.api.configure({ enabled: true }); assert.equal(paths(b).filter(p => p?.startsWith('/examples/')).length, 1);
});
test('analytics:false, results:false and invalid destinations are independent', () => {
  const b = browser({ config: { analytics: false, results: false, feedback: false } }); b.api.result(result()); b.api.feedback.open();
  assert.equal(b.calls.length, 0); assert.equal(b.api.history().length, 0); assert.equal(b.w.document.querySelector('#orphe-site-kit'), null);
  for (const endpoint of ['javascript:alert(1)', 'https://user:pass@metrics.example/count', 'https://metrics.example/count?private=1', 'http://metrics.example/count']) {
    const c = browser({ config: { analytics: { endpoint } } }); c.api.track('ready'); assert.equal(c.calls.length, 0);
  }
});
test('synchronous fetch throw and rejected promise are contained', async () => {
  const b = browser(); b.w.fetch = () => { throw Error('fetch'); }; assert.doesNotThrow(() => b.api.track('ready'));
  b.w.fetch = () => Promise.reject(Error('rejected')); b.api.track('start'); await Promise.resolve(); await Promise.resolve();
});

test('later configure calls cannot reset the per-load 60-hit limit', () => {
  const b = browser();
  for (let i = 0; i < 80; i++) {
    b.api.result(result()); b.api.configure({ enabled: false }); b.api.configure({ enabled: true, feedback: false });
  }
  assert.equal(b.calls.length, 60); assert.equal(b.api.history().length, 50);
});

test('feedback.hide()/show() also covers a registered toolkit header button without collapsing its row', () => {
  const b = browser(); b.ready();
  const button = b.w.document.createElement('button') as unknown as HTMLButtonElement;
  b.w.document.body.appendChild(button as unknown as Node);
  b.api.feedback.registerButton!(button);
  assert.equal(button.hidden, false); assert.equal(button.style.visibility, '');
  b.api.feedback.hide();
  // Still laid out (hidden stays false), only invisible: the header must not jump when play starts.
  assert.equal(button.hidden, false); assert.equal(button.style.visibility, 'hidden');
  b.api.feedback.show();
  assert.equal(button.style.visibility, '');
});
test('a disconnect only updates the report diagnostics and is never sent', () => {
  const b = browser(); b.ready();
  b.api.ble('attempt'); b.api.ble('ok');
  const sent = b.calls.length;
  b.api.ble('disconnect');
  assert.equal(b.calls.length, sent);
  assert.ok(!paths(b).some(p => p?.includes('disconnect')));
  b.api.feedback.open();
  const text = b.w.document.querySelector('#orphe-site-kit')!.shadowRoot!.querySelector<HTMLTextAreaElement>('#orphe-sk-context')!.value;
  assert.match(text, /bluetooth request: disconnected/);
});
test('chooser and timeout failures keep their fixed names', () => {
  const b = browser();
  b.api.ble('fail', { error: 'NotFoundError' }); b.api.ble('fail', { error: 'TimeoutError' });
  assert.ok(paths(b).includes('ble/game-pingpong/fail/notfounderror')); assert.ok(paths(b).includes('ble/game-pingpong/fail/timeouterror'));
});
test('SDK site click labels are counted by name, any other name as custom', () => {
  const b = browser({ config: { site: 'sdk', page: 'start' } }), before = b.calls.length;
  b.api.track('start-connect'); b.api.track('door'); b.api.track('made-up-label');
  assert.deepEqual(paths(b).slice(before), ['ev/sdk-start/start-connect', 'ev/sdk-start/door', 'ev/sdk-start/custom']);
});
test('examples site labels and result keys are counted by name; unknown result keys stay local', () => {
  const b = browser({ config: { page: 'game-pingpong' } }), before = b.calls.length;
  b.api.track('gallery-open'); b.api.track('play-course-select'); b.api.track('measure-done');
  b.api.result(result({ game: 'game-pingpong', metrics: { p1Score: 12, reactionMs: 240, madeUpKey: 3 } }));
  const sent = paths(b).slice(before);
  assert.deepEqual(sent.filter(p => p?.startsWith('ev/')), ['ev/game-pingpong/gallery-open', 'ev/game-pingpong/play-course-select', 'ev/game-pingpong/measure-done']);
  assert.ok(sent.some(p => p?.startsWith('result/game-pingpong/p1score/'))); assert.ok(sent.some(p => p?.startsWith('result/game-pingpong/reactionms/')));
  assert.ok(!sent.some(p => /madeupkey/i.test(p || ''))); assert.equal(b.api.history()[0]!.metrics.madeUpKey, 3);
});
