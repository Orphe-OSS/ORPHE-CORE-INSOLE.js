import test from 'node:test';
import assert from 'node:assert/strict';
import { browser } from './helpers.ts';
import { diagnosticLines } from '../../../src/toolkit/site/diagnostics.ts';
const scope = (b: ReturnType<typeof browser>) => b.w.document.querySelector('#orphe-site-kit')!.shadowRoot!;

test('R03 hidden by default, explicitly shown, suppressed by config and toolkit header', () => {
  const b = browser(); b.ready();
  assert.equal(scope(b).querySelector<HTMLButtonElement>('.orphe-sk-float')!.hidden, true);
  b.api.feedback.show(); assert.equal(scope(b).querySelector<HTMLButtonElement>('.orphe-sk-float')!.hidden, false);
  const header = b.w.document.createElement('button'); b.w.document.body.appendChild(header); b.api.feedback.registerButton?.(header);
  assert.equal(scope(b).querySelector('.orphe-sk-float'), null);
  b.api.configure({ feedback: { button: 'hidden' } }); assert.equal(header.hidden, true); assert.equal(b.api.feedback.buttonVisible, false);
  b.api.feedback.show(); assert.equal(scope(b).querySelector('.orphe-sk-float'), null);
  b.api.feedback.open(); assert.equal(scope(b).querySelector<HTMLDialogElement>('dialog')!.open, true);
});
test('R03 fullscreen, pointer lock, Bootstrap modal keep the float out of play', () => {
  const b = browser(); b.ready(); b.api.feedback.show();
  const modal = b.w.document.createElement('div'); modal.className = 'modal show'; b.w.document.body.appendChild(modal);
  b.w.document.dispatchEvent(new b.w.Event('shown.bs.modal')); assert.equal(scope(b).querySelector<HTMLButtonElement>('.orphe-sk-float')!.hidden, true);
  b.api.feedback.open(); assert.equal(scope(b).querySelector<HTMLDialogElement>('dialog')!.open, false);
  modal.remove(); Object.defineProperty(b.w.document, 'pointerLockElement', { configurable: true, value: b.w.document.body });
  b.api.feedback.show(); assert.equal(scope(b).querySelector<HTMLButtonElement>('.orphe-sk-float')!.hidden, true);
  b.api.feedback.open(); assert.equal(scope(b).querySelector<HTMLDialogElement>('dialog')!.open, false);
});
test('R06 diagnostics are allowlisted and do not include raw names, errors, paths or props', () => {
  const b = browser();
  b.api.diagnostics(() => ({ toolkit: 'core', profile: 'core', mode: 'SENSOR_VALUES', connected: true, firmware: 'PRIVATE_BUILD_ID-1-0001-20261005-01', name: 'PRIVATE_DEVICE', serial: 'SECRET', sdkVersion: '0.6.0' }));
  b.api.diagnostics(() => { throw Error('PRIVATE_ERROR'); });
  b.api.track('ready', { score: 123456, name: 'PRIVATE_NAME' });
  b.api.feedback.open();
  const text = scope(b).querySelector<HTMLTextAreaElement>('#orphe-sk-context')!.value;
  assert.match(text, /SDK version: 0.6.0/); assert.match(text, /firmware: 1-0001-20261005-01/); assert.match(text, /toolkit: core/);
  assert.ok(!/PRIVATE|SECRET|123456/.test(text));
  assert.deepEqual(diagnosticLines([() => ({ firmware: 'PRIVATE-1-0001-20261005-01', connected: false, arbitrary: 'x' })]), ['connected: false']);
});
test('R08 English dialog has accessible name and copy-only explanation; payload is text', () => {
  const b = browser({ config: { lang: 'en' } }); b.api.feedback.open({ kind: 'request' });
  const root = scope(b), dialog = root.querySelector<HTMLDialogElement>('dialog')!;
  assert.equal(dialog.getAttribute('aria-labelledby'), 'orphe-sk-title'); assert.equal(root.querySelector('#orphe-sk-root')!.getAttribute('lang'), 'en');
  assert.match(root.textContent!, /Copying does not send it/);
  const message = root.querySelector<HTMLTextAreaElement>('#orphe-sk-message')!;
  message.value = '<img src=x onerror=alert(1)>👟'.repeat(800); message.dispatchEvent(new b.w.Event('input'));
  assert.equal(root.querySelectorAll('img').length, 0); assert.ok(root.querySelector<HTMLAnchorElement>('.orphe-sk-primary')!.href.length <= 2000);
});
test('R08 clipboard synchronous failure and delayed rejection never steal focus after close', async () => {
  const b = browser(); b.api.feedback.open();
  Object.defineProperty(b.w.navigator, 'clipboard', { configurable: true, value: { writeText() { throw Error('denied'); } } });
  scope(b).querySelector<HTMLButtonElement>('.orphe-sk-actions button')!.click(); assert.ok(scope(b).querySelector('#orphe-sk-copy'));
  scope(b).querySelector<HTMLButtonElement>('.orphe-sk-head button')!.click();
  let reject!: (reason: Error) => void;
  Object.defineProperty(b.w.navigator, 'clipboard', { configurable: true, value: { writeText: () => new Promise((_resolve, r) => { reject = r; }) } });
  const before = b.w.document.createElement('button'); before.id = 'before'; b.w.document.body.appendChild(before); before.focus();
  b.api.feedback.open(); scope(b).querySelector<HTMLButtonElement>('.orphe-sk-actions button')!.click(); scope(b).querySelector<HTMLButtonElement>('.orphe-sk-head button')!.click();
  reject(Error('delayed')); await Promise.resolve(); await Promise.resolve();
  assert.equal(b.w.document.activeElement, before); assert.equal(scope(b).querySelector('#orphe-sk-copy'), null);
});
test('explicit feedback POST uses own endpoint and rechecks privacy at click', async () => {
  const b = browser({ href: 'https://example.com/', config: { enabled: true, analytics: false, feedback: { endpoint: 'https://reports.example/receive', formUrl: 'https://reports.example/form?report={report}' } } });
  b.api.feedback.open();
  const actions = scope(b).querySelector('.orphe-sk-actions')!, buttons = actions.querySelectorAll<HTMLButtonElement>('button');
  assert.equal(b.calls.length, 0); buttons[buttons.length - 1]!.click();
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  assert.equal(b.calls.length, 1); assert.equal(b.calls[0]!.url, 'https://reports.example/receive');
  assert.equal(b.calls[0]!.options!.credentials, 'omit'); assert.equal(b.calls[0]!.options!.referrerPolicy, 'no-referrer'); assert.equal(b.calls[0]!.options!.redirect, 'error');
  b.api.optOut(true); buttons[buttons.length - 1]!.disabled = false; buttons[buttons.length - 1]!.click(); await Promise.resolve(); assert.equal(b.calls.length, 1);
});

