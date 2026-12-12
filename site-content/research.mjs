const t = (ja, en) => ({ ja, en });
const ex = '/ORPHE-CORE-INSOLE.js-EXAMPLE/';
const source = (file, label = file) => `<a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/blob/v0.6.0/${file}">${label}</a>`;
const action = (ja, en, href, event, kind = 'ghost') => ({ label: t(ja, en), href, event, kind });

const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 330" role="img" style="color:var(--ink,#f4f7ff)">
<title>Sensor samples to a local CSV file</title><rect width="480" height="330" rx="16" fill="var(--bg-2,#0a0f1f)"/>
<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<rect x="30" y="101" width="62" height="92" rx="15"/><path d="m51 124 10-13 10 13Z" stroke="var(--cyan,#22e3ff)"/>
<path d="M108 148h39m-8-6 8 6-8 6" stroke="var(--cyan,#22e3ff)"/>
<rect x="164" y="77" width="152" height="140" rx="8"/><path d="M164 100h152m-134-12h2m8 0h2"/>
<path d="M179 151h19l11-22 13 48 20-53 13 29 12-9 14 11h19" stroke="var(--cyan,#22e3ff)"/>
<path d="M179 196h121" stroke="var(--line-2,rgba(255,255,255,.3))"/><path d="M334 148h29m-8-6 8 6-8 6" stroke="var(--lime,#b6ff3c)"/>
<path d="M384 97h44l22 22v80h-66Zm44 0v22h22M397 139h40m-40 17h40m-40 17h40m-27-34v34" stroke="var(--lime,#b6ff3c)"/>
<path d="M61 249h356" stroke="var(--line-2,rgba(255,255,255,.3))"/><path d="M61 242v14m179-14v14m177-14v14"/>
</g><g fill="currentColor" font-family="var(--body)" text-anchor="middle" font-size="16" font-weight="700"><text x="61" y="63">SENSOR</text><text x="240" y="63">BROWSER</text><text x="417" y="63">CSV</text><text x="240" y="286" fill="var(--mute,#9fb0d0)">CHECK TIME · COUNT SAMPLES</text><text x="240" y="311" fill="var(--lime,#b6ff3c)">SAVE LOCALLY</text></g></svg>`;

// The recorder keeps packet time and receipt time separate; neither implies two-device synchrony.
const recordingPage = (lang) => {
  const en = lang === 'en';
  const s = (ja, eng) => en ? eng : ja;
  return `<!doctype html>
<html lang="${lang}">
<meta charset="utf-8">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${s('ORPHE / 30秒記録', 'ORPHE / 30-second recorder')}</title>
<style>
body{font:16px system-ui,sans-serif;max-width:48rem;margin:2rem auto;padding:1rem;color:#f4f7ff;background:#04060f}
button{font:inherit;min-height:44px;padding:.6rem 1rem;margin:.3rem;border:1px solid #9fb0d0;border-radius:6px;color:#f4f7ff;background:#0a0f1f}
button:disabled{opacity:.6}button:focus-visible{outline:3px solid #22e3ff;outline-offset:3px}
p{line-height:1.7}output{font-variant-numeric:tabular-nums}
</style>
<h1>${s('30秒のセンサー記録', 'Record 30 seconds of sensor data')}</h1>
<p>${s('接続して、値が届くことを確認します。記録中はこのタブを表示したままにします。CSVはこの端末に保存します。', 'Connect and check that samples arrive. Keep this tab visible while recording. The CSV is saved to this device.')}</p>
<button id="connect">${s('接続する', 'Connect')}</button>
<button id="record" disabled>${s('30秒記録する', 'Record 30 seconds')}</button>
<button id="download" disabled>${s('CSVを保存する', 'Download CSV')}</button>
<button id="disconnect" disabled>${s('切断する', 'Disconnect')}</button>
<p id="status" role="status">${s('未接続です。', 'Not connected.')}</p>
<p>${s('直近1秒の受信', 'Samples in the last second')}: <output id="rate">0</output> samples/s</p>
<p>${s('記録した行数', 'Recorded rows')}: <output id="count">0</output></p>
<script src="https://cdn.jsdelivr.net/gh/Orphe-OSS/ORPHE-CORE-INSOLE.js@v0.6.0/dist/browser/orphe-core-insole.js"></script>
<script>
const el = id => document.getElementById(id);
let connected = false, recording = false, started = 0, timer;
let rows = [], arrivals = [];
const columns = ['rx_elapsed_ms','device_timestamp_ms','serial_number','packet_number',
  'accX_G','accY_G','accZ_G','gyroX_dps','gyroY_dps','gyroZ_dps',
  'quatW','quatX','quatY','quatZ','press1_N','press2_N','press3_N','press4_N','press5_N','press6_N'];
const number = n => Number.isFinite(n) ? n : '';
function finish(message) {
  recording = false; clearTimeout(timer);
  el('record').disabled = !connected;
  el('download').disabled = rows.length === 0;
  el('status').textContent = rows.length ? message : '${s('受信0件です。接続とモードを確認して、もう一度試します。', 'No samples received. Check the connection and mode, then try again.')}';
}
function disconnected() {
  connected = false; arrivals = [];
  el('connect').disabled = false; el('disconnect').disabled = true;
  finish('${s('切断しました。途中の記録も保存できます。', 'Disconnected. You can save any recorded rows.')}');
}
function receive(sample) {
  if (!sample.converted_acc) return;
  const now = performance.now();
  arrivals.push(now);
  if (!recording) return;
  const elapsed = now - started;
  // Timers can be delayed: reject samples outside the requested window too.
  if (elapsed >= 30000) { finish('${s('記録が終わりました。CSVを保存できます。', 'Recording finished. Download your CSV.')}'); return; }
  const a = sample.converted_acc, g = sample.converted_gyro, q = sample.quat;
  const p = sample.converted_press?.values || [];
  rows.push([elapsed, sample.timestamp, sample.serial_number, sample.packet_number,
    a.x,a.y,a.z,g?.x,g?.y,g?.z,q?.w,q?.x,q?.y,q?.z,...Array.from({length:6},(_,i)=>p[i])].map(number));
  el('count').value = String(rows.length);
}
function setup() {
  if (!window.OrpheCoreInsoleJS || !navigator.bluetooth || !window.isSecureContext) {
    el('connect').disabled = true;
    el('status').textContent = '${s('HTTPSまたはlocalhostで開き、Chrome / Edge（デスクトップ・Android）かBluefy（iOS）を使います。SDKを読み込めない場合は回線も確認します。', 'Open over HTTPS or localhost in Chrome / Edge (desktop or Android), or Bluefy (iOS). Check your network if the SDK could not load.')}';
    return;
  }
  const ble = new OrpheCoreInsoleJS.OrpheCoreInsole({events:{onDisconnect:disconnected}});
  ble.on('*', receive);
  el('connect').onclick = async () => {
    el('connect').disabled = true;
    el('status').textContent = '${s('デバイスを選んでいます…', 'Choose a sensor…')}';
    try {
      await ble.begin('SENSOR_VALUES', {streamingMode:4});
      connected = true; el('record').disabled = false; el('disconnect').disabled = false;
      el('status').textContent = '${s('接続しました。受信が0のままなら、記録を始めず接続を確認します。', 'Connected. If the receive count stays at zero, check the connection before recording.')}';
    } catch (error) {
      ble.stop(); disconnected();
      el('status').textContent = '${s('接続できませんでした。選択のキャンセルやBluetoothの設定を確認して再試行します。', 'Could not connect. Check device selection and Bluetooth, then retry.')}';
    }
  };
  el('record').onclick = () => {
    if (!connected || recording) return;
    rows = []; started = performance.now(); recording = true;
    el('count').value = '0'; el('record').disabled = true; el('download').disabled = true;
    el('status').textContent = '${s('記録中です（30秒）。', 'Recording for 30 seconds.')}';
    timer = setTimeout(() => finish('${s('記録が終わりました。CSVを保存できます。', 'Recording finished. Download your CSV.')}'), 30000);
  };
  el('disconnect').onclick = () => { ble.stop(); disconnected(); };
  el('download').onclick = () => {
    if (!rows.length || recording) return;
    const csv = [columns.join(','), ...rows.map(row => row.join(','))].join('\\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a'); link.href = url; link.download = 'orphe-30s.csv';
    document.body.append(link); link.click();
    setTimeout(() => { URL.revokeObjectURL(url); link.remove(); }, 1000);
  };
  setInterval(() => {
    const cutoff = performance.now() - 1000;
    arrivals = arrivals.filter(time => time > cutoff);
    el('rate').value = String(arrivals.length);
  }, 250);
  // A hidden tab can throttle delivery; keep a partial recording instead of claiming 30 s.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && recording) finish('${s('タブが非表示になったため中断しました。途中のCSVを保存できます。', 'Stopped because the tab was hidden. You can save the partial CSV.')}');
  });
}
setup();
</script>
</html>`;
};

export default {
  id: 'research', path: 'research/',
  title: t('計測・研究で使う | ORPHE CORE・ORPHE INSOLE', 'Measurement & research | ORPHE CORE & ORPHE INSOLE'),
  description: t('ORPHE CORE・ORPHE INSOLEの信号、単位、時刻、歩容解析と制約を確認します。30秒のCSV記録コードとサンプルデータへの案内です。', 'Inspect signals, units, timing, gait outputs and limitations. Start with a 30-second CSV recorder or explore the sample dataset.'),
  hero: { eyebrow: 'MEASUREMENT / RESEARCH', title: t('測る前に、<br>データを知る。', 'Know the data.<br>Then measure.'), lead: t('何の値か。いつの値か。どこまで使えるか。ORPHE CORE・ORPHE INSOLEの出力を確認してから、記録と解析を始めます。', 'What does each value mean, when was it measured, and what are its limits? Check the outputs from ORPHE CORE and ORPHE INSOLE before recording and analysis.'), actions: [action('30秒の記録コードを見る', 'Get the recording code', '#record', 'research-record', 'primary'), action('サンプルデータを見る', 'Explore sample data', 'sample-data/', 'research-sample')], figure: { inlineSvg: hero, alt: t('センサーからブラウザへ値を受け取り、時刻と件数を確認して端末にCSVを保存する模式図です。波形は説明用です。', 'Sensor samples reach the browser, where timing and sample counts are checked before saving a local CSV. The waveform is illustrative.') } },
  toc: true,
  sections: [
    { id: 'signals', nav: t('信号と単位', 'Signals & units'), eyebrow: '01 / READ THE SIGNAL', title: t('生の値と、換算した値を分けます。', 'Separate raw values from converted values.'), lead: t('IMUは加速度と角速度を測るセンサーです。INSOLEは足底の6か所の圧力も取得します。下のレートは形式・モードの仕様で、ブラウザでの受信件数を保証しません。', 'An IMU measures acceleration and angular velocity. INSOLE adds six pressure channels under the foot. Rates below describe formats and modes, not guaranteed browser delivery.'), blocks: [
      { type: 'table', caption: t('v0.6.0のAPI。レンジは設定値、圧力の数値範囲はデコード形式を示します。', 'v0.6.0 API. IMU ranges are settings; the pressure count range describes its encoded format.'), head: [t('APIの名前', 'API name'), t('単位', 'Unit'), t('範囲・設定', 'Range / setting'), t('レート', 'Rate'), t('注意点・出典', 'Notes / source')], rows: [
        ['acc / gyro', t('無次元', 'Unitless'), t('おおむね −1…1（形式によります）', 'Approximately −1…1; format-dependent'), t('IMUモードに従います', 'Follows IMU mode'), t(`正規化した値です。Gや°/sではありません。${source('src/profiles/core.ts','CORE')} / ${source('src/profiles/insole.ts','INSOLE')}`, `Normalized values, not G or °/s. ${source('src/profiles/core.ts','CORE')} / ${source('src/profiles/insole.ts','INSOLE')}`)],
        [t('<code>converted_<br>acc</code>', '<code>converted_<br>acc</code>'), 'G', '±2 / 4 / 8 / 16 G', t('CORE: header 50は200 Hz。INSOLE: 100 / 200 Hz', 'CORE header 50: 200 Hz. INSOLE: 100 / 200 Hz'), t(`設定レンジで換算します。未取得時は16 Gを使います。${source('src/protocol/imu-range.ts','換算設定')}`, `Scaled by the configured range; falls back to 16 G if unavailable. ${source('src/protocol/imu-range.ts','Range settings')}`)],
        [t('<code>converted_<br>gyro</code>', '<code>converted_<br>gyro</code>'), '°/s (dps)', '±250 / 500 / 1000 / 2000 dps', t('IMUモードに従います', 'Follows IMU mode'), t(`生値にレンジ別感度を掛けます。未取得時は2000 dpsの設定を使います。${source('src/protocol/imu-range.ts','換算式')}`, `Raw values use range-specific sensitivity; fallback setting is 2000 dps. ${source('src/protocol/imu-range.ts','Conversion')}`)],
        ['quat / euler', t('無次元 / rad', 'Unitless / rad'), t('Euler: roll・yaw ±π、pitch ±π/2', 'Euler: roll/yaw ±π, pitch ±π/2'), t('CORE:形式に従います。INSOLE: mode 1 / 4', 'CORE: format-dependent. INSOLE: modes 1 / 4'), t(`quatはw,x,y,zです。Euler角はブラウザで計算します。${source('src/protocol/geometry.ts','変換式')}`, `quat contains w,x,y,z. Euler angles are calculated in the browser. ${source('src/protocol/geometry.ts','Conversion')}`)],
        ['press.values', t('ADCの生値', 'Raw ADC counts'), t('0…65535（uint16）', '0…65535 (uint16)'), t('INSOLE mode 3: 200 Hz / mode 4: 100 Hz', 'INSOLE mode 3: 200 Hz / mode 4: 100 Hz'), t(`6ch。物理的な測定上限を示す値ではありません。${source('src/profiles/insole.ts','パーサー')}`, `Six channels. This is not a specified physical measurement range. ${source('src/profiles/insole.ts','Parser')}`)],
        [t('<code>converted_<br>press</code>', '<code>converted_<br>press</code>'), 'N', t('校正係数に依存します', 'Depends on calibration'), t('pressと同じです', 'Same as press'), t(`valuesに6chの荷重を返します。Paではありません。${source('README.md','荷重換算の説明')}`, `values contains six channel forces, not pascals. ${source('README.md','Force conversion')}`)],
      ] },
      { type: 'callout', tone: 'info', title: t('INSOLEは「サンプル数」と「パケット数」が違います。', 'INSOLE samples and packets have different rates.'), body: t(`mode 1は姿勢＋加速度＋角速度、mode 3は圧力＋加速度＋角速度で200 Hzです。mode 4は全センサーで100 Hzです。送出はいずれも50パケット/秒です。COREのheader 40は1パケット1サンプルで、ここでは固定レートを断定しません。${source('README.md','モードの仕様')}と${source('src/profiles/core.ts','COREの形式')}を確認してください。`, `Modes 1 (orientation + IMU) and 3 (pressure + IMU) sample at 200 Hz. Mode 4 includes all sensors at 100 Hz. All three transmit 50 packets/s. CORE header 40 contains one sample per packet; no fixed rate is claimed here. See ${source('README.md','mode specifications')} and ${source('src/profiles/core.ts','CORE formats')}.`) },
      { type: 'prose', html: t(`荷重換算は、対応する機器で取得できた個体別係数を使い、取得できないチャンネルは既定式に戻ります。<code>ble.profile.pressure_calibrations</code>とレンジ設定を記録条件として残してください。圧力センサーの配置は個体で異なるため、重心位置の計算では<code>ble.profile.sensor_layout</code>も確認します。${source('README.md','校正と配置の詳細')}`, `Force conversion uses per-device calibration when available and falls back to the default formula for missing channels. Preserve <code>ble.profile.pressure_calibrations</code> and range settings in your study metadata. Pressure layouts vary between hardware revisions; check <code>ble.profile.sensor_layout</code> before calculating a center of pressure. ${source('README.md','Calibration and layout details')}`) },
    ] },
    { id: 'time', nav: t('時刻と座標', 'Time & axes'), eyebrow: '02 / KEEP THE CLOCKS SEPARATE', title: t('届いた時刻は、測った時刻とは違います。', 'Receipt time is not measurement time.'), blocks: [
      { type: 'cards', columns: 3, items: [
        { eyebrow: 'DEVICE TIME', title: t('機器側の時刻', 'Sensor time'), body: t('timestampはパケット内の時刻を当日の日付に展開したepoch msです。COREのheader 40にはありません。INSOLEのmode 3 / 4では同一パケットの複数サンプルに同じ時刻が付きます。', 'timestamp is epoch milliseconds reconstructed from packet time and today’s date. CORE header 40 has none. INSOLE modes 3 / 4 give multiple samples in a packet the same timestamp.') },
        { eyebrow: 'RECEIPT TIME', title: t('ブラウザ側の時刻', 'Browser receipt time'), body: t('下のコードはperformance.now()で受信時の経過時間を残します。通信や画面の処理による遅れを含みます。複数サンプルがまとめて届くため、行間隔をそのまま測定間隔にしません。', 'The recorder below uses performance.now() for elapsed receipt time. It includes delivery and browser scheduling delays. Samples can arrive in batches, so row spacing is not a sampling interval.') },
        { eyebrow: 'TWO DEVICES', title: t('左右の時計', 'Two sensor clocks'), body: t('syncTime()はPC時刻に平均往復時間の半分を加えて機器に書き込みます。2台への書き込みは同時サンプリングの保証ではありません。ずれやドリフトは計測の前後で確認してください。', 'syncTime() writes PC time plus half the mean round-trip delay. Setting two clocks does not guarantee simultaneous sampling. Check offsets and drift before and after a recording.') },
      ] },
      { type: 'prose', html: t(`時刻の根拠：${source('src/profiles/core.ts','COREパーサー')}、${source('src/profiles/insole.ts','INSOLEパーサー')}、${source('src/device/time-sync.ts','時刻同期')}。<code>serial_number</code>はuint16のパケット通し番号、<code>packet_number</code>はパケット内フレーム番号です。番号の周回や欠損を考慮し、<code>timestamp</code>だけを一意な行IDにしないでください。`, `Timing sources: ${source('src/profiles/core.ts','CORE parser')}, ${source('src/profiles/insole.ts','INSOLE parser')}, ${source('src/device/time-sync.ts','clock synchronization')}. <code>serial_number</code> is a uint16 packet counter; <code>packet_number</code> identifies a frame within it. Account for wraparound and missing packets, and do not use <code>timestamp</code> alone as a unique row ID.`) },
      { type: 'callout', tone: 'tip', title: t('装着方向と左右を、記録条件に残します。', 'Record mounting orientation and side.'), body: t('サンプルデータの座標は右手系で、Yがつま先、Xがつま先に向かって右、Zが上です。静止時のaccZは約+1 Gです。左右を解剖学的にそろえる場合の符号反転は<a href="sample-data/#dataset">データセットの座標説明</a>を確認してください。手に持つ場合や装着を変える場合も、実際の軸を確認して残します。', 'The sample dataset uses right-handed axes: Y toward the toe, X to the right when facing the toe, and Z upward; resting accZ is about +1 G. See the <a href="sample-data/#dataset">dataset’s coordinate notes</a> for anatomical left/right mirroring. For handheld use or different mounting, verify and document the actual axes.') },
    ] },
    { id: 'record', nav: t('CSVを記録', 'Record CSV'), eyebrow: '03 / YOUR FIRST RECORDING', title: t('まず30秒、受信した値を保存します。', 'Save the samples you receive for 30 seconds.'), lead: t('以下をHTMLファイルとして保存し、HTTPSまたはlocalhostで開きます。接続後に受信件数を確認して、記録ボタンを押します。CORE・INSOLEを自動判別し、INSOLEはmode 4で取得します。', 'Save this as an HTML file and serve it over HTTPS or localhost. Connect, check the receive count, then start recording. It detects CORE or INSOLE automatically and uses INSOLE mode 4.'), blocks: [
      { type: 'callout', tone: 'info', title: t('このコードの保存範囲', 'What this recorder saves'), body: t('生データをサーバーに送りません。タブを非表示にするか切断すると記録を止め、途中のCSVを保存できます。受信0件の場合は保存ボタンを有効にしません。記録中の「samples/s」は直近1秒のサンプル受信件数で、公称レートや精度ではありません。', 'It does not upload sensor data. Hiding the tab or disconnecting stops recording and keeps a partial CSV available. Download stays disabled if no samples arrived. “samples/s” counts samples received in the last second; it is not a nominal rate or an accuracy measure.') },
      { type: 'code', title: t('接続 → 30秒記録 → CSV保存', 'Connect → record 30 seconds → download CSV'), lang: 'html', code: { ja: recordingPage('ja'), en: recordingPage('en') }, copy: true, note: t('SDK v0.6.0。ファイルをダブルクリックするだけではなく、HTTPSまたはlocalhostで配信します。Safari / Firefoxなど非対応の環境では、接続の条件を画面に表示します。', 'SDK v0.6.0. Serve over HTTPS or localhost rather than opening a file directly. Unsupported browsers such as Safari / Firefox show connection requirements.') },
      { type: 'table', caption: t('このコードのCSV列（一般のCSVやFIFOとは形式が異なります）', 'Columns in this recorder’s CSV; other recorders and FIFO use different schemas'), head: [t('列', 'Columns'), t('意味', 'Meaning')], rows: [
        ['rx_elapsed_ms', t('記録開始から受信までの経過ms。ブラウザの単調時計です。', 'Milliseconds since recording began, from the browser’s monotonic clock.')],
        ['device_timestamp_ms / serial_number / packet_number', t('機器パケットから展開した時刻・パケット番号・フレーム番号。形式にない値は空欄です。', 'Reconstructed device time, packet counter and frame index. Fields absent from the format stay empty.')],
        ['accX_G … accZ_G / gyroX_dps … gyroZ_dps', t('同じサンプルの換算済み3軸加速度と角速度です。', 'Converted three-axis acceleration and angular velocity from the same sample.')],
        ['quatW … quatZ / press1_N … press6_N', t('同じサンプルの姿勢と荷重。COREの荷重など、取得できない値は0で埋めず空欄にします。', 'Orientation and force from the same sample. Unavailable values, such as CORE force channels, stay empty rather than becoming zero.')],
      ] },
      { type: 'prose', html: t(`この最小コードは受信した行を残します。欠損を回復する機能はありません。対応機器で長く収録する場合は、${source('README.md','FIFOバッファ収録')}も確認してください。<code>FifoRecorder</code>は再取得を試み、回復不能な欠損を<code>onDataLoss</code>で通知します。既定では欠損後も収録を続けます。`, `This minimal recorder preserves received rows; it cannot recover missing data. For longer recordings on supported devices, see ${source('README.md','FIFO buffered recording')}. <code>FifoRecorder</code> attempts recovery and reports unrecoverable gaps through <code>onDataLoss</code>. By default it continues after a gap.`) },
    ] },
    { id: 'gait', nav: t('歩容解析', 'Gait outputs'), eyebrow: '04 / READ ONE STEP', title: t('歩容の出力は、計算元まで確認します。', 'Trace each gait output to its calculation.'), lead: t('STEP_ANALYSISは機器が送る歩容解析のパケットです。SDKはそれをデコードします。COREとINSOLEでは受け取り方が異なり、固定レートのIMU信号と同じ扱いにはできません。', 'STEP_ANALYSIS packets carry gait analysis from the device. The SDK decodes them. CORE and INSOLE expose different interfaces, and these events are not a fixed-rate IMU stream.'), blocks: [
      { type: 'tabs', id: 'research-gait', tabs: [
        { id: 'core', label: t('ORPHE CORE', 'ORPHE CORE'), blocks: [
          { type: 'prose', html: t(`<code>begin('STEP_ANALYSIS')</code>、またはIMUも使う<code>STEP_ANALYSIS_AND_SENSOR_VALUES</code>を選びます。<code>gait</code>は歩数が増えたときに届きます。${source('README.md','モードと配送')} / ${source('src/profiles/core.ts','出力の定義')}`, `Use <code>begin('STEP_ANALYSIS')</code>, or <code>STEP_ANALYSIS_AND_SENSOR_VALUES</code> for IMU values too. <code>gait</code> is emitted when the step count increases. ${source('README.md','Modes and delivery')} / ${source('src/profiles/core.ts','Field definitions')}`) },
          { type: 'table', head: [t('フィールド', 'Field'), t('定義', 'Definition')], rows: [
            ['gait.type / direction / steps', t('歩行タイプの分類値、進行方向の分類値、累計歩数です。', 'Walking-type category, direction category and cumulative step count.')],
            ['gait.standing_phase_duration / swing_phase_duration', t('立脚期・遊脚期の時間 [s]です。', 'Stance and swing duration in seconds.')],
            ['gait.distance / calorie', t('機器計算の距離 [m]とカロリーです。ここではカロリーの単位・妥当性を追加で断定しません。', 'Device-computed distance [m] and calorie value. No additional calorie unit or validity claim is made here.')],
            ['stride / foot_angle / pronation / landing_impact', t('ストライド・プロネーションのベクトル、着地時足角度 [deg]、着地衝撃です。成分の意味や衝撃の単位は評価系と照合してください。', 'Stride and pronation vectors, landing foot angle [deg], and landing impact. Verify component conventions and impact units against your reference system.')],
          ] },
        ] },
        { id: 'insole', label: t('ORPHE INSOLE', 'ORPHE INSOLE'), blocks: [
          { type: 'prose', html: t(`<code>new InsoleGait(ble)</code>の<code>onGait</code>で1歩分の<code>GaitRow</code>を受け取ります。機器の出力をまとめ、下の派生値はブラウザで計算します。${source('src/gait/packet.ts','受信パケット')} / ${source('src/gait/aggregator.ts','GaitRowと計算式')}`, `<code>new InsoleGait(ble)</code> delivers one <code>GaitRow</code> through <code>onGait</code>. Device outputs are combined and the derived values below are calculated in the browser. ${source('src/gait/packet.ts','Device packets')} / ${source('src/gait/aggregator.ts','GaitRow and formulas')}`) },
          { type: 'table', head: [t('フィールド', 'Field'), t('定義・計算', 'Definition / calculation')], rows: [
            ['step_number / gait_type / stride_direction', t('機器の歩番号と分類です。FWによって静止中には通知が来ません。', 'Device step counter and categories. Some firmware sends nothing while still.')],
            ['stance_phase_s / swing_phase_s / distance_m', t('機器から受け取る立脚時間 [s]・遊脚時間 [s]・距離 [m]です。', 'Device-reported stance duration [s], swing duration [s] and distance [m].')],
            ['duration_s / cadence_hz', t('ブラウザで立脚＋遊脚を計算し、その逆数をcadence_hzにします。両足のsteps/minと無条件に同じものにはしません。', 'The browser sums stance + swing and uses its reciprocal for cadence_hz. Do not equate it directly with bilateral steps/min.')],
            ['stride_norm_m / speed_mps', t('stride_x/y/z_mのベクトル長と、長さ÷duration_sです。stride_z_mは接地点間の高低差で、足上げ高さではありません。', 'Length of the stride_x/y/z_m vector, then length / duration_s. stride_z_m is elevation change between contacts, not foot clearance.')],
            ['foot_angle_deg / pronation_deg / landing_force', t('角度はdeg、landing_forceの物理単位はここでは断定しません。foot_strike / pronation_typeは角度からブラウザで分類します。未確定値はnullになります。', 'Angles are in degrees; no physical unit is asserted here for landing_force. The browser classifies foot_strike / pronation_type from angles. Unresolved values become null.')],
          ] },
        ] },
      ] },
      { type: 'callout', tone: 'warn', title: t('出力値は、研究条件に合わせて検証します。', 'Validate outputs for your study conditions.'), body: t('このガイドは臨床精度や診断への有効性を示すものではありません。分類ラベルを診断名として扱わず、比較対象・装着・歩行条件・欠損の除外方法を決めて評価してください。SDKと製品は医療機器ではなく、診断・治療・医学的判断の根拠として使うことを意図していません。', 'This guide makes no clinical accuracy or diagnostic validity claim. Do not treat category labels as diagnoses. Define the reference, mounting, walking conditions and missing-data policy for your evaluation. The SDK and products are not medical devices and are not intended as a basis for diagnosis, treatment or medical decisions.') },
    ] },
    { id: 'tools', nav: t('計測ツール', 'Tools'), eyebrow: '05 / INSPECT & COMPARE', title: t('確認したいことから、道具を選びます。', 'Choose a tool for the question.'), blocks: [
      { type: 'cards', columns: 2, items: [
        { title: t('CORE_TIME_SYNC / 時刻を読む', 'CORE_TIME_SYNC / Inspect time'), body: t('CORE 1台の時刻を読み、syncTime()で調整します。往復時間と書き込み時刻を確認するデバッグ用サンプルです。', 'Read and adjust one CORE clock with syncTime(). A debugging example showing round-trip delay and the written time.'), href: ex + 'CORE_TIME_SYNC/' },
        { title: t('SENSOR-CALIBRATION / 動きを記録', 'SENSOR-CALIBRATION / Record motion'), body: t('加速度・角速度・姿勢を観察し、動作を記録するサンプルです。名前だけで、計量標準への校正や精度保証があるとは解釈しないでください。', 'Inspect acceleration, angular velocity and orientation, and record movements. Its name does not imply traceable metrological calibration or an accuracy guarantee.'), href: ex + 'SENSOR-CALIBRATION/' },
        { title: t('Gait Report / 歩ごとに比べる', 'Gait Report / Compare steps'), body: t('INSOLEの歩容を左右別にまとめ、平均・ばらつきとCSVを出します。デモ再生は合成データです。このページの30秒CSVとは列が異なります。', 'Summarize INSOLE gait by side with averages, variation and CSV export. Demo playback uses synthetic data. Its columns differ from the 30-second recorder above.'), href: ex + 'gait-report/' },
        { title: t('PRONATION / 着地の値を見る', 'PRONATION / Inspect landing outputs'), body: t('COREのプロネーションと着地に関する出力を可視化します。READMEでは実機確認が未完了とされています。', 'Visualize CORE pronation and landing-related outputs. Its README marks real-device validation as incomplete.'), href: ex + 'PRONATION/' },
      ] },
    ] },
    { id: 'sample', nav: t('記録を再生', 'Replay data'), eyebrow: '06 / START WITHOUT A SENSOR', title: t('機器がなくても、記録を見比べられます。', 'Explore recordings without a sensor.'), lead: t('サンプルデータには、健常者1名による通常歩行・病的歩行の模擬8種・トレッドミル走行3速度が含まれます。左右のINSOLEと撮影動画を比較するための参考データです。', 'The sample dataset contains normal walking, eight simulated pathological walking patterns and three treadmill running speeds, performed by one healthy participant. It is reference material for comparing bilateral INSOLE recordings with video.'), blocks: [
      { type: 'steps', items: [
        { title: t('動画と波形を再生します', 'Replay video and traces'), body: t('サンプルデータのページで試技を選び、動画とセンサー値を見ます。配布ファイルが含まれないプレビューでは再生できないため、説明とダウンロード案内を確認します。', 'Choose a trial on the sample-data page to inspect video and traces. Source-only previews cannot play the missing media; they provide descriptions and download links.') },
        { title: t('時刻合わせの条件を読みます', 'Read the alignment method'), body: t('左右と動画は別々の時計です。このデータセットでは冒頭のジャンプを使ってずれを補正しています。配布CSVのtimestampはUNIX秒で、このページの最小コードのmsとは単位が違います。', 'Left, right and video have separate clocks. This dataset aligns them using the opening jump. Its CSV timestamp is UNIX seconds, unlike the millisecond fields in the minimal recorder above.') },
        { title: t('ファイルの用途を選びます', 'Choose the files you need'), body: t('センサーCSV、ARKit骨格、動画を、まとめて、または試技ごとに取得できます。これは記録データの再生です。Gait Reportの合成デモとは区別してください。', 'Download sensor CSV, ARKit skeleton data and video together or by trial. These are recordings; distinguish them from the synthetic Gait Report demo.') },
      ] },
      { type: 'callout', tone: 'tip', title: t('自分のCSVから加速度を再生するには', 'Replay acceleration from your own CSV'), body: t('「つくる」の<a href="develop/#csv-replay">CSV再生コード</a>は、<code>timestamp_ms,x_G,y_G,z_G</code>の4列を読みます。このページの記録を使う場合は、<code>rx_elapsed_ms,accX_G,accY_G,accZ_G</code>を取り出し、その4列名へ変換します。加速度だけを200サンプル/秒で順に再生するため、元の時刻や受信間隔は再現しません。INSOLE mode 4の記録も元の100 Hzの速さにはなりません。', 'The <a href="develop/#csv-replay">CSV replay code in Build</a> reads four columns: <code>timestamp_ms,x_G,y_G,z_G</code>. To use this recorder’s output, extract <code>rx_elapsed_ms,accX_G,accY_G,accZ_G</code> and rename them to those four columns. It replays acceleration only, in row order at 200 samples/s; original timestamps and arrival intervals are not reproduced. INSOLE mode 4 recordings therefore do not play at their original 100 Hz rate.') },
      { type: 'cta', title: t('まず1試技を見てみます。', 'Start with one trial.'), actions: [action('サンプルデータを開く', 'Open sample data', 'sample-data/', 'research-replay', 'primary'), action('データの利用条件を読む', 'Read dataset terms', 'sample-data/#terms', 'research-data-terms')] },
    ] },
    { id: 'limits', nav: t('制約と条件', 'Limits & terms'), eyebrow: '07 / BEFORE YOUR STUDY', title: t('記録条件と、利用条件を残します。', 'Keep the conditions with the results.'), blocks: [
      { type: 'checklist', id: 'research-ready', items: [
        { id: 'research-version', label: t('SDK・FW・取得モード・レンジ・校正を記録します', 'Record SDK, firmware, mode, ranges and calibration'), hint: t('SDKはベータ版です。利用可能なモードはFWに依存します。FW不明のときにavailableModesへ表示されても、対応確認済みとは限りません。', 'The SDK is beta. Modes depend on firmware. A mode listed in availableModes when firmware is unknown is not proof of support.') },
        { id: 'research-loss', label: t('実受信数・欠損・時計のずれを確認します', 'Check received counts, gaps and clock offsets'), hint: t('BLEの配送とブラウザ処理を含む経路です。lost_dataやパケット番号を確認し、欠損を0として補いません。別々の時計のドリフト量や同期精度は、このガイドでは保証しません。', 'Data passes through BLE delivery and browser scheduling. Inspect lost_data and packet counters; do not silently replace gaps with zero. This guide guarantees no drift or synchronization accuracy.') },
        { id: 'research-browser', label: t('当日の端末で短い試行をします', 'Make a short trial on the actual computer'), hint: t('HTTPS / localhostで、Chrome / Edge（デスクトップ・Android）、iOSではBluefyなどを使います。Safari / FirefoxはWeb Bluetooth接続に非対応です。', 'Use HTTPS / localhost with Chrome / Edge on desktop or Android, or a Web Bluetooth browser such as Bluefy on iOS. Safari / Firefox cannot connect over Web Bluetooth.') },
      ] },
      { type: 'faq', items: [
        { q: t('ライブラリは研究に使えますか？', 'Can I use the library for research?'), a: t('<a href="LICENSE.md">LICENSE.md</a>では、大学・研究機関などでの非商用研究、教育・ワークショップ、個人制作、試作・社内検証などを無償利用の対象としています。改変も可能です。無償範囲で再配布する場合は、利用方針と著作権表示をそのまま同梱します。有料アプリ・有料サービス・商用SDK連携・受託開発・事業サービスには別途商用契約が必要です。OSI承認のオープンソースライセンスではありません。', '<a href="LICENSE.md">LICENSE.md</a> allows free use and modification for academic and non-commercial research, education, workshops, personal projects, prototypes and internal experiments, among the listed uses. Redistribution within that scope must include the unchanged policy and copyright notice. Paid apps, paid services, commercial SDK integrations, commissioned development and business services require a separate agreement. This is not an OSI-approved open-source license.') },
        { q: t('サンプルデータを共同研究者に渡せますか？', 'Can I share the sample dataset with collaborators?'), a: t('データそのもの（CSV・JSON・動画・画像）の再配布はできません。<a href="sample-data/">配布ページのリンク</a>を共有してください。データから作った図表・統計値・解析結果は論文や発表に使えます。有料の製品・サービスの開発や評価は事前にORPHEへ相談します。被験者の特定、モザイク除去や映像復元、人物識別や生成モデル学習への動画・画像利用は禁止されています。<a href="sample-data/#terms">データの全利用条件</a>を確認してください。', 'Do not redistribute dataset files (CSV, JSON, video or images); share the <a href="sample-data/">distribution page</a> instead. Derived figures, statistics and analysis results may appear in papers and presentations. Consult ORPHE before paid-product or service development or evaluation. Identifying the participant, removing mosaics or reconstructing video, or using video/images for person identification or generative-model training is prohibited. Read the <a href="sample-data/#terms">complete dataset terms</a>.') },
        { q: t('出典はどう書きますか？', 'How should I acknowledge the data?'), a: t('サンプルデータは「ORPHE INSOLE サンプルデータ（ORPHE Inc., 2026）」と<a href="sample-data/">このデータのページURL</a>を記載します。データは模擬による参考値で、臨床の基準値ではありません。現状有姿・無保証で、内容変更や公開停止があり得ます。SDKそのものの論文引用形式は、このリポジトリには指定されていません。', 'For the sample data, include “ORPHE INSOLE サンプルデータ（ORPHE Inc., 2026）” and the <a href="sample-data/">dataset page URL</a>. It is simulated reference material, not clinical normative data, supplied as is without warranty and subject to change or withdrawal. The repository does not prescribe a paper citation format for the SDK itself.') },
      ] },
    ] },
    { id: 'next', nav: t('次の一歩', 'Next steps'), eyebrow: 'NEXT / BUILD YOUR METHOD', title: t('計測コードを、自分の手順に育てます。', 'Build a method you can reproduce.'), blocks: [
      { type: 'cta', title: t('記録と解析をつくる', 'Build your recorder and analysis'), body: t('接続から確認するなら「はじめる」、自分の計測画面に組み込むなら「つくる」へ進みます。不具合は各ページの報告ボタンから、参加者の情報を含めずに送ってください。', 'Use Get started for connection setup or Build to integrate data into your own measurement interface. Report problems through Feedback without participant information.'), actions: [action('つくる', 'Build', 'develop/', 'research-build', 'primary'), action('はじめる', 'Get started', 'start/', 'research-start'), action('GitHub Issues', 'GitHub Issues', 'https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/issues', 'research-help')] },
    ] },
  ],
};
