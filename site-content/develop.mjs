const t = (ja, en) => ({ ja, en });
const cdn = 'https://cdn.jsdelivr.net/gh/Orphe-OSS/ORPHE-CORE-INSOLE.js@v0.6.0/dist/browser/orphe-core-insole.js';
const examples = '/ORPHE-CORE-INSOLE.js-EXAMPLE/';
const source = 'https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE/tree/main/';
const code = (title, text, run, lang = 'js', note) => ({ type: 'code', title, lang, code: text, copy: true, ...(run ? { run: { href: examples + run, label: t('関連する実例を見る', 'Explore a related example') } } : {}), ...(note ? { note } : {}) });
const prose = (ja, en) => ({ type: 'prose', html: t(ja, en) });
const table = (head, rows) => ({ type: 'table', head, rows });
const nav = { 'quick-start': t('値を見る', 'First value'), 'four-ideas': t('仕様と単位', 'Data & units'), recipes: t('ゲーム', 'Games'), recording: t('記録と再生', 'Record & replay'), examples: t('実例', 'Examples'), ai: t('AIへ渡す', 'AI context'), project: t('組み込み', 'Integration'), migration: t('旧API', 'Migration'), reference: t('資料', 'Reference') };
const section = (id, eyebrow, title, lead, blocks) => ({ id, nav: nav[id], eyebrow, title, lead, blocks });

// Recipes replace the inline script in Hello, sensor; the HTML controls stay the same.
function script(kind, body, { exports = '', mode = 'SENSOR_VALUES', options = '', start = '', stop = '', simulator = false, factory = '' } = {}) {
  const profile = kind === 'core' ? 'coreProfile' : 'insoleProfile';
  return `const { OrpheCoreInsole, ${profile}${exports ? ', ' + exports : ''} } = OrpheCoreInsoleJS;
const ble = ${factory || `new OrpheCoreInsole({ profile: ${profile}(), id: 0 })`};
const output = document.getElementById('output');
const connect = /** @type {HTMLButtonElement} */ (document.getElementById('connect'));
const stop = document.getElementById('stop');
const show = (value) => { output.textContent = JSON.stringify(value, null, 2); };
${body}
ble.onEvent('onError', (error) => { output.textContent = String(error); });
ble.onEvent('onDisconnect', () => { output.textContent = 'Disconnected / 切断しました'; });
connect.onclick = async () => {
  try {
${simulator ? '' : `    if (!window.isSecureContext || !navigator.bluetooth) {
      output.textContent = 'Use Chrome / Edge over HTTPS or localhost, or Bluefy on iOS. / 対応ブラウザで開いてください。';
      return;
    }
`}    connect.disabled = true;
    await ble.begin('${mode}'${options ? ', ' + options : ''});
${start ? '    ' + start.split('\n').join('\n    ') + '\n' : ''}  } catch (error) { output.textContent = String(error); }
  finally { connect.disabled = false; }
};
stop.onclick = async () => {
  try { ${stop ? stop + ' ' : ''}ble.stop(); }
  catch (error) { output.textContent = String(error); }
};`;
}
const helloBody = `ble.on('converted_acc', ({ x, y, z }) => show({ x, y, z, unit: 'G' }));`;
const pressureBody = `ble.on('converted_press', (press) => show({ values: press.values, unit: 'N' }));`;
function html(js, lang) {
  return `<!doctype html>
<html lang="${lang}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hello, sensor · ORPHE</title>
<style>
body { font: 16px/1.6 system-ui; margin: 24px; }
button { min-height: 44px; padding: 8px 16px; }
:focus-visible { outline: 3px solid #00647a; outline-offset: 3px; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
<button id="connect">${lang === 'ja' ? '接続する' : 'Connect'}</button>
<button id="stop">${lang === 'ja' ? '停止する' : 'Stop'}</button>
<pre id="output" aria-live="off">${lang === 'ja' ? '接続すると値を表示します。' : 'Connect to see values.'}</pre>
<script src="${cdn}"></script>
<script>
${js}
</script>
</html>`;
}
const helloCore = script('core', helloBody);
const helloInsole = script('insole', pressureBody, { options: '{ streamingMode: 4 }' });
const helloSimulator = script('insole', pressureBody, { exports: 'createInsoleSimulator', factory: "createInsoleSimulator(0, { preset: 'walk' })", simulator: true, options: '{ streamingMode: 4 }' });
const recipe = (id, label, explanation, snippet, run) => ({ id, label, blocks: [prose(explanation.ja, explanation.en), code(label, snippet, run)] });

