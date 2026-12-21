/**
 * CoreCompanionToolkit: INSOLE ページに同居する ORPHE CORE 1 台の接続 GUI。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OrpheCoreInsole } from '../../src/device/orphe-core-insole.ts';
import { coreProfile } from '../../src/profiles/core.ts';
import { ORPHE_UUID } from '../../src/protocol/uuids.ts';
import {
  buildCoreCompanionToolkit,
  changeCoreCompanionNotification,
  isOrpheCoreSdkLoaded,
  orpheCore,
  setOrpheCore,
  toggleCoreCompanion,
} from '../../src/toolkit/core-companion-toolkit.ts';
import { installDom } from '../helpers/dom.ts';
import { MemoryStorage, MockBluetooth } from '../helpers/mock-bluetooth.ts';
import { mockCoreDevice } from '../helpers/core-device.ts';

installDom();

function setup(options: Parameters<typeof buildCoreCompanionToolkit>[2] = {}) {
  document.body.innerHTML = '<div id="toolkit"></div>';
  const bluetooth = new MockBluetooth();
  const core = new OrpheCoreInsole({
    profile: coreProfile({ namePrefix: 'CR-', settleMs: 0, timeSyncSamples: 1 }),
    id: 0,
    bluetooth,
    storage: new MemoryStorage(),
    wait: async () => {},
    events: { onError: () => {} },
  });
  setOrpheCore(core);
  buildCoreCompanionToolkit(document.getElementById('toolkit')!, 'CORE', options);
  const input = document.getElementById('switch_core0') as HTMLInputElement;
  const ui = document.getElementById('ui_core0')!;
  return { core, bluetooth, input, ui };
}

test('CORE の SDK は常に使える', () => {
  assert.equal(isOrpheCoreSdkLoaded(), true);
});

test('トグル ON で指定の通知・レンジで接続し、OFF で切断する。通知の変更は次回接続で使う', async () => {
  const { core, bluetooth, input, ui } = setup({ notification: 'SENSOR_VALUES', range: { acc: 8, gyro: 1000 } });
  assert.equal(orpheCore, core);
  const first = mockCoreDevice();
  bluetooth.chooserQueue.push(first.device);

  input.checked = true;
  await toggleCoreCompanion(input);
  assert.equal(core.isConnected(), true);
  assert.equal(core.lastBeginType, 'SENSOR_VALUES');
  assert.equal(ui.style.visibility, 'visible');
  const written = first.deviceInfo.written[0]!;
  assert.deepEqual([written[7], written[8]], [2, 2], 'range は index に変換して書き込む');

  input.checked = false;
  await toggleCoreCompanion(input);
  assert.equal(core.isConnected(), false);
  assert.equal(ui.style.visibility, 'hidden');

  changeCoreCompanionNotification({ value: 'STEP_ANALYSIS' });
  const second = mockCoreDevice();
  bluetooth.chooserQueue.push(second.device);
  input.checked = true;
  await toggleCoreCompanion(input);
  assert.equal(core.lastBeginType, 'STEP_ANALYSIS');
  assert.equal(bluetooth.requestDeviceCalls.length, 2, '毎回 chooser を出す');
  core.stop();
});

test('chooser は既定で CR- の名前でも拾い、chooserNamePrefix で差し替えられる', async () => {
  const { bluetooth, input } = setup();
  input.checked = true;
  await toggleCoreCompanion(input);
  assert.deepEqual(bluetooth.requestDeviceCalls[0]?.filters, [
    { namePrefix: 'CR-' },
    { services: [ORPHE_UUID.INFORMATION_SERVICE] },
  ]);

  buildCoreCompanionToolkit(document.getElementById('toolkit')!, 'CORE', { chooserNamePrefix: 'ORPHE' });
  input.checked = true;
  await toggleCoreCompanion(input);
  assert.deepEqual(bluetooth.requestDeviceCalls[1]?.filters?.[0], { namePrefix: 'ORPHE' });
});

test('header 50 の 104 バイト版パケットも受け取る', async () => {
  const { core, bluetooth, input } = setup({ notification: 'SENSOR_VALUES' });
  const { device, sensor } = mockCoreDevice();
  bluetooth.chooserQueue.push(device);
  input.checked = true;
  await toggleCoreCompanion(input);

  let accs = 0;
  core.on('acc', () => { accs++; });
  const packet = new DataView(new ArrayBuffer(104));
  packet.setUint8(0, 50);
  packet.setUint16(1, 1);
  sensor.emit(packet);
  assert.equal(accs, 4, '1 パケット 4 フレーム');
  core.stop();
});

test('begin() が終わらなければ connectTimeoutMs でトグルを戻す', async () => {
  const { core, input, ui } = setup({ connectTimeoutMs: 50 });
  core.begin = () => new Promise(() => {});
  const warn = console.warn;
  console.warn = () => {};
  try {
    input.checked = true;
    await toggleCoreCompanion(input);
  } finally {
    console.warn = warn;
  }
  assert.equal(input.checked, false);
  assert.equal(ui.style.visibility, 'hidden');
});

import { site } from '../../src/toolkit/site/index.ts';
import type { TestContext } from 'node:test';

function fakeSite(t: TestContext, enabled = true, buttonVisible = true) {
  const hits: Array<{ status: string; error?: string }> = [];
  const providers: Array<() => Record<string, string | number | boolean>> = [];
  const enabledDescriptor = Object.getOwnPropertyDescriptor(site, 'enabled')!;
  Object.defineProperty(site, 'enabled', { configurable: true, value: enabled });
  const feedback = site.feedback as typeof site.feedback & { buttonVisible?: boolean; registerButton?: (button: HTMLButtonElement) => void };
  const visibleDescriptor = Object.getOwnPropertyDescriptor(feedback, 'buttonVisible');
  Object.defineProperty(feedback, 'buttonVisible', { configurable: true, value: buttonVisible });
  t.after(() => {
    Object.defineProperty(site, 'enabled', enabledDescriptor);
    if (visibleDescriptor) Object.defineProperty(feedback, 'buttonVisible', visibleDescriptor);
    else delete feedback.buttonVisible;
  });
  t.mock.method(site, 'ble', (status: string, detail?: { error?: string }) => { hits.push({ status, ...detail }); });
  t.mock.method(site, 'diagnostics', (provider: () => Record<string, string | number | boolean>) => { providers.push(provider); });
  if (feedback.registerButton) t.mock.method(feedback as { registerButton: (button: HTMLButtonElement) => void }, 'registerButton', () => {});
  return { hits, providers };
}

// Inline fixture captured from unmodified v0.5.0 build functions at 8b1c943b657ce4ea78a0d194a96cbb5688932e70.
const V050_DOM = "<div id=\"toolkit\"><div class=\"form-check form-switch d-flex\" id=\"core_toolkit0\"><input class=\"form-check-input position-relative\" type=\"checkbox\" role=\"switch\" id=\"switch_core0\"><label class=\"form-check-label ms-1\">Reference</label><span class=\"\" id=\"ui_core0\" style=\"visibility: hidden;\"><span class=\"text-muted ms-1\" id=\"icon_bluetooth_core0\"><i class=\"bi bi-activity position-relative\">\n        <span class=\"position-absolute top-0 start-50 translate-middle badge text-muted\" style=\"font-size:0.2em;\" id=\"freq_core0\">\n        </span>\n      </i></span><span class=\"text-muted ms-1\" id=\"icon_battery_core0\"><i class=\"bi bi-battery\"></i></span><span class=\"text-muted ms-1\" id=\"icon_led_core0\" title=\"toggle LED\"><i class=\"bi bi-lightbulb\"></i></span><span class=\"text-muted ms-1\" id=\"icon_settings_core0\" title=\"settings for ORPHE CORE\" data-bs-toggle=\"modal\" data-bs-target=\"#settings_modal_core0\"><i class=\"bi bi-gear\"></i></span><div class=\"modal fade\" id=\"settings_modal_core0\" tabindex=\"-1\" aria-hidden=\"true\"><div class=\"modal-dialog text-dark\"><div class=\"modal-content\"><div class=\"modal-header\"><h5 class=\"modal-title\"><i class=\"bi bi-gear\"></i> ORPHE CORE Settings</h5>\n        <button type=\"button\" class=\"btn-close\" data-bs-dismiss=\"modal\" aria-label=\"Close\"></button></div><div class=\"modal-body\"><div class=\"form-floating mt-2\">\n    <select class=\"form-select text-black\" id=\"select_core_notification0\" onchange=\"changeCoreCompanionNotification(this);\">\n      <option value=\"STEP_ANALYSIS\">STEP_ANALYSIS (gait/stride, ~30Hz)</option>\n      <option value=\"SENSOR_VALUES\">SENSOR_VALUES (acc/gyro/quat, 50-200Hz)</option>\n      <option value=\"STEP_ANALYSIS_AND_SENSOR_VALUES\">STEP_ANALYSIS + SENSOR_VALUES</option>\n    </select>\n    <label for=\"select_core_notification0\" class=\"small\">Notification Type (次回接続時に反映)</label>\n  </div>\n  <div class=\"row mt-3 small text-muted\">\n    <div class=\"col-6\">Accelerometer Range: <span id=\"info_core_acc_range0\">-</span> g</div>\n    <div class=\"col-6\">Gyroscope Range: <span id=\"info_core_gyro_range0\">-</span> °/s</div>\n  </div>\n  <div class=\"d-grid gap-2 col-10 mx-auto mt-4\">\n    <button class=\"btn btn-secondary\" type=\"button\" onclick=\"resetCoreCompanionAttitude();\">Reset Attitude</button>\n    <button class=\"btn btn-warning text-white\" type=\"button\" onclick=\"resetCoreCompanionAnalysisLogs();\">Reset\n      Analysis Logs</button>\n  </div></div></div></div></div></span></div></div>";

test('site disabled: rendered DOM is byte-identical to v0.5.0', t => {
  fakeSite(t, false);
  document.body.innerHTML = '<div id="toolkit"></div>';
  buildCoreCompanionToolkit(document.getElementById('toolkit')!, 'Reference');
  assert.equal(document.body.innerHTML, V050_DOM);
});

test('site feedback: enabled header button opens without automatic focus', t => {
  fakeSite(t);
  const open = t.mock.method(site.feedback, 'open', () => {});
  setup();
  const button = document.querySelector<HTMLButtonElement>('.orphe-toolkit-feedback')!;
  assert.ok(button);
  assert.equal(button.type, 'button');
  assert.equal(button.getAttribute('aria-label'), '不具合・要望');
  assert.equal(button.style.minHeight, '44px');
  assert.equal(button.style.minWidth, '44px');
  assert.notEqual(document.activeElement, button);
  button.click();
  assert.equal(open.mock.callCount(), 1);
});

test('site feedback: page-owned button suppresses toolkit button', t => {
  fakeSite(t, true, false);
  setup();
  assert.equal(document.querySelector('.orphe-toolkit-feedback'), null);
});

test('site funnel: one chooser attempt and ready result; no notification/reconnect duplicates', async t => {
  const { hits, providers } = fakeSite(t);
  const { core, bluetooth, input } = setup();
  const original = core.profile.requestDeviceOptions;
  bluetooth.chooserQueue.push(mockCoreDevice().device);
  input.checked = true;
  await toggleCoreCompanion(input);
  assert.deepEqual(hits.map(h => h.status), ['attempt', 'ok']);
  assert.equal(core.profile.requestDeviceOptions, original);
  core.fireListeners('onReconnectAttempt', [{ attempt: 1, maxAttempts: 3 }]);
  core.fireListeners('onReconnectSuccess', []);
  core.emitter.emit('SENSOR_VALUES', [{ ble_frequency: 50 }]);
  assert.deepEqual(hits.map(h => h.status), ['attempt', 'ok']);
  const diagnostic = providers.at(-1)!();
  assert.equal(diagnostic.toolkit, 'companion');
  assert.equal(diagnostic.connected, true);
  assert.equal(diagnostic.slot, 0);
  assert.ok(!/device|serial|address|name/i.test(Object.keys(diagnostic).join(' ')));
  input.checked = false;
  await toggleCoreCompanion(input);
  assert.equal(providers.at(-1)!().connected, false);
});

for (const [name, status, expectedError] of [
  ['NotFoundError', 'cancel', undefined],
  ['NetworkError', 'fail', 'NetworkError'],
  ['private-device-name', 'fail', 'Error'],
] as const) {
  test(`site funnel: ${name} is safely classified`, async t => {
    const { hits } = fakeSite(t);
    const { bluetooth, input } = setup();
    t.mock.method(bluetooth, 'requestDevice', async () => { throw Object.assign(new Error('private serial and name'), { name }); });
    t.mock.method(console, 'error', () => {});
    input.checked = true;
    await toggleCoreCompanion(input);
    assert.deepEqual(hits, [{ status: 'attempt' }, { status, ...(expectedError ? { error: expectedError } : {}) }]);
    assert.equal(input.checked, false);
  });
}

test('site funnel: missing Bluetooth reports unsupported without chooser attempt', async t => {
  const { hits } = fakeSite(t);
  const { core, input } = setup();
  t.mock.method(core, 'begin', async () => { throw Object.assign(new Error('Unavailable'), { code: 'NO_BLUETOOTH' }); });
  t.mock.method(console, 'error', () => {});
  input.checked = true;
  await toggleCoreCompanion(input);
  assert.deepEqual(hits, [{ status: 'unsupported' }]);
});

test('site hooks throwing or rejecting cannot break a connection', async t => {
  fakeSite(t);
  t.mock.method(site, 'ble', () => { throw new Error('site unavailable'); });
  t.mock.method(site, 'diagnostics', () => Promise.reject(new Error('site unavailable')));
  const { core, bluetooth, input } = setup();
  bluetooth.chooserQueue.push(mockCoreDevice().device);
  input.checked = true;
  await toggleCoreCompanion(input);
  assert.equal(core.isConnected(), true);
  input.checked = false;
  await toggleCoreCompanion(input);
  assert.equal(core.isConnected(), false);
});


test('site funnel: NotFoundError after selection is a GATT failure, not cancellation', async t => {
  const { hits } = fakeSite(t);
  const { bluetooth, input } = setup();
  const { device } = mockCoreDevice();
  t.mock.method(device.gatt, 'connect', async () => { throw new DOMException('Missing GATT service', 'NotFoundError'); });
  bluetooth.chooserQueue.push(device);
  t.mock.method(console, 'error', () => {});
  input.checked = true;
  await toggleCoreCompanion(input);
  assert.deepEqual(hits, [{ status: 'attempt' }, { status: 'fail', error: 'NotFoundError' }]);
});


test('site feedback: rebuilding a header never duplicates the page entry', t => {
  fakeSite(t);
  setup();
  buildCoreCompanionToolkit(document.getElementById('toolkit')!, 'Another header');
  assert.equal(document.querySelectorAll('.orphe-toolkit-feedback').length, 1);
});
