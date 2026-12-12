import test from 'node:test';
import assert from 'node:assert/strict';
import { bucket, path, limiter, language, safeProps, validateResult, capHistory, issueURL, countURL, aggregate, publicPage } from '../../../src/toolkit/site/logic.ts';
test('buckets have stable half-open edges including fractional/negative/large values', () => {
  assert.equal(bucket(12), '10-lt-20'); assert.equal(bucket(19.999), '10-lt-20'); assert.equal(bucket(20), '20-lt-50');
  assert.equal(bucket(-1), 'lt-0'); assert.equal(bucket(.5), '0-lt-1'); assert.equal(bucket(1e9), '1000000-plus');
  assert.equal(bucket(NaN), null); assert.equal(bucket(Infinity), null); assert.equal(bucket('12'), null);
  assert.equal(bucket(10, [0, 10, 20, 50, 100]), '10-lt-20'); assert.equal(bucket(100, [0, 10, 100]), '100-plus');
  assert.equal(bucket(.1, [-1, .2, 1]), 'neg1-lt-0p2'); assert.equal(bucket(12, [20, 10]), bucket(12));
});
test('paths are lower case, strict, bounded, and never interpolate free text', () => {
  assert.equal(path('result', 'GAME-PINGPONG', 'score', '10-lt-20'), 'result/game-pingpong/score/10-lt-20');
  assert.equal(path('out', 'gallery', 'github.com'), 'out/gallery/github.com');
  assert.equal(path('ble', 'X', 'unsupported'), 'ble/x/unsupported');
  assert.equal(path('err', 'X'), 'err/x');
  for (const invalid of ['a/b', '私の名前', 'a?token=x', 'constructor', 'x'.repeat(65)]) assert.equal(path('ev', 'page', invalid), null);
  assert.equal(path('door', 'x', 'custom'), null); assert.equal(path('out', 'x', 'host/path'), null);
});
test('rate limit allows at most 60 and one identical path each second', () => {
  const accept = limiter(60); assert.equal(accept('a', 0), true); assert.equal(accept('a', 999), false); assert.equal(accept('a', 1000), true);
  for (let i = 0; i < 58; i++) assert.equal(accept(`p${i}`, 1000), true);
  assert.equal(accept('other', 10000), false);
});
test('language chooses explicit query, page setting, gallery choice, HTML, Japanese', () => {
  assert.equal(language('en', 'ja', 'ja', 'ja'), 'en'); assert.equal(language(null, 'en', 'ja', 'ja'), 'en');
  assert.equal(language(null, '', 'ja', 'en'), 'en'); assert.equal(language('', '', 'en-US', ''), 'en'); assert.equal(language('', '', 'fr', ''), 'ja');
});
test('result validation strips identity-like metrics, retains numbers and caps payload', () => {
  const r = validateResult({ game: 'GAME-PINGPONG', outcome: 'win', mode: '2p', metrics: { score: 12, durationS: 63.2, serial: 123, deviceId: 3, name: 4, bad: Infinity, text: 'secret' } }, 'x', 1)!;
  assert.deepEqual(r.metrics, { score: 12, durationS: 63.2 }); assert.equal(r.buckets.score, '10-lt-20'); assert.equal(r.mode, '2p');
  assert.equal(validateResult({ outcome: 'unknown' }, 'x', 1), null);
  assert.equal(validateResult({ game: 'private/path' }, 'x', 1), null);
  assert.equal(Object.keys(validateResult({ metrics: Object.fromEntries(Array.from({ length: 50 }, (_, i) => [`n${i}`, i])) }, 'x', 1)!.metrics).length, 12);
});
test('history validation caps per game and total, preserving recent custom buckets', () => {
  const input = Array.from({ length: 700 }, (_, i) => ({ game: `g${i % 6}`, outcome: 'finish', at: 1000 - i, metrics: { score: 3 }, buckets: { score: '0-lt-5' } }));
  const h = capHistory(input, 50, 250);
  assert.equal(h.length, 250); assert.equal(h[0]!.at, 1000); assert.equal(h[0]!.buckets.score, '0-lt-5');
  for (let i = 0; i < 6; i++) assert.ok(h.filter(r => r.game === `g${i}`).length <= 50);
  assert.deepEqual(capHistory([null, { game: 'x', at: 'bad' }], 50, 500), []);
});
test('issue URLs bound encoded length, preserve Unicode and select repo', () => {
  const short = issueURL('sdk', '質問', 'Hello'); assert.ok(short.url.includes('/ORPHE-CORE-INSOLE.js/issues/new?')); assert.equal(short.truncated, false);
  const long = issueURL('examples', '要望', '歩容と👟'.repeat(4000));
  assert.ok(long.url.length <= 2000); assert.equal(long.truncated, true); assert.match(new URL(long.url).searchParams.get('body')!, /Report shortened/);
  assert.doesNotThrow(() => issueURL('examples', 'a'.repeat(99) + '👟', '\ud800'.repeat(500)));
});
test('diagnostic props only retain small numeric/boolean values with no identity keys', () => {
  assert.deepEqual(safeProps({ step: 3, ready: true, name: 12, email: 'private', text: 'free text', nested: { x: 1 }, bad: Infinity }), { step: 3, ready: true });
  assert.equal(Object.keys(safeProps(Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`n${i}`, i])))).length, 8);
});