const recipes = [
  recipe('step', t('歩を検出', 'Detect a step'), t('靴に付けたCOREの歩数更新を使います。valueは累計歩数です。ジャンプ専用の判定ではありません。', 'Use step-count updates from a shoe-mounted CORE. value is the cumulative step count; this is not a jump detector.'), script('core', `ble.on('steps_number', ({ value }) => show({ steps: value }));`, { mode: 'STEP_ANALYSIS' }), 'GAME-DDR/'),
  recipe('tilt', t('傾きで操作', 'Tilt control'), t('rollはX軸回転のradです。±0.6 radを操作範囲にする値は、このアプリの調整値です。取り付けた向きで左右を確認します。センサーがないときは、スライダーを選んで矢印キーで操作できます。', 'roll is rotation about X in radians. The ±0.6 rad control range is an application choice. Check left and right with your mounting orientation. Without a sensor, focus the slider and use the arrow keys.'), script('core', `const cursor = document.createElement('input');
cursor.type = 'range'; cursor.min = '-1'; cursor.max = '1'; cursor.step = '0.01';
cursor.value = '0'; cursor.style.minHeight = '44px'; cursor.style.width = '100%';
cursor.setAttribute('aria-label', 'Cursor / カーソル'); output.after(cursor);
function move(position, source) {
  cursor.value = String(Math.max(-1, Math.min(1, position)));
  show({ position: Number(cursor.value), source });
}
ble.on('euler', ({ roll }) => move(roll / 0.6, 'sensor'));
cursor.oninput = () => move(Number(cursor.value), 'keyboard / touch');`), 'motion-basics/'),
  recipe('chart', t('ライブグラフ', 'Live chart'), t('加速度XをGで描きます。最新120点だけを保持し、描画は画面の更新に合わせます。横軸は受信サンプルの順序です。', 'Plot acceleration X in G. Keep only 120 samples and draw on the display frame. The horizontal axis is received sample order.'), script('core', `const canvas = document.createElement('canvas');
canvas.width = 320; canvas.height = 160;
canvas.style.maxWidth = '100%';
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Acceleration X, G');
output.after(canvas);
const ctx = canvas.getContext('2d');
const values = [];
ble.on('converted_acc', ({ x }) => {
  values.push(x); if (values.length > 120) values.shift();
  show({ x, unit: 'G' });
});
let frame;
function draw() {
  ctx.fillStyle = '#04060f'; ctx.fillRect(0, 0, 320, 160);
  ctx.strokeStyle = '#22e3ff'; ctx.beginPath();
  values.forEach((x, i) => {
    const px = i * 320 / 119, py = 80 - x * 5;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke(); frame = requestAnimationFrame(draw);
}`, { start: 'cancelAnimationFrame(frame); draw();', stop: 'cancelAnimationFrame(frame);' }), 'SENSOR-DASHBOARD/'),
  recipe('csv', t('CSVに保存', 'Record CSV'), t('最大1万サンプルをメモリに保持し、停止ボタンで保存します。時刻はepoch ms、加速度はGです。COREの古い形式に時刻が無い場合は空欄にします。欠損を確認しながらデバイス内のデータを回収する場合は、FIFOを検討します。', 'Keep up to 10,000 samples in memory and save on Stop. Time is epoch ms and acceleration is G. Leave time empty for older CORE packets without timestamps. Consider FIFO when recording continuity matters.'), script('core', `const rows = ['timestamp_ms,x_G,y_G,z_G'];
ble.on('converted_acc', (acc) => {
  if (rows.length <= 10000) rows.push([acc.timestamp ?? '', acc.x, acc.y, acc.z].join(','));
  show({ samples: rows.length - 1, limit: 10000 });
});`, { exports: 'downloadCsv', stop: "downloadCsv(rows.join('\\n'), 'acceleration.csv');" }), 'lab-recorder/'),
  recipe('gait', t('歩容解析', 'Gait values'), t('INSOLEの1歩分をまとめて受けます。距離はm、立脚期・遊脚期はs、足角度は°です。nullは欠けた値なので、0に置き換えません。SDKでは20260924以降のFWを歩検出時だけ通知する形式として扱います。', 'Receive an aggregated INSOLE step. Distance is m, stance/swing time is s and foot angle is degrees. Preserve null for missing values. The SDK treats firmware dated 20260924 or later as step-only notification format.'), script('insole', `const gait = new InsoleGait(ble);
gait.onGait = (_id, row) => show({
  step: row.step_number, distanceM: row.distance_m,
  stanceS: row.stance_phase_s, swingS: row.swing_phase_s,
  footAngleDeg: row.foot_angle_deg
});`, { exports: 'InsoleGait', start: "if (!await gait.start()) show('Gait unavailable / 歩容解析を開始できません');", stop: 'await gait.stop();' }), 'gait-report/'),
  recipe('pressure', t('圧力分布と中心', 'Pressure map & CoP'), t('6点の部位名と荷重Nを表示します。圧力中心（CoP）は、SDKのcomputeCoPにADC生値を渡して求めます。校正した荷重Nで重み付けした中心とは異なります。右足の例です。左足はmirrorForSide(layout, \'left\')にします。座標は足長を約1とする無次元です。配置は接続後のsensor_layoutを使い、入力の合計が1未満または無効なら中心を表示しません。FW不明時の配置はINSL1.0へ戻るので、実物の版を確認します。', 'Show six named zones and loads in N. The SDK’s computeCoP takes raw ADC values here; this is not a centre weighted by calibrated loads in N. This example is for the right foot; use mirrorForSide(layout, \'left\') for the left. Coordinates are dimensionless, with foot length roughly 1. Use sensor_layout after connection and hide CoP if the total input is below 1 or invalid. Unknown firmware falls back to INSL1.0 layout; verify the actual revision.'), script('insole', `const { computeCoP, mirrorForSide } = OrpheInsoleUtils;
const canvas = document.createElement('canvas');
canvas.width = 240; canvas.height = 320;
canvas.style.maxWidth = '100%';
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Six pressure sensors and centre of pressure');
output.after(canvas);
const ctx = canvas.getContext('2d');
ble.on('*', (sample) => {
  const press = sample.press, loads = sample.converted_press;
  if (!press || !loads || !ble.profile.sensor_layout) return;
  const layout = mirrorForSide(ble.profile.sensor_layout, 'right');
  const cop = computeCoP(press.values, layout);
  ctx.fillStyle = '#04060f'; ctx.fillRect(0, 0, 240, 320);
  layout.forEach((point, i) => {
    ctx.beginPath(); ctx.fillStyle = '#22e3ff';
    ctx.arc(120 + point.x * 240, 160 - point.y * 320,
      4 + Math.min(16, press.values[i] / 700), 0, Math.PI * 2); ctx.fill();
  });
  if (cop.isValid) {
    ctx.fillStyle = '#b6ff3c';
    ctx.fillRect(117 + cop.x * 240, 157 - cop.y * 320, 6, 6);
  }
  const labels = OrpheInsoleUtils.pressureSensorLabelsFor(ble.profile.hardware_revision);
  const zones = loads.values.map((loadN, i) => ({ zone: labels[i].ja + ' / ' + labels[i].en, loadN }));
  show({ zones, rawCop: cop.isValid ? { x: cop.x, y: cop.y } : null });
});`, { exports: 'OrpheInsoleUtils', options: '{ streamingMode: 4 }' }), 'SENSOR-DASHBOARD/'),
  recipe('two', t('2台を接続', 'Two devices'), t('左右それぞれにボタンを用意し、選択画面を1回ずつ開きます。idはアプリのスロットで、左右を自動判定しません。重複したデバイスの選択をガードします。', 'Give each side its own button and chooser. id is an application slot, not automatic left/right detection. Guard against assigning the same device twice.'), script('core', `const right = new OrpheCoreInsole({
  profile: coreProfile(), id: 1,
  deviceGuard: (device) => device.id === ble.transport.device?.id ? 'Already assigned / 割り当て済みです' : null
});
const rightButton = document.createElement('button');
rightButton.id = 'right';
rightButton.textContent = 'Connect right / 右を接続';
rightButton.style.minHeight = '44px'; stop.after(rightButton);
const pair = { left: null, right: null };
right.on('converted_acc', (acc) => { pair.right = acc.x; show(pair); });
ble.on('converted_acc', (acc) => { pair.left = acc.x; show(pair); });
rightButton.onclick = async () => {
  if (!window.isSecureContext || !navigator.bluetooth) return show('Use Chrome / Edge or Bluefy on iOS');
  rightButton.disabled = true;
  try { await right.begin('SENSOR_VALUES', { forceDeviceSelection: true }); }
  catch (error) { show(String(error)); }
  finally { rightButton.disabled = false; }
};`, { factory: "new OrpheCoreInsole({ profile: coreProfile(), id: 0, deviceGuard: (device) => device.id === right.transport.device?.id ? 'Already assigned / 割り当て済みです' : null })", stop: 'right.stop();' }), 'CORETOOLKIT-STARTER/'),
  recipe('bridge', t('ページ間で共有', 'Share between pages'), t('同じオリジン・同じスロットで使います。接続を所有するprimaryタブを開いたまま、別のタブがsecondaryとして受信します。ページ移動後も接続が必ず残る仕組みではありません。ゲーム切り替えはHUBを土台にします。', 'Use the same origin and slot. Keep the primary tab that owns BLE open; another tab receives as secondary. This does not guarantee connection survival after navigation. Start from HUB for switching games.'), script('core', helloBody, { options: '{ useSharedBridge: true }', start: 'show({ role: ble.sharedBridgeRole });' }), 'HUB/'),
  recipe('replay', t('記録を再生', 'Replay frames'), t('記録データをframesに変換して渡せます。この4フレームは手書きの動作確認用データです。tはこのシミュレータでは再生間隔に使いません。accはG、gyroは°/s、pressはADC生値です。CSVを直接読むAPIではありません。', 'Convert recorded data into frames. These four frames are authored test data: this simulator does not use t for playback timing; acc in G, gyro in °/s and press in raw ADC units. This is not a direct CSV-import API.'), script('insole', pressureBody, { exports: 'createInsoleSimulator', simulator: true, factory: `createInsoleSimulator(0, { loop: true, frames: [
  { t: 0, acc: { x: 0, y: 0, z: 1 }, gyro: { x: 0, y: 0, z: 0 }, quat: { w: 1, x: 0, y: 0, z: 0 }, press: [300, 400, 500, 600, 700, 800] },
  { t: 20, acc: { x: 0.1, y: 0, z: 1 }, gyro: { x: 0, y: 0, z: 0 }, quat: { w: 1, x: 0, y: 0, z: 0 }, press: [800, 700, 600, 500, 400, 300] },
  { acc: { x: 0.2, y: 0, z: 1 }, press: [900, 1200, 1500, 1800, 2100, 2400] },
  { acc: { x: 0.3, y: 0, z: 1 }, press: [2400, 2100, 1800, 1500, 1200, 900] }
] })`, options: '{ streamingMode: 4 }' }), 'data-modes/'),
  recipe('fifo', t('FIFOで収録', 'FIFO recording'), t('FIFOはデバイス内のバッファからデータを回収します。COREはFW 20260125以降、INSOLEは20260510以降がSDKの条件です。未知のFWは対応確定ではありません。欠損はonDataLossで受け、停止完了後にCSVを保存します。', 'FIFO retrieves buffered samples from the device. SDK thresholds are CORE firmware 20260125 and INSOLE 20260510. Unknown firmware is not confirmed support. Handle onDataLoss and export only after stop completes.'), script('insole', `const fifo = new FifoRecorder(ble, { stopOnLoss: true });
fifo.onSamples = (_id, samples) => show({ samples: samples.length });
fifo.onDataLoss = (info) => show({ dropped: info.dropped });`, { exports: 'FifoRecorder', start: "if (!await fifo.start()) show('FIFO unavailable / FIFOを開始できません');", stop: "await fifo.stop(); fifo.download('capture.csv');" }), 'fifo-guide/'),
];

