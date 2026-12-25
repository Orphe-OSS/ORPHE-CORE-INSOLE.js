/**
 * CoreToolkit: 生成した UI から接続・切断・LED・設定変更ができること。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OrpheCoreInsole } from '../../src/device/orphe-core-insole.ts';
import { coreProfile } from '../../src/profiles/core.ts';
import {
  buildCoreToolkit,
  changeAccRange,
  changeLR,
  cores,
  guardCoreToolkitBluetooth,
  resetCoreModule,
  startCoreInstepSetup,
  toggleCoreModule,
  toggleLED,
  updateModalParameters,
} from '../../src/toolkit/core-toolkit.ts';
import { installDom } from '../helpers/dom.ts';
import { MemoryStorage, MockBluetooth } from '../helpers/mock-bluetooth.ts';
import { mockCoreDevice } from '../helpers/core-device.ts';

installDom();

// 実タブ間共有は BroadcastChannel とタイマーを使うため、共有を扱わないテストでは無効にする
const NO_SHARING = { useSharedBridge: false };

function setup(id = 0) {
  document.body.innerHTML = '<div id="toolkit"></div><div id="message"></div>';
  const bluetooth = new MockBluetooth();
  const errors: unknown[] = [];
  const core = new OrpheCoreInsole({
    profile: coreProfile({ namePrefix: 'CR-', settleMs: 0, timeSyncSamples: 1 }),
    id,
    bluetooth,
    storage: new MemoryStorage(),
    wait: async () => {},
    events: { onError: (error) => { errors.push(error); } },
  });
  cores[id] = core;
  buildCoreToolkit(document.getElementById('toolkit')!, `CORE ${id}`, id);
  const input = document.getElementById(`switch_ble${id}`) as HTMLInputElement;
  const ui = document.getElementById(`ui${id}`)!;
  return { core, bluetooth, errors, input, ui };
}

test('buildCoreToolkit: トグル・周波数・バッテリー・LED・設定モーダルを生成する', () => {
  setup();
  for (const id of ['switch_ble0', 'ui0', 'freq0', 'icon_battery0', 'icon_led0', 'settings_modal0', 'select_notify0', 'select_acc0', 'select_gyro0', 'select_lr0', 'range_brightness0', 'button_switch_device0']) {
    assert.ok(document.getElementById(id), id);
  }
  assert.equal(document.getElementById('ui0')!.style.visibility, 'hidden');
  assert.equal((document.getElementById('switch_ble0') as HTMLInputElement).getAttribute('notification'), 'STEP_ANALYSIS_AND_SENSOR_VALUES');
});

test('トグル ON で接続して UI を表示し、周波数を表示する。OFF で切断して隠す', async () => {
  const { core, bluetooth, input, ui } = setup();
  const { device } = mockCoreDevice();
  bluetooth.chooserQueue.push(device);

  input.checked = true;
  await toggleCoreModule(input, { autoReconnect: true, range: { acc: -1, gyro: -1 }, useSharedBridge: false });
  assert.equal(core.isConnected(), true);
  assert.equal(core.lastBeginType, 'STEP_ANALYSIS_AND_SENSOR_VALUES');
  assert.equal(ui.style.visibility, 'visible');
  assert.equal(input.disabled, false);

  core.emitter.emit('SENSOR_VALUES', [{ ble_frequency: 49.7 }]);
  assert.equal(document.getElementById('freq0')!.innerHTML, '49 Hz');

  input.checked = false;
  await toggleCoreModule(input, NO_SHARING);
  assert.equal(core.isConnected(), false);
  assert.equal(ui.style.visibility, 'hidden');
});

test('chooser をキャンセルしたらトグルを戻し、onError へ報告する', async () => {
  const { core, input, ui, errors } = setup();
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);
  assert.equal(input.checked, false);
  assert.equal(ui.style.visibility, 'hidden');
  assert.equal(core.isConnected(), false);
  assert.ok(errors.some(error => /cancelled/.test(String(error))));
});

test('tryRememberedBeforePicker: 記憶デバイスが見つからなければ chooser で選び、chooser は 1 回だけ出す', async () => {
  const { core, bluetooth, input } = setup();
  const remembered = mockCoreDevice();
  bluetooth.chooserQueue.push(remembered.device);
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);
  core.stop();
  assert.ok(core.transport.rememberedDevice());

  // 記憶デバイスは getDevices() に無く、chooser では別のデバイスを選ぶ
  const other = mockCoreDevice();
  bluetooth.chooserQueue.push(other.device);
  const before = bluetooth.requestDeviceCalls.length;
  input.checked = true;
  await toggleCoreModule(input, { ...NO_SHARING, forceDeviceSelection: true, tryRememberedBeforePicker: true });
  assert.equal(core.transport.device, other.device);
  assert.equal(bluetooth.requestDeviceCalls.length, before + 1, 'chooser は選び直しの 1 回だけ');
});

test('LED パターンの切替、姿勢と解析のリセット', async () => {
  const { bluetooth, input } = setup();
  const { device, deviceInfo } = mockCoreDevice();
  bluetooth.chooserQueue.push(device);
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);

  const led = document.getElementById('icon_led0')!;
  toggleLED(led);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(document.getElementById('led_number0')!.innerText, '1');
  assert.deepEqual([...deviceInfo.written.at(-1)!], [0x02, 1, 1]);

  resetCoreModule(0);
  await new Promise(resolve => setTimeout(resolve, 10));
  const tail = deviceInfo.written.slice(-2).map(bytes => bytes[0]);
  assert.deepEqual(tail, [0x03, 0x04]);
});

test('加速度レンジの変更は左右を 0xFF（維持）にして書き込み、モーダルは現在値を選択する', async () => {
  const { bluetooth, input } = setup();
  const { device, deviceInfo } = mockCoreDevice();
  bluetooth.chooserQueue.push(device);
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);

  const select = document.getElementById('select_acc0') as HTMLSelectElement;
  select.value = '1';
  await changeAccRange(0, select);
  const written = deviceInfo.written.at(-1)!;
  assert.equal(written[0], 0x01);
  assert.equal(written[1], 0xFF);
  assert.equal(written[7], 1);

  await updateModalParameters(0);
  assert.equal((document.getElementById('select_gyro0') as HTMLSelectElement).value, '3');
  assert.equal((document.getElementById('range_brightness0') as HTMLInputElement).value, '100');
});

test('Instep Setup: 選択肢は仕様どおりで、足背なら 0x08 を送り、足底なら案内を出す', async t => {
  const { bluetooth, input, errors } = setup();
  const { device, deviceInfo } = mockCoreDevice();
  bluetooth.chooserQueue.push(device);
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);

  const select = document.getElementById('select_lr0') as HTMLSelectElement;
  assert.deepEqual(Array.from(select.options).map(o => [o.value, o.text]), [
    ['0', 'LEFT plantar'], ['1', 'RIGHT plantar'], ['2', 'LEFT instep'], ['3', 'RIGHT instep'],
  ]);
  const button = document.getElementById('button_instep_setup0') as HTMLButtonElement;
  const status = document.getElementById('instep_setup_status0')!;

  // 接続直後は右足底
  const count = deviceInfo.written.length;
  await startCoreInstepSetup(0);
  assert.equal(deviceInfo.written.length, count);
  assert.match(status.innerText, /Select LEFT instep or RIGHT instep/);
  assert.equal(status.classList.contains('text-danger'), true);
  assert.equal(button.disabled, false);
  assert.equal(errors.length, 1);

  select.value = '3';
  await changeLR(0, select);
  assert.equal(deviceInfo.written.at(-1)![1], 3);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const running = startCoreInstepSetup(0);
  assert.equal(button.disabled, true);
  assert.match(status.innerText, /Keep your foot flat and still/);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual([...deviceInfo.written.at(-1)!], [0x08]);
  t.mock.timers.tick(3000);
  await running;
  assert.match(status.innerText, /Setup request sent/);
  assert.equal(status.classList.contains('text-danger'), false);
  assert.equal(button.disabled, false);
});

test('guardCoreToolkitBluetooth: Web Bluetooth が無ければトグルを無効化して案内を出す', () => {
  setup();
  assert.equal(guardCoreToolkitBluetooth({ coreIds: [0], messageElement: '#message' }), false);
  const input = document.getElementById('switch_ble0') as HTMLInputElement;
  assert.equal(input.disabled, true);
  assert.match(document.getElementById('message')!.textContent ?? '', /Web Bluetooth is disabled/);
});

test('cores の要素は OrpheCoreInsole で、on() / onEvent() / commands を使える', async () => {
  const { core, bluetooth, input } = setup();
  const { device, sensor } = mockCoreDevice();
  bluetooth.chooserQueue.push(device);
  const connected: string[] = [];
  core.onEvent('onConnect', (uuid) => connected.push(uuid));
  let frequency = 0;
  core.on('ble_frequency', (hz) => { frequency = hz; });
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);
  assert.ok(connected.length > 0);
  assert.equal(typeof core.commands.setLED, 'function');
  core.emitter.emit('SENSOR_VALUES', [{ ble_frequency: 60 }]);
  assert.equal(frequency, 60);
  assert.equal(document.getElementById('freq0')!.innerHTML, '60 Hz');
  void sensor;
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
const V050_DOM = "<div id=\"toolkit\"><div class=\"form-ckeck form-switch d-flex\" id=\"core_toolkit0\"><input class=\"form-check-input position-relative\" type=\"checkbox\" role=\"switch\" id=\"switch_ble0\" notification=\"STEP_ANALYSIS_AND_SENSOR_VALUES\" value=\"0\"><label class=\"form-check-label ms-1\">Reference</label><span class=\"\" id=\"ui0\" style=\"visibility: hidden;\"><span class=\"text-muted ms-1\" id=\"icon_bluetooth0\"><i class=\"bi bi-activity position-relative\">\n        <span class=\"position-absolute top-0 start-50 translate-middle badge text-muted\" style=\"font-size:0.2em;\" id=\"freq0\">\n        </span>\n      </i></span><span class=\"text-muted ms-1\" id=\"icon_battery0\" core_id=\"0\"><i class=\"bi bi-battery\"></i></span><span class=\"text-muted ms-1\" id=\"icon_led0\" number=\"0\" value=\"0\"><i class=\"bi bi-brightness-alt-high position-relative\"><span class=\"position-absolute  top-0 start-50 tanslate-middle badge text-muted bg-light\" style=\"font-size:0.2em;\" id=\"led_number0\">\n          0\n        </span>\n      </i></span><span class=\"text-muted ms-1\" id=\"icon_settings0\" value=\"0\" title=\"settings for notification, sensor ranges.\" data-bs-toggle=\"modal\" data-bs-target=\"#settings_modal0\"><i class=\"bi bi-gear\"></i></span><div class=\"modal fade\" id=\"settings_modal0\" tanindex=\"-1\" aria-labelledby=\"exampleModalLabel\" aria-hidden=\"true\"><div class=\"modal-dialog text-dark\"><div class=\"modal-content\"><div class=\"modal-header\"><h5 class=\"modal-title\" id=\"exampleModalLabel\"><i class=\"bi bi-gear\"></i> CORE00 Settings</h5>\n        <button type=\"button\" class=\"btn-close\" data-bs-dismiss=\"modal\" aria-label=\"Close\"></button></div><div class=\"modal-body\"><div class=\"form-floating mt-2\">\n    <select class=\"form-select text-black\" id=\"select_notify0\" aria-label=\"Floating label select example\" onchange=\"changeNotify(0, this);\">\n      <option value=\"STEP_ANALYSIS\">STEP_ANALYSIS</option>\n      <option value=\"SENSOR_VALUES\">SENSOR_VALUES</option>\n      <option value=\"STEP_ANALYSIS_AND_SENSOR_VALUES\" selected=\"\">STEP_ANALYSIS_AND_SENSOR_VALUES</option>\n    </select>\n    <label for=\"select_notify0\" class=\"small\">Realtime data protocol[not available]</label>\n  </div>\n  <div class=\"form-floating mt-2\">\n    <select class=\"form-select text-black\" id=\"select_acc0\" aria-label=\"Floating label select example\" onchange=\"changeAccRange(0,this);\">\n      <option value=\"0\" selected=\"\">2</option>\n      <option value=\"1\">4</option>\n      <option value=\"2\">8</option>\n      <option value=\"3\">16</option>\n    </select>\n    <label for=\"select_acc0\" class=\"small\">Accelerometer Range [g]</label>\n  </div>\n  <div class=\"form-floating mt-2\">\n    <select class=\"form-select text-black\" id=\"select_gyro0\" aria-label=\"Floating label select example\" onchange=\"changeGryoRange(0,this);\">\n      <option value=\"0\" selected=\"\">250</option>\n      <option value=\"1\">500</option>\n      <option value=\"2\">1000</option>\n      <option value=\"3\">2000</option>\n    </select>\n    <label for=\"select_gyro0\" class=\"small\">Gryorscope Range [g]</label>\n  </div>\n  <div class=\"form-floating mt-2\">\n    <select class=\"form-select text-black\" id=\"select_lr0\" aria-label=\"lr\" onchange=\"changeLR(0,this);\">\n      <option value=\"0\" selected=\"\">LEFT instep</option>\n      <option value=\"1\">RIGHT instep</option>\n      <option value=\"2\">LEFT plantar</option>\n      <option value=\"3\">RIGHT plantar</option>\n    </select>\n    <label for=\"select_gyro0\" class=\"small\">LEFT/RIGHT</label>\n  </div>\n  <div class=\"d-grid gap-2 col-12 mx-auto mt-4\">\n    <label for=\"range_brightness0\" class=\"form-label small\">LED Brightness</label>\n    <input type=\"range\" class=\"form-range\" min=\"0\" max=\"255\" step=\"1\" id=\"range_brightness0\" onchange=\"changeLEDBrightness(0,this);\">\n  </div>\n  <div class=\"d-grid gap-2 col-10 mx-auto mt-4\">\n  <button class=\"btn btn-warning text-white\" type=\"button\" onclick=\"resetCoreModule(0);\">Reset\n    Attitude &amp; Gait Analysis</button>\n  <button class=\"btn btn-outline-primary\" type=\"button\" id=\"button_switch_device0\">Select another CORE</button>\n\t</div></div></div></div></div></span></div></div>";

// v0.5.0 からの意図した変更: 取付位置の表示の訂正と Instep Setup の追加
const EXPECTED_DOM = V050_DOM
  .replace(/(LEFT|RIGHT) (instep|plantar)/g, (_, side: string, surface: string) => `${side} ${surface === 'instep' ? 'plantar' : 'instep'}`)
  .replace('LEFT/RIGHT</label>\n  </div>\n', match => `${match}  <div class="d-grid gap-2 col-10 mx-auto mt-3">
    <button class="btn btn-outline-primary" type="button" id="button_instep_setup0" onclick="startCoreInstepSetup(0);">Instep Setup</button>
    <div class="small text-muted" id="instep_setup_status0" role="status"></div>
  </div>
`);

test('site disabled: rendered DOM matches v0.5.0 except the instep setup changes', t => {
  fakeSite(t, false);
  document.body.innerHTML = '<div id="toolkit"></div>';
  buildCoreToolkit(document.getElementById('toolkit')!, 'Reference');
  assert.equal(document.body.innerHTML, EXPECTED_DOM);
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
  await toggleCoreModule(input, NO_SHARING);
  assert.deepEqual(hits.map(h => h.status), ['attempt', 'ok']);
  assert.equal(core.profile.requestDeviceOptions, original);
  core.fireListeners('onReconnectAttempt', [{ attempt: 1, maxAttempts: 3 }]);
  core.fireListeners('onReconnectSuccess', []);
  core.emitter.emit('SENSOR_VALUES', [{ ble_frequency: 50 }]);
  assert.deepEqual(hits.map(h => h.status), ['attempt', 'ok']);
  const diagnostic = providers.at(-1)!();
  assert.equal(diagnostic.toolkit, 'core');
  assert.equal(diagnostic.connected, true);
  assert.equal(diagnostic.slot, 0);
  assert.ok(!/device|serial|address|name/i.test(Object.keys(diagnostic).join(' ')));
  document.querySelector<HTMLSelectElement>('#select_notify0')!.value = 'STEP_ANALYSIS';
  assert.equal(providers.at(-1)!().mode, 'STEP_ANALYSIS');
  input.checked = false;
  await toggleCoreModule(input, NO_SHARING);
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
    await toggleCoreModule(input, NO_SHARING);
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
  await toggleCoreModule(input, NO_SHARING);
  assert.deepEqual(hits, [{ status: 'unsupported' }]);
});

test('site hooks throwing or rejecting cannot break a connection', async t => {
  fakeSite(t);
  t.mock.method(site, 'ble', () => { throw new Error('site unavailable'); });
  t.mock.method(site, 'diagnostics', () => Promise.reject(new Error('site unavailable')));
  const { core, bluetooth, input } = setup();
  bluetooth.chooserQueue.push(mockCoreDevice().device);
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);
  assert.equal(core.isConnected(), true);
  input.checked = false;
  await toggleCoreModule(input, NO_SHARING);
  assert.equal(core.isConnected(), false);
});

test('site funnel: remembered fallback counts only the real chooser; restoration stays silent', async t => {
  const { hits } = fakeSite(t);
  const { core, bluetooth, input } = setup();
  const first = mockCoreDevice();
  bluetooth.chooserQueue.push(first.device);
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);
  core.stop();
  hits.length = 0;
  bluetooth.knownDevices = [first.device];
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);
  assert.equal(hits.length, 0);
  core.stop();
  hits.length = 0;
  bluetooth.knownDevices = [];
  bluetooth.chooserQueue.push(mockCoreDevice().device);
  input.checked = true;
  await toggleCoreModule(input, { ...NO_SHARING, forceDeviceSelection: true, tryRememberedBeforePicker: true });
  assert.deepEqual(hits.map(h => h.status), ['attempt', 'ok']);
  core.stop();
});

import { switchCoreBluetoothDevice } from '../../src/toolkit/core-toolkit.ts';
test('site funnel: explicit device replacement counts one action', async t => {
  const { hits } = fakeSite(t);
  const { core, bluetooth } = setup();
  bluetooth.chooserQueue.push(mockCoreDevice().device);
  await switchCoreBluetoothDevice(0, NO_SHARING);
  assert.deepEqual(hits.map(h => h.status), ['attempt', 'ok']);
  core.stop();
});


test('site funnel: NotFoundError after selection is a GATT failure, not cancellation', async t => {
  const { hits } = fakeSite(t);
  const { bluetooth, input } = setup();
  const { device } = mockCoreDevice();
  t.mock.method(device.gatt, 'connect', async () => { throw new DOMException('Missing GATT service', 'NotFoundError'); });
  bluetooth.chooserQueue.push(device);
  t.mock.method(console, 'error', () => {});
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);
  assert.deepEqual(hits, [{ status: 'attempt' }, { status: 'fail', error: 'NotFoundError' }]);
});


test('site feedback: rebuilding a header never duplicates the page entry', t => {
  fakeSite(t);
  setup();
  buildCoreToolkit(document.getElementById('toolkit')!, 'Another header');
  assert.equal(document.querySelectorAll('.orphe-toolkit-feedback').length, 1);
});

test('site funnel: failed remembered selection does not misclassify the replacement chooser cancellation', async t => {
  const { hits } = fakeSite(t);
  const { core, bluetooth, input } = setup();
  const first = mockCoreDevice();
  bluetooth.chooserQueue.push(first.device);
  input.checked = true;
  await toggleCoreModule(input, NO_SHARING);
  core.stop();
  hits.length = 0;
  bluetooth.knownDevices = [first.device];
  t.mock.method(first.device.gatt, 'connect', async () => { throw new DOMException('Stale device', 'NetworkError'); });
  t.mock.method(bluetooth, 'requestDevice', async () => { throw new DOMException('Cancelled', 'NotFoundError'); });
  input.checked = true;
  await toggleCoreModule(input, { ...NO_SHARING, forceDeviceSelection: true, tryRememberedBeforePicker: true });
  assert.deepEqual(hits, [{ status: 'attempt' }, { status: 'cancel' }]);
});