test('R13 history is newest first even when persisted data is out of order', () => {
  const result = capHistory([1, 3, 2].map(at => ({ game: 'a', at, metrics: {} })), 2, 500);
  assert.deepEqual(result.map(r => r.at), [3, 2]);
});
test('R04 exact GoatCounter pixel format contains only fixed path/title and approved flags', () => {
  assert.equal(countURL('/examples/game-pingpong', false, 'review'), 'https://kikyu.goatcounter.com/count?p=%2Fexamples%2Fgame-pingpong&t=%2Fexamples%2Fgame-pingpong&e=false&ns=true&r=&rnd=review');
  assert.equal(countURL('result/game-pingpong/score/10-lt-20', true, 'review'), 'https://kikyu.goatcounter.com/count?p=result%2Fgame-pingpong%2Fscore%2F10-lt-20&t=result%2Fgame-pingpong%2Fscore%2F10-lt-20&e=true&ns=true&r=&rnd=review');
});

test('aggregation counts outcomes separately from metrics and computes connection rates', () => {
  const rows = [
    { path: '/examples/gallery', count: 40 }, { path: 'ble/game-pingpong/attempt', count: 10 },
    { path: 'ble/game-pingpong/ok', count: 6 }, { path: 'feedback/game-pingpong/open', count: 2 },
    { path: 'err/game-pingpong', count: 1 }, { path: 'result/game-pingpong/win', count: 4 },
    { path: 'result/game-pingpong/lose', count: 2 }, { path: 'result/game-pingpong/score/10-lt-20', count: 5 },
    { path: 'result/game-pingpong/score/20-lt-50', count: 1 }, { path: '/sdk/sdk-start', count: 2 },
  ];
  const stats = aggregate(rows), page = stats.pages.find(p => p.page === 'game-pingpong')!;
  assert.equal(page.connectionRate, .6); assert.equal(page.feedback, 2); assert.equal(page.errors, 1);
  assert.equal(stats.games[0]!.plays, 6); assert.equal(stats.games[0]!.outcomes.lose, 2);
  assert.deepEqual(stats.games[0]!.histograms.score, { '10-lt-20': 5, '20-lt-50': 1 });
  assert.equal(stats.pages.find(p => p.page === 'gallery')!.views, 40);
  assert.equal(stats.pages.find(p => p.page === 'sdk-start')!.connectionRate, null);
});

import { readFileSync } from 'node:fs';
import { VERSION } from '../../../src/toolkit/site/constants.ts';
test('diagnostic SDK version matches the release manifest', () => {
  assert.equal(VERSION, JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8')).version);
});
test('sub-pages of an example are counted under their own id, unknown ids under other', () => {
  for (const id of ['asset-kit', 'asset-kit-lineup', 'asset-kit-starters-sprint', 'asset-kit-starters-gym-jump', 'asset-kit-starters-future-step', 'music-shoe', 'music-shoe-lab']) assert.equal(publicPage(id), id);
  assert.equal(publicPage('lineup-html'), 'other'); assert.equal(publicPage('sdk-unlisted'), 'sdk-other');
});