const migrationRows = [
  ['new Orphe(0) / new OrpheInsole(0)', 'new OrpheCoreInsole({ profile: coreProfile(), id: 0 }) / insoleProfile()'],
  ['ble.setup()', t('不要です。', 'Not needed.')],
  ['gotAcc / gotConvertedAcc / gotEuler', "on('acc', …) / on('converted_acc', …) / on('euler', …)"],
  ['gotBLEFrequency / lostData(serial, prev)', "on('ble_frequency', …) / on('lost_data', ({ serial, prev }) => …)"],
  ['gotData(data, uuid)', 'onRaw((uuid, data) => …)'],
  ['onConnect / onDisconnect / onError', "onEvent('onConnect', …) / onEvent('onDisconnect', …) / onEvent('onError', …)"],
  ['setLED / setLEDBrightness / setMountPosition', 'commands.setLED / commands.setLEDBrightness / commands.setMountPosition (CORE)'],
  ['resetMotionSensorAttitude / resetAnalysisLogs', 'commands.resetAttitude (CORE) / commands.resetAnalysisLogs'],
  ['getDeviceInformation / setDeviceInformation', 'commands.readDeviceInformation / commands.writeDeviceInformation (CORE)'],
  ['setDataStreamingMode(m)', 'commands.setDataStreamingMode(m) (INSOLE)'],
  ['device_information / streaming_mode', 'profile.device_information / profile.streaming_mode'],
  ['pressure_calibration / getPressureCalibration()', 'profile.pressure_calibrations / commands.fetchPressureCalibrations()'],
  ['notification_type', 'lastBeginType'],
  ['read / write / startNotify / stopNotify', 'transport.read / transport.write / transport.startNotify / transport.stopNotify'],
  ['bluetoothDevice / forgetLastBluetoothDevice()', 'transport.device / transport.forgetRememberedDevice()'],
  ['getDateTime() / syncCoreTime()', 'readDateTime() / syncTime()'],
  ['OrpheInsoleFifo / OrpheInsoleGait / OrpheInsoleSimulator', 'FifoRecorder / InsoleGait / createInsoleSimulator()'],
  ['useSharedBridge / _isBridgeSecondary (CORE旧版)', "begin(…, { useSharedBridge: true }) / sharedBridgeRole === 'secondary'"],
];
const forkRows = [
  [t('接続と生データを調べる', 'Inspect connection and bytes'), 'TERMINAL/', 'getting-started', 'beginner'],
  [t('LEDを動かす', 'Control an LED'), 'LIGHT/', 'getting-started', 'beginner'],
  [t('2台の接続UIを作る', 'Build a two-device UI'), 'CORETOOLKIT-STARTER/', 'getting-started', 'beginner'],
  [t('姿勢・軸を学ぶ／3D表示', 'Learn axes / render in 3D'), 'motion-basics/', 'sensor-basics', 'beginner'],
  [t('ライブグラフを作る', 'Build a live chart'), 'SENSOR-DASHBOARD/', 'sensor-basics', 'beginner'],
  [t('体の動きで遊ぶ', 'Make motion-controlled play'), 'UDON/', 'playable-app', 'beginner'],
  [t('動き出しを判定するゲーム', 'Detect movement onset'), 'GAME-SUPER-START/', 'virtual-sports', 'intermediate'],
  [t('歩容を分析する', 'Analyse gait'), 'gait-report/', 'gait-analysis', 'intermediate'],
  [t('FIFOの回収を学ぶ', 'Learn FIFO retrieval'), 'fifo-guide/', 'recording-analysis', 'intermediate'],
  [t('研究用に収録する', 'Record for research'), 'lab-recorder/', 'recording-analysis', 'advanced'],
  [t('配信モードを比較する', 'Compare streaming modes'), 'data-modes/', 'developer-tool', 'advanced'],
  [t('ゲームを切り替える', 'Switch between games'), 'HUB/', 'getting-started', 'beginner'],
].map(([want, path, category, difficulty]) => [want, t(`<a href="${examples + path}">${path.slice(0, -1)}を開く</a> · <a href="${source + path}">ソース</a>`, `<a href="${examples + path}">Open ${path.slice(0, -1)}</a> · <a href="${source + path}">Source</a>`), category, difficulty]);