test('a privacy change between explicit send and its microtask cancels the POST', async () => {
  const b = browser({ config: { analytics: false, feedback: { endpoint: 'https://reports.example/receive' } } });
  b.api.feedback.open();
  const buttons = scope(b).querySelectorAll<HTMLButtonElement>('.orphe-sk-actions button');
  buttons[buttons.length - 1]!.click(); b.api.optOut(true);
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  assert.equal(b.calls.length, 0);
});

test('an accidentally async diagnostics provider cannot create an unhandled rejection', async () => {
  const b = browser();
  b.api.diagnostics((() => Promise.reject(Error('private provider error'))) as unknown as () => Record<string, string>);
  b.api.feedback.open(); await Promise.resolve(); await Promise.resolve();
  assert.ok(!scope(b).querySelector<HTMLTextAreaElement>('#orphe-sk-context')!.value.includes('private provider error'));
});
test('diagnostics keep one line per provider so two sensor slots stay distinguishable', () => {
  const lines = diagnosticLines([
    () => ({ toolkit: 'core', slot: 0, profile: 'core', connected: true, mode: 'SENSOR_VALUES', firmware: 'BUILD-1-0001-20261005-01' }),
    () => ({ toolkit: 'core', slot: 1, profile: 'core', connected: false, mode: 'SENSOR_VALUES', firmware: 'BUILD-1-0001-20261005-01' }),
    () => ({ toolkit: 'insole', slot: 0, profile: 'realtime-full-step', connected: true, mode: 'realtime-4', firmware: '' }),
    () => ({ toolkit: 'insole', slot: 99, profile: 'my secret profile', connected: true, mode: 'fifo-9' }),
  ]);
  assert.deepEqual(lines, [
    'toolkit: core · slot: 0 · connected: true · profile: core · mode: SENSOR_VALUES · firmware: 1-0001-20261005-01',
    'toolkit: core · slot: 1 · connected: false · profile: core · mode: SENSOR_VALUES',
    'toolkit: insole · slot: 0 · connected: true · profile: realtime-full-step · mode: realtime-4',
    'toolkit: insole · connected: true',
  ]);
});
test('a toolkit header button the page has hidden does not suppress the floating button', () => {
  const b = browser(); b.ready(); b.api.feedback.show();
  const header = b.w.document.createElement('button'); b.w.document.body.appendChild(header);
  // display: none on an ancestor: connected, but no box.
  (header as unknown as { getClientRects: () => unknown[] }).getClientRects = () => [];
  b.api.feedback.registerButton?.(header);
  assert.equal(scope(b).querySelector<HTMLButtonElement>('.orphe-sk-float')!.hidden, false);
  (header as unknown as { getClientRects: () => unknown[] }).getClientRects = () => [{}];
  b.w.dispatchEvent(new b.w.Event('resize')); assert.equal(scope(b).querySelector('.orphe-sk-float'), null);
});
test('the floating button follows a header button whose container is shown or hidden after load', () => {
  const b = browser(); b.ready(); b.api.feedback.show();
  const observed: Element[] = []; let changed = () => {};
  (b.w as unknown as { ResizeObserver: unknown }).ResizeObserver = class { constructor(fn: () => void) { changed = fn; } observe(el: Element) { observed.push(el); } disconnect() {} };
  const header = b.w.document.createElement('button'); b.w.document.body.appendChild(header);
  const box = header as unknown as { getClientRects: () => unknown[] };
  box.getClientRects = () => []; b.api.feedback.registerButton?.(header);
  assert.deepEqual(observed, [header]); assert.equal(scope(b).querySelector<HTMLButtonElement>('.orphe-sk-float')!.hidden, false);
  box.getClientRects = () => [{}]; changed(); assert.equal(scope(b).querySelector('.orphe-sk-float'), null);
  box.getClientRects = () => []; changed(); assert.equal(scope(b).querySelector<HTMLButtonElement>('.orphe-sk-float')!.hidden, false);
});
