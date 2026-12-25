/**
 * InsoleToolkit: 生成した UI からセッション経由で接続・切断でき、状態が設定モーダルへ反映されること。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OrpheCoreInsole } from '../../src/device/orphe-core-insole.ts';
import { insoleProfile } from '../../src/profiles/insole.ts';
import {
  buildInsoleToolkit,
  getInsoleToolkitSession,
  insoles,
  toggleInsoleModule,
  updateInsoleModalParameters,
} from '../../src/toolkit/insole-toolkit.ts';
import { installDom } from '../helpers/dom.ts';
import { MemoryStorage, MockBluetooth } from '../helpers/mock-bluetooth.ts';
import { mockInsoleDevice } from '../helpers/insole-device.ts';

installDom();

function setup(id = 0, options: Parameters<typeof buildInsoleToolkit>[3] = {}) {
  document.body.innerHTML = '<div id="toolkit"></div>';
  const bluetooth = new MockBluetooth();
  const insole = new OrpheCoreInsole({
    profile: insoleProfile({ timeSyncSamples: 1, pressureCalibration: { fetch: false } }),
    id,
    bluetooth,
    storage: new MemoryStorage(),
    wait: async () => {},
    events: { onError: () => {} },
  });
  insoles[id] = insole;
  buildInsoleToolkit(document.getElementById('toolkit')!, `INSOLE ${id}`, id, { onError() {}, ...options });
  const input = document.getElementById(`switch_ble${id}`) as HTMLInputElement;
  const ui = document.getElementById(`ui${id}`)!;
  return { insole, bluetooth, input, ui, session: getInsoleToolkitSession(id)! };
}

test('buildInsoleToolkit: トグル・バッジ類と、body 直下の設定モーダルを生成する', () => {
  const { session } = setup();
  for (const id of ['switch_ble0', 'ui0', 'freq0', 'lr_badge0', 'icon_battery0', 'icon_fw0', 'icon_reconnect0', 'output_sensor_values0', 'output_step_analysis0', 'select_sensor_data_mode0', 'select_streaming_mode0']) {
    assert.ok(document.getElementById(id), id);
  }
  assert.equal(document.getElementById('settings_modal0')!.parentElement, document.body);
  assert.equal(session.supportsFifo, true);
  assert.equal(session.supportsStepAnalysis, true);
  assert.equal((document.getElementById('output_sensor_values0') as HTMLInputElement).checked, true);
  assert.equal((document.getElementById('select_streaming_mode0') as HTMLSelectElement).value, '4');
  assert.equal(document.getElementById('toolkit_mode_status0')!.innerText, 'Changes apply on the next connection.');
});

test('fifo: false / gait: false でその機能を設定画面から選べなくする', () => {
  const { session } = setup(0, { fifo: false, gait: false });
  assert.equal(session.supportsFifo, false);
  assert.equal(session.supportsStepAnalysis, false);
  const fifoOption = Array.from((document.getElementById('select_sensor_data_mode0') as HTMLSelectElement).options)
    .find(option => option.value === 'fifo')!;
  assert.equal(fifoOption.disabled, true);
  assert.equal((document.getElementById('output_step_analysis0') as HTMLInputElement).disabled, true);
  assert.equal(document.getElementById('toolkit_mode_note0')!.innerText, 'FIFO is not available. Step Analysis is not available.');
});

test('profile を渡すと初期設定がそのプロファイルになる', () => {
  const { session } = setup(0, { profile: 'realtime-pressure' });
  assert.equal(session.profileId, 'realtime-pressure');
  assert.equal((document.getElementById('select_streaming_mode0') as HTMLSelectElement).value, '3');
});

test('トグル ON でセッション経由で接続し、左右バッジと周波数を更新する。利用者の on("ble_frequency") も呼ぶ', async () => {
  const { insole, bluetooth, input, ui, session } = setup();
  const { device } = mockInsoleDevice();
  bluetooth.chooserQueue.push(device);
  const frequencies: number[] = [];
  insole.on('ble_frequency', (freq) => { frequencies.push(freq); });

  input.checked = true;
  await toggleInsoleModule(input, { autoReconnect: false });
  assert.equal(session.connected, true);
  assert.equal(insole.isConnected(), true);
  assert.equal(ui.style.visibility, 'visible');
  assert.equal(document.getElementById('lr_badge0')!.innerText, 'R');
  assert.equal(document.getElementById('toolkit_mode_status0')!.innerText, 'Active: Realtime Raw Data');

  insole.emitter.emit('SENSOR_VALUES', [{ ble_frequency: 50.4 }]);
  assert.equal(document.getElementById('freq0')!.innerHTML, '50 Hz');
  assert.deepEqual(frequencies, [50.4]);

  await updateInsoleModalParameters(0);
  assert.equal(document.getElementById('info_acc_range0')!.innerText, '16');
  assert.equal(document.getElementById('info_mount_position0')!.innerText, 'RIGHT / plantar(足底)');

  input.checked = false;
  await toggleInsoleModule(input, {});
  assert.equal(session.connected, false);
  assert.equal(insole.isConnected(), false);
  assert.equal(ui.style.visibility, 'hidden');
});

test('chooser をキャンセルしたらトグルを戻す', async () => {
  const { input, session } = setup();
  input.checked = true;
  await toggleInsoleModule(input, {});
  assert.equal(input.checked, false);
  assert.equal(input.disabled, false);
  assert.equal(session.connected, false);
});

test('simulator: true でスロットをシミュレータに差し替え、実機なしで接続できる', async () => {
  document.body.innerHTML = '<div id="toolkit"></div>';
  const real = insoles[1];
  buildInsoleToolkit(document.getElementById('toolkit')!, 'SIM', 1, { simulator: true, onError() {} });
  assert.notEqual(insoles[1], real);
  const session = getInsoleToolkitSession(1)!;
  assert.equal(session.supportsFifo, false, 'シミュレータでは FIFO を選べない');

  const input = document.getElementById('switch_ble1') as HTMLInputElement;
  input.checked = true;
  await toggleInsoleModule(input, {});
  assert.equal(session.connected, true);
  assert.equal(document.getElementById('ui1')!.style.visibility, 'visible');

  assert.equal(insoles[1]!.transport.device?.name, 'INS-SIM-1');
  const presses: number[][] = [];
  insoles[1]!.on('press', (press) => presses.push(press.values));
  await new Promise(resolve => setTimeout(resolve, 60));
  assert.ok(presses.length > 0, 'シミュレータの圧力が on() に届く');

  input.checked = false;
  await toggleInsoleModule(input, {});
  assert.equal(session.connected, false);
});

test('simulator: 同じスロットで設定を変えて呼び直すとシミュレータを作り直し、同じ設定なら作り直さない', async () => {
  document.body.innerHTML = '<div id="toolkit"></div>';
  const parent = document.getElementById('toolkit')!;
  buildInsoleToolkit(parent, 'SIM', 0, { simulator: true, onError() {} });
  const first = insoles[0];
  buildInsoleToolkit(parent, 'SIM', 0, { simulator: true, onError() {} });
  assert.equal(insoles[0], first, '同じ設定なら作り直さない');

  buildInsoleToolkit(parent, 'SIM', 0, {
    simulator: { firmware: 'O-L4R5-35xx-BC-INSL-1-0001-20261005-01' },
    onError() {},
  });
  assert.notEqual(insoles[0], first, '設定が違えば作り直す');
  const input = document.getElementById('switch_ble0') as HTMLInputElement;
  input.checked = true;
  await toggleInsoleModule(input, {});
  assert.equal(insoles[0]!.profile.hardware_revision, 'INSL1.1');
  input.checked = false;
  await toggleInsoleModule(input, {});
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
const V050_DOM = "<div id=\"toolkit\"><div class=\"form-check form-switch d-flex\" id=\"insole_toolkit0\"><input class=\"form-check-input position-relative\" type=\"checkbox\" role=\"switch\" id=\"switch_ble0\" value=\"0\" aria-label=\"Connect Reference\"><label class=\"form-check-label ms-1\">Reference</label><span class=\"\" id=\"ui0\" style=\"visibility: hidden;\"><span class=\"text-muted ms-1\" id=\"icon_bluetooth0\"><i class=\"bi bi-activity position-relative\">\n        <span class=\"position-absolute top-0 start-50 translate-middle badge text-muted\" style=\"font-size:0.2em;\" id=\"freq0\">\n        </span>\n      </i></span><span class=\"ms-1\" id=\"icon_lr0\" title=\"mount position (L/R)\"><span class=\"badge bg-secondary\" id=\"lr_badge0\">-</span></span><span class=\"text-muted ms-1\" id=\"icon_battery0\" insole_id=\"0\"><i class=\"bi bi-battery\"></i></span><span class=\"ms-1\" id=\"icon_fw0\" style=\"display: none;\" title=\"firmware version\"><span class=\"badge bg-light text-secondary border\" id=\"fw_badge0\"></span></span><span class=\"text-warning ms-1\" id=\"icon_reconnect0\" style=\"display: none;\" title=\"auto reconnecting...\"><i class=\"bi bi-arrow-repeat\"></i><span class=\"small\" id=\"reconnect_text0\"></span></span><span class=\"text-muted ms-1\" id=\"icon_settings0\" value=\"0\" title=\"settings for streaming mode.\" data-bs-toggle=\"modal\" data-bs-target=\"#settings_modal0\"><i class=\"bi bi-gear\"></i></span></span></div></div><div class=\"modal fade\" id=\"settings_modal0\" tabindex=\"-1\" aria-hidden=\"true\"><div class=\"modal-dialog text-dark\"><div class=\"modal-content\"><div class=\"modal-header\"><h5 class=\"modal-title\"><i class=\"bi bi-gear\"></i> INSOLE00 Settings</h5>\n        <button type=\"button\" class=\"btn-close\" data-bs-dismiss=\"modal\" aria-label=\"Close\"></button></div><div class=\"modal-body\"><fieldset class=\"border rounded p-2 mt-2\">\n    <legend class=\"float-none w-auto px-1 mb-1 small\">Data Outputs</legend>\n    <div class=\"form-check form-check-inline mb-0\">\n      <input class=\"form-check-input\" type=\"checkbox\" id=\"output_sensor_values0\">\n      <label class=\"form-check-label small\" for=\"output_sensor_values0\">Raw Sensor Data</label>\n    </div>\n    <div class=\"form-check form-check-inline mb-0\">\n      <input class=\"form-check-input\" type=\"checkbox\" id=\"output_step_analysis0\" title=\"\">\n      <label class=\"form-check-label small\" for=\"output_step_analysis0\">Step Analysis</label>\n    </div>\n  </fieldset>\n  <div class=\"form-floating mt-2\">\n    <select class=\"form-select text-black\" id=\"select_sensor_data_mode0\">\n      <option value=\"realtime\">Realtime</option>\n      <option value=\"fifo\" title=\"\">FIFO (gyro + acc + press, no quat)</option>\n    </select>\n    <label for=\"select_sensor_data_mode0\" class=\"small\">Raw Data Acquisition</label>\n  </div>\n  <div class=\"form-floating mt-2\">\n    <select class=\"form-select text-black\" id=\"select_streaming_mode0\" onchange=\"changeInsoleStreamingMode(0, this);\">\n      <option value=\"1\">1: quat + gyro + acc (200Hz)</option>\n      <option value=\"3\">3: gyro + acc + press (200Hz)</option>\n      <option value=\"4\" selected=\"\">4: gyro + acc + press + quat (100Hz)</option>\n    </select>\n    <label for=\"select_streaming_mode0\" class=\"small\">Realtime Streaming Format</label>\n  </div>\n  <div id=\"toolkit_mode_status0\" class=\"small text-muted mt-2\" role=\"status\">Changes apply on the next connection.</div>\n  <div id=\"toolkit_mode_note0\" class=\"small text-muted mt-1\">Realtime Raw and Step Analysis can run together. FIFO is lossless Raw recording and runs alone.</div>\n  <div class=\"row mt-3 small text-muted\">\n    <div class=\"col-6\">Accelerometer Range: <span id=\"info_acc_range0\">-</span> g</div>\n    <div class=\"col-6\">Gyroscope Range: <span id=\"info_gyro_range0\">-</span> °/s</div>\n  </div>\n  <div class=\"row mt-1 small text-muted\">\n    <div class=\"col-12\">Mount Position: <span id=\"info_mount_position0\">-</span></div>\n  </div>\n  <div class=\"row mt-1 small text-muted\">\n    <div class=\"col-12\">Firmware: <span id=\"info_firmware0\">-</span></div>\n  </div>\n  <div class=\"d-grid gap-2 col-10 mx-auto mt-4\">\n    <button class=\"btn btn-warning text-white\" type=\"button\" onclick=\"resetInsoleModule(0);\">Reset\n      Analysis Logs</button>\n  </div></div></div></div></div>";

test('site disabled: rendered DOM is byte-identical to v0.5.0', t => {
  fakeSite(t, false);
  document.body.innerHTML = '<div id="toolkit"></div>';
  buildInsoleToolkit(document.getElementById('toolkit')!, 'Reference');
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
  const { insole, bluetooth, input } = setup();
  const original = insole.profile.requestDeviceOptions;
  bluetooth.chooserQueue.push(mockInsoleDevice().device);
  input.checked = true;
  await toggleInsoleModule(input, { autoReconnect: false });
  assert.deepEqual(hits.map(h => h.status), ['attempt', 'ok']);
  assert.equal(insole.profile.requestDeviceOptions, original);
  insole.fireListeners('onReconnectAttempt', [{ attempt: 1, maxAttempts: 3 }]);
  insole.fireListeners('onReconnectSuccess', []);
  insole.emitter.emit('SENSOR_VALUES', [{ ble_frequency: 50 }]);
  assert.deepEqual(hits.map(h => h.status), ['attempt', 'ok']);
  const diagnostic = providers.at(-1)!();
  assert.equal(diagnostic.toolkit, 'insole');
  assert.equal(diagnostic.connected, true);
  assert.equal(diagnostic.slot, 0);
  assert.ok(!/device|serial|address|name/i.test(Object.keys(diagnostic).join(' ')));
  input.checked = false;
  await toggleInsoleModule(input, { autoReconnect: false });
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
    await toggleInsoleModule(input, { autoReconnect: false });
    assert.deepEqual(hits, [{ status: 'attempt' }, { status, ...(expectedError ? { error: expectedError } : {}) }]);
    assert.equal(input.checked, false);
  });
}

test('site funnel: missing Bluetooth reports unsupported without chooser attempt', async t => {
  const { hits } = fakeSite(t);
  const { insole, input } = setup();
  t.mock.method(insole, 'begin', async () => { throw Object.assign(new Error('Unavailable'), { code: 'NO_BLUETOOTH' }); });
  t.mock.method(console, 'error', () => {});
  input.checked = true;
  await toggleInsoleModule(input, { autoReconnect: false });
  assert.deepEqual(hits, [{ status: 'unsupported' }]);
});

test('site hooks throwing or rejecting cannot break a connection', async t => {
  fakeSite(t);
  t.mock.method(site, 'ble', () => { throw new Error('site unavailable'); });
  t.mock.method(site, 'diagnostics', () => Promise.reject(new Error('site unavailable')));
  const { insole, bluetooth, input } = setup();
  bluetooth.chooserQueue.push(mockInsoleDevice().device);
  input.checked = true;
  await toggleInsoleModule(input, { autoReconnect: false });
  assert.equal(insole.isConnected(), true);
  input.checked = false;
  await toggleInsoleModule(input, { autoReconnect: false });
  assert.equal(insole.isConnected(), false);
});


test('site funnel: NotFoundError after selection is a GATT failure, not cancellation', async t => {
  const { hits } = fakeSite(t);
  const { bluetooth, input } = setup();
  const { device } = mockInsoleDevice();
  t.mock.method(device.gatt, 'connect', async () => { throw new DOMException('Missing GATT service', 'NotFoundError'); });
  bluetooth.chooserQueue.push(device);
  t.mock.method(console, 'error', () => {});
  input.checked = true;
  await toggleInsoleModule(input, { autoReconnect: false });
  assert.deepEqual(hits, [{ status: 'attempt' }, { status: 'fail', error: 'NotFoundError' }]);
});


test('site feedback: rebuilding a header never duplicates the page entry', t => {
  fakeSite(t);
  setup();
  buildInsoleToolkit(document.getElementById('toolkit')!, 'Another header');
  assert.equal(document.querySelectorAll('.orphe-toolkit-feedback').length, 1);
});