const page = {
  id: 'develop', path: 'develop/',
  title: t('つくる | ORPHE-CORE-INSOLE.js', 'Build | ORPHE-CORE-INSOLE.js'),
  description: t('1つのHTMLから、センサー値、歩容、圧力を使うアプリへ。ORPHE CORE / ORPHE INSOLEの開発ガイド。', 'Start with one HTML file, then build with motion, gait and pressure. A developer guide for ORPHE CORE and ORPHE INSOLE.'),
  hero: { eyebrow: 'BUILD / SDK v0.6.0', title: t('センサーの値で、<br>アプリをつくる。', 'Build with<br>sensor data.'), lead: t('まずは、値をひとつ画面に出すところから。ゲームの操作にも、計測の記録にも、そのまま使えるコードを用意しています。', 'Start by putting one value on screen. From there, the code is ready for game controls or for recordings you can analyse.'), actions: [{ label: t('値を1つ表示する', 'Show a value'), href: '#quick-start', kind: 'primary', event: 'build-hello' }, { label: t('ゲームをつくる', 'Make a game'), href: '#recipes', kind: 'ghost' }, { label: t('記録して分析する', 'Record data'), href: '#recording', kind: 'ghost' }], figure: { variant: 'photo', src: 'assets/images/site/develop/hero-orientation.jpg', alt: t('ORPHE INSOLE の姿勢データで3Dのシューズが傾く画面と、pitch・roll・yaw の値、姿勢を受け取るコード（Showcase のデモ再生）', 'A 3D shoe tilting with ORPHE INSOLE orientation data, with pitch, roll and yaw readouts and the code that receives them (Showcase demo playback)') } },
  toc: true,
  sections: [
    section('quick-start', '01 / HELLO, SENSOR', t('まずは、値をひとつ表示する', 'Put your first value on screen'), t('下の HTML を index.html として保存し、HTTPS か localhost で開いてください。「接続する」ボタンからセンサーを選べます。', 'Save the HTML as index.html and serve it over HTTPS or localhost. Pick your sensor from the Connect button.'), [
      { type: 'callout', tone: 'info', title: t('対応ブラウザ', 'Supported browsers'), body: t('Web Bluetooth対応のChrome / Edge（デスクトップ・Android）、iOSではBluefyを使います。Safari / Firefoxでは実機接続を開始せず、対応ブラウザを案内します。シミュレータはBluetooth不要です。', 'Use Web Bluetooth in Chrome / Edge on desktop or Android, or Bluefy on iOS. The sample explains browser requirements in Safari / Firefox instead of starting a hardware connection. The simulator needs no Bluetooth.') },
      { type: 'tabs', id: 'hello-device', tabs: [
        { id: 'core', label: t('ORPHE CORE', 'ORPHE CORE'), blocks: [code(t('Hello, sensor · CORE', 'Hello, sensor · CORE'), t(html(helloCore, 'ja'), html(helloCore, 'en')), 'SENSOR-DASHBOARD/', 'html')] },
        { id: 'insole', label: t('ORPHE INSOLE', 'ORPHE INSOLE'), blocks: [code(t('Hello, sensor · INSOLE', 'Hello, sensor · INSOLE'), t(html(helloInsole, 'ja'), html(helloInsole, 'en')), 'SENSOR-DASHBOARD/', 'html')] },
        { id: 'simulator', label: t('デバイスなし', 'No device'), blocks: [prose('INSOLEの合成歩行データです。実機の計測結果ではありません。FIFO・歩容解析・校正係数の応答は再現しません。', 'Synthetic INSOLE walking data, not a real measurement. FIFO, gait-analysis responses and calibration replies are not simulated.'), code(t('Hello, sensor · シミュレータ', 'Hello, sensor · Simulator'), t(html(helloSimulator, 'ja'), html(helloSimulator, 'en')), 'data-modes/', 'html')] },
      ] },
      table([t('コードの役割', 'What each line does'), t('意味', 'Meaning')], [
        ['script src', t('SDKの版を固定して読み込みます。新APIはOrpheCoreInsoleJSに入ります。', 'Load a pinned SDK version. New APIs live in OrpheCoreInsoleJS.')],
        ['coreProfile() / insoleProfile()', t('デバイスごとの通信・データ形式を選びます。省略時は自動判別です。', 'Select device-specific communication and parsing. Omission enables automatic detection.')],
        ['new OrpheCoreInsole({ profile, id: 0 })', t('接続を管理するオブジェクトを作ります。この時点では接続しません。', 'Create a connection controller. This does not connect yet.')],
        ["on('converted_acc', …) / on('converted_press', …)", t('値が届くたびに呼ぶ関数を登録します。COREはG、INSOLEはNを表示します。', 'Register the function called for each value. CORE displays G; INSOLE displays N.')],
        ['textContent / JSON.stringify', t('数値を文字にして表示します。ネットワークへ送りません。', 'Render the numbers as text. No data is uploaded.')],
        ['onEvent', t('エラーや切断を表示します。', 'Show errors and disconnects.')],
        ['connect.onclick / try / catch', t('利用者のクリックから接続し、キャンセルや失敗を表示します。', 'Connect from a user click and display cancellation or failure.')],
        ["begin('SENSOR_VALUES', …)", t('選択画面、接続、設定、通知の購読を行います。streamingMode: 4はINSOLEの全センサーです。', 'Choose, connect, configure and subscribe. streamingMode: 4 requests all INSOLE sensors.')],
        ['stop.onclick / ble.stop()', t('停止ボタンで接続を終了します。', 'End the connection from Stop.')],
      ]),
    ]),
    section('four-ideas', '02 / THE FOUR IDEAS', t('受け取る値と単位を選ぶ', 'Choose data and units'), t('通信の細部はSDKが受け持ちます。アプリは、必要な値と、その値で何をするかを決めます。', 'The SDK handles transport details. Your application chooses the values and what to do with them.'), [
      prose('IMUは加速度・角速度などを測るセンサーです。FW（ファームウェア）はデバイス本体を動かすソフトウェアです。', 'An IMU measures motion such as acceleration and angular velocity. Firmware (FW) is the software running on the device.'),
      { type: 'cards', columns: 4, items: [
        { eyebrow: '01 / CONNECT', title: t('接続する', 'Connect'), body: t('ボタンからbegin()を呼びます。HTTPS / localhostと利用者のデバイス選択が必要です。2台は別のidで管理します。', 'Call begin() from a button. Use HTTPS / localhost and the device chooser. Use distinct ids for two devices.') },
        { eyebrow: '02 / CHOOSE', title: t('選ぶ', 'Choose'), body: t('profileは機種、modeは受け取る内容です。COREで種別を省略するとSTEP_ANALYSISなので、加速度にはSENSOR_VALUESを指定します。', 'A profile selects the device type; a mode selects data. CORE defaults to STEP_ANALYSIS, so request SENSOR_VALUES for acceleration.') },
        { eyebrow: '03 / RECEIVE', title: t('受ける', 'Receive'), body: t('on()に関数を渡します。返される関数を呼ぶと購読解除できます。1パケットに複数サンプルが入る場合があります。', 'Pass a function to on(). Call its return value to unsubscribe. A packet can contain several samples.') },
        { eyebrow: '04 / SEND', title: t('送る', 'Send'), body: t('接続後にcommandsを呼びます。LEDや設定は機種ごとに違います。', 'Call commands after connecting. LED controls and settings differ by device.') },
      ] },
      table([t('デバイス／モード', 'Device / mode'), t('届く値', 'Values'), t('頻度', 'Rate'), t('SDKのFW条件', 'SDK firmware condition')], [
        ['CORE · SENSOR_VALUES', t('加速度・角速度・姿勢', 'Acceleration, angular velocity, orientation'), t('既存ページ: 50–200 Hz。header 50は200 Hz、複数フレームを配送します。', 'Existing page: 50–200 Hz. Header 50 carries 200 Hz samples in batches.'), t('モード一覧の下限日なし', 'No minimum date in modes')],
        ['CORE · STEP_ANALYSIS', t('歩数・歩容・ストライド・プロネーション', 'Steps, gait, stride, pronation'), t('歩数更新に応じます。固定30 Hzではありません。', 'On step updates; not a fixed 30 Hz.'), t('下限日なし／COREの既定', 'No minimum date / CORE default')],
        ['CORE · STEP_ANALYSIS_AND_SENSOR_VALUES', t('上の両方', 'Both streams above'), t('それぞれのストリームに従います。', 'Each stream keeps its own timing.'), t('下限日なし', 'No minimum date')],
        ['INSOLE · SENSOR_VALUES / 4', t('姿勢・加速度・角速度・圧力', 'Orientation, acceleration, angular velocity, pressure'), '100 Hz / 50 packets/s', t('下限日なし／INSOLEの既定', 'No minimum date / INSOLE default')],
        ['INSOLE · SENSOR_VALUES / 3', t('加速度・角速度・圧力（姿勢なし）', 'Acceleration, angular velocity, pressure; no orientation'), '200 Hz / 50 packets/s', t('下限日なし', 'No minimum date')],
        ['INSOLE · SENSOR_VALUES / 1', t('姿勢・加速度・角速度（圧力なし）', 'Orientation, acceleration, angular velocity; no pressure'), '200 Hz / 50 packets/s', t('下限日なし', 'No minimum date')],
        ['INSOLE · InsoleGait', t('1歩単位の歩容', 'Aggregated gait per step'), t('FW 20260924以降は歩検出時だけ。旧FWは常時送信を集約します。', 'From FW 20260924: step-only packets. Older streams are aggregated.'), t('STEP_ANALYSISのモード下限日なし', 'No minimum date for the mode')],
        ['CORE / INSOLE · FifoRecorder', t('加速度・角速度、INSOLEは圧力も。姿勢は含みません。', 'Acceleration and angular velocity, plus pressure on INSOLE; no orientation.'), t('内部の時間計算は約208 Hz。CSVの時刻列は互換のため5 ms刻みです。framesPerPacketでフレーム数を確認します。', 'Internal timing uses about 208 Hz; CSV timestamps retain 5 ms steps for compatibility. Check framesPerPacket.'), 'CORE ≥ 20260125 / INSOLE ≥ 20260510'],
      ]),
      prose('<code>availableModes</code>は接続して取得したFW情報で絞り込みます。FW不明時は候補に出ても対応保証ではありません。<code>STREAMING_4</code>をbegin()へ直接渡さず、<code>SENSOR_VALUES</code>と<code>streamingMode: 4</code>を使います。', '<code>availableModes</code> filters using firmware read from the device. A listed mode with unknown firmware is not confirmed support. Do not pass <code>STREAMING_4</code> directly to begin(); use <code>SENSOR_VALUES</code> with <code>streamingMode: 4</code>.'),
      table([t('フィールド', 'Field'), t('単位と注意', 'Units and meaning')], [
        ['acc / gyro', t('−1〜1の正規化値です。物理単位にはconverted_*を使います。', 'Normalised −1 to 1. Use converted_* for physical units.')],
        ['converted_acc / converted_gyro', t('G / °/s。加速度には重力が含まれます。', 'G / °/s. Acceleration includes gravity.')],
        ['quat / euler', t('quatはw,x,y,z。eulerはroll=X、pitch=Y、yaw=Zの回転、radです。', 'quat uses w,x,y,z. euler is roll about X, pitch about Y and yaw about Z, in radians.')],
        ['press / converted_press', t('6chのADC生値 / N。Paではありません。FW 20260428以降は個体別係数を取得し、利用できないchは既定式へ戻ります。', 'Six raw ADC channels / N, not Pa. From firmware 20260428, individual calibration is fetched; unavailable channels use the default formula.')],
        ['timestamp / serial_number / packet_number', t('epoch ms / パケット通し番号 / パケット内フレーム番号。CORE header 40には時刻がありません。eulerにはスタンプを付けないので、時刻が必要ならon(\'*\', …)でサンプルを受けます。', 'Epoch ms / packet serial / frame index. CORE header 40 has no timestamp. euler is unstamped; use on(\'*\', …) for the whole sample when timing matters.')],
        ['ble_frequency / lost_data', t('通知の実測Hz / serial欠損。サンプルHzと通知Hzを混同しません。', 'Measured notification Hz / serial loss. Notification rate differs from sample rate.')],
      ]),
      prose('軸の向きは<a href="start/#axes">はじめる</a>の図で確かめられます。CORE 3.0 の roll・pitch・yaw は X・Y・Z 軸まわりの回転で、Euler 角の単位は rad です（motion-basics の README より）。取り付けの向きは実機で確認し、INSOLE の IMU の軸がそのまま同じとは考えないでください。圧力中心（CoP）は右足を基準にした足ローカル座標の無次元値で、+y がつま先、+x が内側です。左足は左右を反転して扱います。', 'See the figure in <a href="start/#axes">Get started</a> for the axis directions. On CORE 3.0, roll, pitch and yaw rotate about X, Y and Z, and Euler angles are in radians (from the motion-basics README). Check the mounting on hardware and do not assume INSOLE IMU axes are the same. The centre of pressure (CoP) is a dimensionless value in right-foot local coordinates: +y toward the toe, +x medial. Mirror it for the left foot.'),
      table([t('送る操作', 'Command'), t('対象と意味', 'Device and meaning')], [
        ['commands.setLED(on, pattern) / setLEDBrightness(value)', t('CORE: 点灯パターン0〜4、明るさ0〜255。', 'CORE: pattern 0–4; brightness 0–255.')],
        ['commands.setRange({ acc, gyro })', t('CORE: accは2/4/8/16 G、gyroは250/500/1000/2000 °/s。', 'CORE: acc 2/4/8/16 G; gyro 250/500/1000/2000 °/s.')],
        ['commands.setMountPosition(position)', t('CORE: 0 左足背、1 右足背、2 左足底、3 右足底。idとは別です。', 'CORE: 0 left instep, 1 right instep, 2 left sole, 3 right sole. Separate from id.')],
        ['commands.readDeviceInformation() / writeDeviceInformation(settings)', t('読取は両方。新APIの設定書込はCOREです。INSOLEにCOREのLED APIを使いません。', 'Read on both; the new settings-write API is CORE-only. Do not use CORE LED APIs on INSOLE.')],
        ['commands.resetAttitude() / resetAnalysisLogs()', t('姿勢リセットはCORE。解析ログのリセットは両方です。', 'Attitude reset is CORE-only. Analysis-log reset is available on both.')],
        ['commands.setDataStreamingMode(1 | 3 | 4)', t('INSOLE: 接続中のモード切り替え。', 'INSOLE: switch streaming mode while connected.')],
        ['commands.fetchPressureCalibrations() / syncTime()', t('INSOLEの係数再取得 / 両機種の時刻同期。', 'Refetch INSOLE calibration / synchronise time on either device.')],
      ]),
      code(t('接続してLEDを点灯', 'Connect and light the LED'), script('core', helloBody, { start: 'await ble.commands.setLED(true, 0);' }), 'LIGHT/'),
    ]),
    section('recipes', '03 / RECIPES', t('動きをゲームの操作にする', 'Turn motion into controls'), t('各コードはHello, sensorの内側のscriptを丸ごと置き換えます。接続・停止ボタンとoutputは残します。実例へのリンクは、機能を広げるための土台です。', 'Replace the complete inline script in Hello, sensor with a recipe. Keep its Connect, Stop and output elements. Linked examples are starting points for extending the feature.'), [
      { type: 'tabs', id: 'recipe-choice', tabs: recipes },
      { type: 'callout', tone: 'tip', title: t('描画ライブラリで表示する', 'Display with a drawing library'), body: t('p5.jsやthree.jsでも、最新の値を変数に保存し、描画ループで使います。下の2つは、既に読み込み済みのp5.js / three.jsプロジェクト用の接続関数です。ライブラリ自体はこのページでは読み込みません。', 'For p5.js or three.js, store the latest value and use it in the render loop. The next two adapters are for projects that already load those libraries; this page does not load them.') },
      code(t('p5.jsのsketchへ接続', 'Connect a p5.js sketch'), `const { OrpheCoreInsole, coreProfile } = OrpheCoreInsoleJS;
function connectP5(sketch, button, output) {
  const ble = new OrpheCoreInsole({ profile: coreProfile() });
  let roll = 0;
  ble.on('euler', (euler) => { roll = euler.roll; });
  sketch.setup = () => sketch.createCanvas(320, 240);
  sketch.draw = () => {
    sketch.background(4, 6, 15);
    sketch.fill(34, 227, 255);
    sketch.circle(160 + Math.max(-1, Math.min(1, roll)) * 120, 120, 24);
  };
  button.onclick = () => ble.begin('SENSOR_VALUES').catch((error) => { output.textContent = String(error); });
  return () => ble.stop();
}
// In your p5 instance callback: const stopSensor = connectP5(p, connectButton, statusElement);`, 'CORETOOLKIT-STARTER/', 'js', t('rollはradです。起動例: p5のインスタンス関数へ渡されたpと、接続ボタン・状態表示要素をconnectP5へ渡します。', 'roll is in radians. Call connectP5 with the p object in your p5 instance callback, a connection button and a status element.')),
      code(t('three.jsのmeshへ接続', 'Connect a three.js mesh'), `const { OrpheCoreInsole, coreProfile } = OrpheCoreInsoleJS;
function connectThree(mesh, button, output) {
  const ble = new OrpheCoreInsole({ profile: coreProfile() });
  ble.on('quat', (q) => {
    mesh.quaternion.set(q.x, q.y, q.z, q.w).normalize();
  });
  button.onclick = () => ble.begin('SENSOR_VALUES').catch((error) => { output.textContent = String(error); });
  return () => ble.stop();
}
// After creating your mesh: const stopSensor = connectThree(mesh, connectButton, statusElement);`, 'motion-basics/', 'js', t('SDKはw,x,y,z、three.jsのsetはx,y,z,wです。これはセンサー座標の姿勢です。モデルの前・上との対応を実機で合わせ、描画は既存のループで行います。', 'The SDK uses w,x,y,z; three.js set uses x,y,z,w. This is sensor-space orientation. Align it with your model on hardware and render in your existing loop.')),
      code(t('保存した加速度CSVを再生', 'Replay a recorded acceleration CSV'), `const { createInsoleSimulator } = OrpheCoreInsoleJS;
const output = document.getElementById('output');
const input = document.createElement('input');
input.type = 'file'; input.accept = '.csv,text/csv';
input.setAttribute('aria-label', 'Acceleration CSV / 加速度CSV');
input.style.minHeight = '44px'; output.before(input);
let replay;
function parseAccelerationCsv(text) {
  const lines = text.trim().split(/\\r?\\n/);
  if (lines.shift() !== 'timestamp_ms,x_G,y_G,z_G') throw new Error('Use the CSV recording recipe / CSV保存の例のファイルを使ってください');
  return lines.map((line) => {
    const cells = line.split(',');
    const [x, y, z] = cells.slice(1).map(Number);
    if (cells.length !== 4 || cells.slice(1).some(cell => !cell.trim()) || ![x, y, z].every(Number.isFinite)) throw new Error('Invalid acceleration row');
    return { acc: { x, y, z } };
  });
}
document.getElementById('connect').onclick = async () => {
  try {
    if (!input.files[0]) throw new Error('Choose a CSV / CSVを選んでください');
    if (input.files[0].size > 2000000) throw new Error('File limit: 2 MB');
    replay?.stop();
    const frames = parseAccelerationCsv(await input.files[0].text());
    if (frames.length < 4) throw new Error('At least 4 rows required');
    replay = createInsoleSimulator(0, { frames, loop: true });
    replay.on('converted_acc', ({ x, y, z }) => {
      output.textContent = JSON.stringify({ x, y, z, unit: 'G', mode: 'replay' });
    });
    await replay.begin('SENSOR_VALUES', { streamingMode: 3 });
  } catch (error) { output.textContent = String(error); }
};
document.getElementById('stop').onclick = () => replay?.stop();`, 'data-modes/', 'js', t('このページのCSV保存例で作ったファイルをローカルで読みます。送信しません。加速度だけを仮想INSOLEで200サンプル/秒で順に再生します。元の時刻・通知間隔は再現しません。FIFO CSVやN単位の圧力をこの入力へ混ぜません。', 'Reads a file from this page’s CSV recipe locally, without uploading. Replays only acceleration through a virtual INSOLE at 200 samples/s in row order; original timestamps and arrival intervals are not reproduced. Do not feed FIFO CSVs or pressure values in N into this input.')),
    ]),
    section('examples', '04 / START FROM AN EXAMPLE', t('いちばん近いサンプルから始める', 'Start from the closest example'), t('カテゴリと難易度はexamplesリポジトリのcatalog.jsonに基づきます。掲載は実機検証の完了を意味しません。', 'Categories and difficulty come from the examples repository catalog.json. Inclusion does not mean hardware verification is complete.'), [
      table([t('作りたいもの', 'I want to make'), t('実行／ソース', 'Run / source'), t('カテゴリ', 'Category'), t('難易度', 'Difficulty')], forkRows),
      prose(`<a href="${examples}ASSET-KIT/">ASSET KIT</a>でキャラクターや会場用の素材を探せます。exampleを追加するときは<a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE/blob/main/AGENTS.md">AGENTS.md</a>とREADMEの追加手順を読みます。作成情報・前提仕様を残し、未確認のFWを対応済み・動作確認済みにしません。`, `<a href="${examples}ASSET-KIT/">ASSET KIT</a> provides character and venue assets. Before adding an example, read <a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE/blob/main/AGENTS.md">AGENTS.md</a> and the README contribution steps. Record authorship and assumptions; never label unverified firmware as supported or tested.`),
    ]),
    section('ai', '05 / BUILD WITH AI', t('AI には、SDK の仕様ごと渡す', 'Give your AI assistant the SDK contract'), t('SDK名だけでは、古いOrphe APIや存在しない機能が混ざることがあります。版、資料、使うデバイス、欲しい値を一緒に伝えます。', 'A name alone can lead to older Orphe APIs or invented features. Supply the version, sources, device and required data together.'), [
      prose('<a href="llms.txt">llms.txtを開く</a>：SDKの入口、単位、モード、落とし穴を短くまとめたAI向け資料です。', '<a href="llms.txt">Open llms.txt</a>: a compact guide to SDK entry points, units, modes and pitfalls for coding assistants.'),
      { type: 'callout', tone: 'info', title: t('そのまま渡せる依頼文', 'A prompt to paste'), body: t('ORPHE-CORE-INSOLE.js v0.6.0で、ORPHE CORE 1台の傾きを表示するHTMLを作ってください。まずこのサイトのllms.txt、README、src/index.ts、src/profiles/core.tsを読み、存在するAPIだけを使ってください。接続はボタンからbegin(\'SENSOR_VALUES\')、角度はeulerのradです。非対応ブラウザ・キャンセル・切断も表示してください。外部追跡を追加せず、デバイス名や生データを送信しないでください。軸の向きやFW対応を推測せず、実機で確認する項目を最後に列挙してください。', 'Build one HTML page showing tilt from one ORPHE CORE with ORPHE-CORE-INSOLE.js v0.6.0. First read this site’s llms.txt, README, src/index.ts and src/profiles/core.ts. Use only existing APIs. Call begin(\'SENSOR_VALUES\') from a button; euler angles are radians. Show unsupported-browser, cancellation and disconnect states. Add no external tracking; upload no device names or raw data. Do not guess axis directions or firmware support. End with a list of hardware checks.') },
      { type: 'checklist', id: 'real-device-checks', items: [
        { id: 'build-check-connection', label: t('選択・キャンセル・切断・再接続を試しました', 'Tried selection, cancellation, disconnect and reconnect') },
        { id: 'build-check-axes', label: t('装着した向き、左右、角度と単位を確認しました', 'Checked mounting, sides, angles and units') },
        { id: 'build-check-data', label: t('必要な値の到着、頻度、欠損を確認しました', 'Checked required values, rate and loss') },
        { id: 'build-check-firmware', label: t('使った機種と実際のFWを確認記録へ残しました', 'Recorded the actual device and firmware tested') },
        { id: 'build-check-safety', label: t('安全な場所で、表示と動作のずれを確認しました', 'Checked display and motion alignment in a safe space') },
      ] },
    ]),
    section('project', '06 / IN YOUR PROJECT', t('既存のプロジェクトに組み込む', 'Integrate with your project'), t('ブラウザ版はscriptで使えます。バンドラでは、ソースから生成したESMと型定義を使います。', 'Use the browser build with a script tag, or build ESM and declarations for a bundler.'), [
      { type: 'callout', tone: 'info', body: t('このリポジトリのpackage.jsonはprivate: trueです。npm公開パッケージとしての導入は案内していません。exports・typesフィールドもありません。READMEの裸のパッケージ名importには、別途プロジェクト側の解決設定が必要です。', 'This repository has private: true and no exports or types fields. It is not documented as an npm registry package. Bare package-name imports in the README need project-side resolution setup.') },
      code(t('ソースをビルド', 'Build from source'), `git clone https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js.git
cd ORPHE-CORE-INSOLE.js
npm install
npm run build
npm run build:browser`, undefined, 'sh', t('開発環境はREADMEでNode.js 22以上。サイト閲覧にビルドは不要です。', 'The README specifies Node.js 22+ for development. Viewing the site requires no build.')),
      code(t('ESMをバンドラへ渡す', 'Import ESM in a bundler'), `import { OrpheCoreInsole, coreProfile } from './vendor/orphe/index.js';
const ble = new OrpheCoreInsole({ profile: coreProfile() });
ble.on('converted_acc', (acc) => console.log(acc.x, acc.y, acc.z));
ble.onDisconnect = () => { document.getElementById('output').textContent = 'Disconnected / 切断しました'; };
document.getElementById('connect').onclick = async () => {
  const output = document.getElementById('output');
  if (!window.isSecureContext || !navigator.bluetooth) { output.textContent = 'Use Chrome / Edge or Bluefy on iOS'; return; }
  try { await ble.begin('SENSOR_VALUES'); } catch (error) { output.textContent = String(error); }
};`, undefined, 'js', t('ビルドしたdistの中身をvendor/orpheへ配置した例です。相対ディレクトリ構成と.d.tsも保ちます。型はprofileから推論され、フィールド名と値を補完できます。', 'This assumes the built dist contents are copied into vendor/orphe, preserving relative directories and .d.ts files. Profile types infer event names and payloads.')),
      prose('CDNは<code>@v0.6.0</code>に固定します。<a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/tags">タグ一覧</a>で使用する版を確認し、変更時は接続と必要な値を再検証します。toolkitを使う場合はSDK本体の後に同じ版の<code>orphe-core-insole-toolkit.js</code>を読み込みます（Bootstrap 5とbootstrap-iconsが必要です）。', 'Pin the CDN URL to <code>@v0.6.0</code>. Check the <a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/tags">tags</a> and retest connections and required values when changing versions. For toolkit UI, load the matching <code>orphe-core-insole-toolkit.js</code> after the SDK (requires Bootstrap 5 and bootstrap-icons).'),
      prose('<a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/blob/main/LICENSE.md">利用方針</a>に基づくソース公開ソフトウェアです。教育、非商用研究、個人制作、試作・社内検証、無償アプリ・非商用サービスは改変を含め無償です。有料アプリ・サービス、商用SDK連携、受託開発、事業として提供するサービスは別途商用契約が必要です。再配布時は利用方針と著作権表示をそのまま同梱します。医療機器ではなく、診断・治療の判断用ではありません。', 'This is source-available software under the <a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/blob/main/LICENSE.md">usage policy</a>. Education, non-commercial research, personal projects, prototypes, internal experiments, free apps and non-commercial services are free, including modification. Paid apps/services, commercial SDK integration, commissioned development and business services require a separate commercial agreement. Include the unchanged policy and copyright notice when redistributing. It is not a medical device or intended for diagnosis or treatment decisions.'),
    ]),
    section('migration', '07 / MIGRATION', t('旧APIから書き換える', 'Migrate from the older APIs'), t('互換クラスは残っています。新しく書く部分にはOrpheCoreInsoleを使います。scriptのURLだけの差し替えで移行完了にはなりません。', 'Compatibility classes remain available. Use OrpheCoreInsole for new code; replacing a script URL alone is not a complete migration.'), [
      table([t('旧API', 'Old API'), t('新API', 'New API')], migrationRows),
      { type: 'tabs', id: 'migration-code', tabs: [
        { id: 'before', label: t('移行前の書き方', 'Compatibility style'), blocks: [code(t('旧スタイル（互換クラス）', 'Older style (compatibility class)'), `const { Orphe } = OrpheCoreInsoleJS;
const ble = new Orphe(0);
ble.setup();
ble.gotAcc = (acc) => { document.getElementById('output').textContent = JSON.stringify(acc); };
ble.onDisconnect = () => { document.getElementById('output').textContent = 'Disconnected / 切断しました'; };
document.getElementById('connect').onclick = async () => {
  const output = document.getElementById('output');
  if (!window.isSecureContext || !navigator.bluetooth) { output.textContent = 'Use Chrome / Edge or Bluefy on iOS'; return; }
  try { await ble.begin('SENSOR_VALUES'); } catch (error) { output.textContent = String(error); }
};
document.getElementById('stop').onclick = () => ble.stop();`)] },
        { id: 'after', label: t('新API', 'New API'), blocks: [code(t('新スタイル', 'New style'), script('core', "ble.on('acc', (acc) => show(acc));"))] },
      ] },
      prose('v0.2.0以降のtoolkitが作る<code>cores</code> / <code>insoles</code> / <code>orpheCore</code>はOrpheCoreInsoleです。<code>on()</code> / <code>onEvent()</code>へ移行するか、旧got*代入を続けるインスタンスに<code>attachLegacyCallbacks(instance)</code>を1回適用します。', 'Since v0.2.0, toolkit-created <code>cores</code>, <code>insoles</code> and <code>orpheCore</code> are OrpheCoreInsole instances. Migrate to <code>on()</code> / <code>onEvent()</code>, or call <code>attachLegacyCallbacks(instance)</code> once for an instance that retains got* assignments.'),
      prose('INSOLEの新APIの係数は<code>{ func, coefficients }</code>です。互換OrpheInsoleは<code>{ sensor_index, func, coeffs }</code>を返します。このリポジトリの互換クラスは使えるchを残し、欠けたchをnull要素にします。', 'New INSOLE calibration entries use <code>{ func, coefficients }</code>. Compatibility OrpheInsole returns <code>{ sensor_index, func, coeffs }</code>. This repository’s compatibility class keeps available channels and uses null entries for missing ones.'),
    ]),
    section('reference', '08 / REFERENCE & HELP', t('仕様を確かめる', 'Check the reference'), t('分からない値は、型とソースで確かめます。困ったときは、このページの「不具合・要望」から報告できます。', 'Check types and source for unfamiliar values. Use this page’s Feedback button when you get stuck.'), [
      { type: 'cards', columns: 3, items: [
        { title: t('APIリファレンス', 'API reference'), body: t('クラス・関数・引数・型を調べます。', 'Look up classes, functions, arguments and types.'), href: 'api_doc/' },
        { title: t('サンプルデータ', 'Sample data'), body: t('デバイスを接続する前に記録形式を確認します。', 'Inspect recording formats before connecting.'), href: 'sample-data/' },
        { title: t('不具合・質問', 'Issues and questions'), body: t('再現手順、SDK版、ブラウザを添えます。個体名や個人情報は含めません。', 'Include reproduction steps, SDK version and browser; omit device names and personal data.'), href: 'https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/issues' },
      ] },
      { type: 'doors' },
    ]),
  ],
};

const addedRecipes = [
  recipe('jump', t('ジャンプの目安', 'Jump proxy'), t('SDKにジャンプ判定や高さの専用イベントはありません。この教材では、加速度の大きさが0.25 G未満の区間を探し、0.8 Gを超えたら終了します。時間TからgT²/8を計算する、高さの目安です。しきい値は教材用の調整値で、歩行や足の振りでも反応します。実測の跳躍高として扱いません。時刻のないパケットや欠損では判定を中止します。', 'The SDK has no jump or jump-height event. This teaching example finds an interval below 0.25 G and ends it above 0.8 G. It reports gT²/8 as a height proxy. These are application thresholds; walking and foot swings can trigger them. Do not treat the result as measured jump height. Missing timestamps or packets cancel detection.'), script('core', `let airborneAt = null, lastTime = null, jumps = 0;
let heightProxyM = null;
ble.on('lost_data', () => { airborneAt = null; });
ble.on('converted_acc', (acc) => {
  const time = acc.timestamp;
  if (!Number.isFinite(time)) { airborneAt = null; show({ status: 'Timestamp required' }); return; }
  if (lastTime !== null && (time <= lastTime || time - lastTime > 100)) airborneAt = null;
  lastTime = time;
  const magnitudeG = Math.hypot(acc.x, acc.y, acc.z);
  if (airborneAt === null && magnitudeG < 0.25) airborneAt = time;
  if (airborneAt !== null) {
    const flightS = (time - airborneAt) / 1000;
    if (flightS > 1) airborneAt = null;
    else if (magnitudeG > 0.8) {
      if (flightS >= 0.1) { jumps++; heightProxyM = 9.80665 * flightS ** 2 / 8; }
      airborneAt = null;
    }
  }
  show({ jumps, heightProxyM, magnitudeG });
});`), 'GAME-SUPER-JUMP/'),
  recipe('smooth', t('雑音をならす', 'Smooth & trigger'), t('加速度の大きさから1 Gを引き、絶対値を指数移動平均でならします。0.3 Gを超えたら反応し、0.15 G未満で次の反応を待ちます。すべてアプリ側の例示値です。alphaを小さくすると滑らかになりますが、反応は遅れます。', 'Subtract 1 G from acceleration magnitude, take its absolute value and apply an exponential moving average. Trigger above 0.3 G and re-arm below 0.15 G. All are application choices. A smaller alpha smooths more but delays response.'), script('core', `let smoothedG = 0, active = false, triggers = 0;
const alpha = 0.2;
ble.on('converted_acc', ({ x, y, z }) => {
  const rawG = Math.abs(Math.hypot(x, y, z) - 1);
  smoothedG += alpha * (rawG - smoothedG);
  if (!active && smoothedG > 0.3) { active = true; triggers++; }
  if (active && smoothedG < 0.15) active = false;
  show({ rawG, smoothedG, active, triggers });
});`), 'GAME-SUPER-START/'),
  recipe('reconnect', t('切断から戻る', 'Reconnect'), t('切断後に最大3回、再接続を試します。失敗したら1秒待って次を試します。成功後は通知の購読もやり直します。停止ボタンで自動再接続も止まります。失敗したら接続ボタンから選び直せます。受信が途切れた間の値は復元しません。', 'Try reconnecting up to three times, waiting one second between failed attempts. Success re-runs notification setup. Stop also ends automatic reconnection. After failure, use Connect to choose again. Samples missed during disconnection are not recovered.'), script('core', `const connection = { state: 'idle', attempt: 0 };
ble.onEvent('onReconnectAttempt', ({ attempt }) => { connection.state = 'reconnecting'; connection.attempt = attempt; show(connection); });
ble.onEvent('onReconnectSuccess', () => { connection.state = 'restored'; show(connection); });
ble.onEvent('onReconnectFailed', () => { connection.state = 'choose again'; show(connection); });
ble.on('converted_acc', ({ x }) => show({ ...connection, xG: x }));`, { options: '{ autoReconnect: true, reconnect: { intervalMs: 1000, maxAttempts: 3 }, forceDeviceSelection: true }', start: "connection.state = 'connected';" }), 'TERMINAL/'),
  recipe('timing', t('時刻と欠損', 'Timing & loss'), t('1パケットに複数のサンプルが入ります。サンプル数、通知Hz、受信時刻とデバイス時刻の差、欠損通知を分けて表示します。時刻差には時計のずれも含まれるので、通信遅延の測定値ではありません。', 'A packet can contain multiple samples. Show sample count, notification Hz, the difference between arrival and device time, and loss notifications separately. The time difference includes clock error; it is not a measurement of radio latency.'), script('core', `let samples = 0, notificationHz = null, gaps = 0;
ble.on('ble_frequency', (hz) => { notificationHz = hz; });
ble.on('lost_data', () => { gaps++; });
ble.on('converted_acc', (acc) => {
  samples++;
  show({ samples, notificationHz, gaps, xG: acc.x,
    timestampMs: acc.timestamp ?? null,
    arrivalMinusDeviceMs: acc.timestamp === undefined ? null : Date.now() - acc.timestamp });
});`), 'TERMINAL/'),
];

// Keep the first useful action close; reference tables come after the two task paths.
const quick = page.sections.find(s => s.id === 'quick-start');
quick.blocks.splice(1, 0, { type: 'steps', items: [
  { title: t('HTMLを保存します', 'Save one HTML file'), body: t('下のCORE / INSOLE / デバイスなしから選び、コピーしてindex.htmlに保存します。', 'Choose CORE, INSOLE or No device below. Copy the HTML and save it as index.html.') },
  { title: t('ローカルサーバーで開きます', 'Serve it locally'), body: t('既存の開発サーバー、またはエディタのローカルサーバー機能を使い、http://localhostのURLを開きます。公開する場合はHTTPSです。', 'Use your existing development server or editor’s local-server feature and open its http://localhost URL. Use HTTPS when hosting online.') },
  { title: t('接続して動かします', 'Connect and move'), body: t('「接続する」からデバイスを選びます。COREは加速度G、INSOLEは6点の荷重Nが変わります。「デバイスなし」では合成データが動きます。', 'Select your device from Connect. CORE shows acceleration in G; INSOLE shows six loads in N. No device runs synthetic data.') },
] });
const gameSection = page.sections.find(s => s.id === 'recipes');
const [oldTabs, libraryIntro, p5Code, threeCode, csvReplay] = gameSection.blocks;
// These adapters are called by a host project that already owns its rendering library.
p5Code.code = p5Code.code.replace("ble.on('euler', (euler) => { roll = euler.roll; });", "ble.on('euler', (euler) => { roll = euler.roll; output.textContent = String(roll); });");
threeCode.code = threeCode.code.replace("mesh.quaternion.set(q.x, q.y, q.z, q.w).normalize();", "mesh.quaternion.set(q.x, q.y, q.z, q.w).normalize();\n    output.textContent = JSON.stringify(q);");
for (const adapter of [p5Code, threeCode]) {
  adapter.code = adapter.code.replace("button.onclick = () => ble.begin('SENSOR_VALUES').catch((error) => { output.textContent = String(error); });", "button.onclick = async () => {\n    if (!window.isSecureContext || !navigator.bluetooth) { output.textContent = 'Use Chrome / Edge or Bluefy on iOS'; return; }\n    try { await ble.begin('SENSOR_VALUES'); }\n    catch (error) { output.textContent = String(error); }\n  };\n  ble.onEvent('onDisconnect', () => { output.textContent = 'Disconnected / 切断しました'; });");
}
const pick = ids => ids.map(id => [...recipes, ...addedRecipes].find(r => r.id === id));
gameSection.blocks = [
  { type: 'tabs', id: 'recipe-choice', tabs: pick(['step', 'jump', 'tilt', 'two', 'smooth', 'reconnect', 'chart', 'bridge']) },
  prose(`実際のゲームでは、<a href="${source.replace('/tree/', '/blob/')}GAME-SUPER-START/motion.js">動き出しの判定</a>と<a href="${source.replace('/tree/', '/blob/')}GAME-SUPER-START/main.js">キー入力・画面更新</a>を分けています。ジャンプ処理は<a href="${source.replace('/tree/', '/blob/')}GAME-SUPER-JUMP/jumpdetect.js">jumpdetect.js</a>を参照できます。SDKの機能とゲーム独自の判定を区別して使います。`, `See how a real game separates <a href="${source.replace('/tree/', '/blob/')}GAME-SUPER-START/motion.js">movement-onset detection</a> from <a href="${source.replace('/tree/', '/blob/')}GAME-SUPER-START/main.js">keyboard input and rendering</a>. See <a href="${source.replace('/tree/', '/blob/')}GAME-SUPER-JUMP/jumpdetect.js">jumpdetect.js</a> for application-level jump logic. These detectors belong to the game, not the SDK.`),
  libraryIntro,
  { type: 'tabs', id: 'render-library', tabs: [
    { id: 'p5', label: t('p5.js', 'p5.js'), blocks: [p5Code] },
    { id: 'three', label: t('three.js', 'three.js'), blocks: [threeCode] },
  ] },
];
const recordSection = section('recording', '03 / RECORD & REPLAY', t('記録して、あとから確かめる', 'Record, then inspect'), t('CSVに保存する、圧力を見る、時刻を確かめる。目的に合うコードでHello, sensorの内側のscriptを置き換えます。', 'Record CSV, inspect pressure or check timestamps. Replace the inline script in Hello, sensor with the recipe you need.'), [
  { type: 'tabs', id: 'record-choice', tabs: [...pick(['csv', 'timing', 'pressure', 'gait', 'replay']), { id: 'csv-replay', label: t('CSVを再生', 'CSV replay'), blocks: [csvReplay] }] },
  { type: 'cards', columns: 3, items: [
    { title: t('2台の時刻を扱う', 'Time across two devices'), body: t('begin()は各デバイスの時計をPC時刻＋平均往復時間の半分へ合わせます。2台の同時サンプリングを保証する機能ではありません。解析ではデバイス時刻と欠損を残し、必要な同期精度を実測します。', 'begin() sets each clock to PC time plus half the average round-trip time. It does not guarantee simultaneous sampling across devices. Retain device timestamps and gaps, and measure the alignment your analysis needs.') },
    { title: t('欠損を記録する', 'Keep evidence of loss'), body: t('ストリーミングのlost_dataは通し番号の飛びを知らせます。再送や補間で埋める機能ではありません。FIFOには別の回収・欠損管理があります。', 'Streaming lost_data reports skipped serial numbers; it does not resend or interpolate the missing data. FIFO has separate retrieval and loss handling.') },
    { title: t('形式を先に確かめる', 'Inspect the file format'), body: t('公開サンプルデータのtimestampは秒、圧力press1〜6はNです。このページのCSVやシミュレータ入力とは形式が違います。変換せずに読み込まないでください。', 'Published sample data uses timestamps in seconds and press1–6 in N. It differs from this page’s CSV and simulator input. Convert explicitly before reuse.'), href: 'sample-data/' },
  ] },
  { type: 'callout', tone: 'info', title: t('FIFOで回収する場合', 'When you need FIFO'), body: t('FifoRecorderはデバイス内に蓄えたデータを回収し、onDataLossで回復できない欠損を通知します。stopOnLoss: trueは欠損で停止する設定です。await fifo.stop()の完了後にfifo.download()で保存します。SDKの条件はCORE ≥ 20260125 / INSOLE ≥ 20260510です。シミュレータはFIFOに応答しません。<a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/fifo-guide/">FIFOの実例</a>で手順を確認します。', 'FifoRecorder retrieves buffered data and reports unrecoverable loss through onDataLoss. stopOnLoss: true stops on loss. Await fifo.stop() before fifo.download(). SDK thresholds are CORE ≥ 20260125 / INSOLE ≥ 20260510. The simulator does not respond to FIFO. See the <a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/fifo-guide/">FIFO example</a> for the workflow.') },
  prose(`収録の設計は<a href="${source.replace('/tree/', '/blob/')}lab-recorder/recorder-core.js">lab-recorder/recorder-core.js</a>、通知の確認は<a href="${source.replace('/tree/', '/blob/')}TERMINAL/index.js">TERMINAL/index.js</a>を参照します。`, `See <a href="${source.replace('/tree/', '/blob/')}lab-recorder/recorder-core.js">lab-recorder/recorder-core.js</a> for recording and <a href="${source.replace('/tree/', '/blob/')}TERMINAL/index.js">TERMINAL/index.js</a> for inspecting notifications.`),
]);
const project = page.sections.find(s => s.id === 'project');
project.blocks[1] = { type: 'steps', items: [
  { title: t('v0.6.0のソースを取得します', 'Get the v0.6.0 source'), body: t('<code>git clone --branch v0.6.0 https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js.git</code>で取得します。開発環境はREADMEのNode.js 22以上です。', 'Clone with <code>git clone --branch v0.6.0 https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js.git</code>. The README specifies Node.js 22+ for development.') },
  { title: t('ESMと型を生成します', 'Build ESM and types'), body: t('取得したフォルダで<code>npm install</code>、<code>npm run build -- --rootDir src</code>を実行します。distの中身を自分のプロジェクトのvendor/orpheへコピーします。.d.tsとサブフォルダも保ちます。', 'Run <code>npm install</code> and <code>npm run build -- --rootDir src</code> in the checkout. Copy the contents of dist to vendor/orphe in your project, retaining .d.ts files and subdirectories.') },
] };
project.blocks[2].code = `import { OrpheCoreInsole, coreProfile } from './vendor/orphe/index.js';
const ble = new OrpheCoreInsole({ profile: coreProfile() });
const output = document.getElementById('output');
// TypeScript also infers acc from coreProfile(); JSDoc adds checking in JS editors.
/** @type {import('./vendor/orphe/index.js').CoreVec3 | null} */
let latest = null;
ble.on('converted_acc', (acc) => { latest = acc; output.textContent = JSON.stringify(latest); });
ble.onEvent('onDisconnect', () => { output.textContent = 'Disconnected / 切断しました'; });
document.getElementById('connect').onclick = async () => {
  if (!window.isSecureContext || !navigator.bluetooth) { output.textContent = 'Use Chrome / Edge or Bluefy on iOS'; return; }
  try { await ble.begin('SENSOR_VALUES'); } catch (error) { output.textContent = String(error); }
};
document.getElementById('stop').onclick = () => ble.stop();`;
project.blocks[2].title = t('ES ModulesとTypeScriptの型', 'ES modules & TypeScript types');
project.blocks[2].note = t('Hello, sensorのscriptをtype="module"にして使います。バンドラでも同じimportです。TypeScriptではCoreVec3をimport typeできます。ブラウザにTypeScriptをそのまま渡すことはできません。npm公開名でのインストールは案内していません。', 'Use this in Hello, sensor with script type="module", or use the same import in a bundler. In TypeScript, import type CoreVec3 for explicit annotations. Browsers cannot run TypeScript source directly. This is not an npm registry install.');
const ai = page.sections.find(s => s.id === 'ai');
ai.blocks[1] = code(t('コピーしてAIへ渡す', 'Copy this context for your assistant'), JSON.stringify({
  task: 'Create a complete accessible HTML page for ORPHE CORE tilt. / ORPHE COREの傾きを表示するHTMLを作ってください。',
  sdk: 'ORPHE-CORE-INSOLE.js v0.6.0',
  sources: ['llms.txt', 'README.md', 'src/index.ts', 'src/device/orphe-core-insole.ts', 'src/profiles/core.ts', 'src/profiles/insole.ts'],
  browserGlobal: 'OrpheCoreInsoleJS',
  constructor: 'new OrpheCoreInsole({ profile: coreProfile(), id: 0 })',
  connect: "From a user click: await ble.begin('SENSOR_VALUES'). CORE defaults to STEP_ANALYSIS when omitted.",
  events: "ble.on('converted_acc', fn): G; converted_gyro: deg/s; euler: radians; quat: w,x,y,z. acc/gyro are normalised, not physical units.",
  insole: "insoleProfile(); begin('SENSOR_VALUES', { streamingMode: 4 }); converted_press.values: six loads in N, not Pa. press.values: raw ADC.",
  lifecycle: "ble.onEvent('onDisconnect', fn); ble.onEvent('onError', fn); ble.stop().",
  pitfalls: ['Do not confuse the older ORPHE-CORE.js new Orphe(0), setup(), gotAcc assignments with the new API.', 'No SDK jump-height event. No direct CSV import: createInsoleSimulator accepts frames; no FIFO/gait simulation.', 'No npm registry installation claim: package.json is private.', 'No guaranteed latency or automatic left/right assignment. Never invent firmware support.'],
  acceptance: ['Handle unsupported browsers, chooser cancellation, disconnect and reconnect.', 'Show a changing value with synthetic sensor input, and report hardware checks separately.', 'Use no new trackers. Do not upload sensor values, device names or personal data.'],
}, null, 2), undefined, 'json');
page.sections = [quick, gameSection, recordSection, ...page.sections.filter(s => !['quick-start', 'recipes'].includes(s.id))];
const migration = page.sections.find(s => s.id === 'migration');
const apiTargets = [
  'classes/OrpheCoreInsole.html#constructor', 'classes/OrpheCoreInsole.html#constructor',
  'classes/OrpheCoreInsole.html#on', 'interfaces/CoreSensorFields.html#lost_data',
  'classes/OrpheCoreInsole.html#onraw', 'classes/OrpheCoreInsole.html#onevent',
  'interfaces/CoreCommands.html#setled', 'interfaces/CoreCommands.html#resetattitude',
  'interfaces/CoreCommands.html#readdeviceinformation', 'interfaces/InsoleCommands.html#setdatastreamingmode',
  'classes/InsoleProfile.html#device_information', 'classes/InsoleProfile.html#pressure_calibrations',
  'classes/OrpheCoreInsole.html#lastbegintype', 'classes/OrpheBleTransport.html#read',
  'classes/OrpheBleTransport.html#forgetremembereddevice', 'classes/OrpheCoreInsole.html#synctime',
  'functions/createInsoleSimulator.html', 'classes/OrpheCoreInsole.html#sharedbridgerole',
];
migration.blocks[0].head.push(t('新APIの仕様', 'New API reference'));
migration.blocks[0].rows.forEach((row, i) => row.push(t(`<a href="https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js/api_doc/${apiTargets[i]}">型と仕様</a>`, `<a href="https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js/api_doc/${apiTargets[i]}">Types &amp; API</a>`)));
migration.blocks.push(prose('旧COREではgotDataを上書きすると通常のgot*通知を止めます。新APIのonRawは通常のon()通知と並行して受けます。解析を止めたい用途では、この違いも確認します。', 'In older CORE, overriding gotData suppresses regular got* callbacks. New onRaw listeners run alongside on() events. Account for that difference when you intend to bypass parsed values.'));
migration.blocks.splice(0, 0, prose('COREの旧APIはORPHE-CORE.jsのソースと照合しています。INSOLE専用の行は、このリポジトリ同梱のOrpheInsole互換クラスとの対応です。別リポジトリの過去の全バージョンを保証する表ではありません。旧COREの橋渡し状態は内部プロパティ_isBridgeSecondaryでした。新APIは公開のsharedBridgeRoleを使います。', 'CORE rows were checked against the older ORPHE-CORE.js source. INSOLE-only rows refer to the OrpheInsole compatibility class shipped in this repository, not every historical release of the separate SDK. Older CORE bridge state used the internal _isBridgeSecondary property; use public sharedBridgeRole in the new API.'));
gameSection.blocks.push(prose(`姿勢の表示は<a href="${source.replace('/tree/', '/blob/')}motion-basics/README.md">motion-basicsの軸と表示の説明</a>を参照します。<a href="${source.replace('/tree/', '/blob/')}motion-basics/assets/motion-basics-CVcUN9jB.min.js">配布中のコード</a>はビルド済みです。編集用ソースの場所はREADMEに記載されています。`, `For orientation, see the <a href="${source.replace('/tree/', '/blob/')}motion-basics/README.md">motion-basics axes and display guide</a>. Its <a href="${source.replace('/tree/', '/blob/')}motion-basics/assets/motion-basics-CVcUN9jB.min.js">shipped code</a> is a built bundle; the README identifies the editable source.`));
page.sections.forEach((s, i) => { s.eyebrow = String(i + 1).padStart(2, '0') + s.eyebrow.replace(/^\d+/, ''); });
export default page;
