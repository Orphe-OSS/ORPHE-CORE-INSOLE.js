# ORPHE-CORE-INSOLE.js

ORPHE CORE / ORPHE INSOLE を Web Bluetooth で扱う SDK。

- 紹介ページ: https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js/ （English: https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js/en/ ）
- API リファレンス（TypeDoc）: https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js/api_doc/
- サンプル集: https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js-EXAMPLE/

```ts
import { OrpheCoreInsole, insoleProfile } from 'orphe-core-insole';

const ble = new OrpheCoreInsole({ profile: insoleProfile() });
ble.on('converted_press', (press) => console.log(press.values)); // 6ch 圧力 [N]
ble.on('euler', (euler) => console.log(euler.roll, euler.pitch, euler.yaw));
await ble.begin('SENSOR_VALUES', { autoReconnect: true });
```

## 特長

- CORE / INSOLE を同じ API で扱える
- `availableModes` は既知のFWリリース日でモードを絞り込む（FW不明時は対応未確定のモードも含む）
- `autoReconnect: true` で切断時の自動再接続を有効化。記憶デバイスへの chooser なし再接続にも対応
- 対応FWでのFIFOバッファ収録と、INSOLE向け歩容解析（CSV出力付き）
- `useSharedBridge: true` でタブ間の接続共有を有効化

## 動作環境

- Web Bluetooth に対応したブラウザ（Chrome / Edge。HTTPS または localhost）
- 開発には Node.js 22 以上

## インストール

### CDN（`<script>` で読み込む）

jsDelivr から配信しています。`@v<version>` には [リリースタグ](https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/tags) を指定します。

```html
<!-- SDK 本体。公開 API はグローバル OrpheCoreInsoleJS に入る -->
<script src="https://cdn.jsdelivr.net/gh/Orphe-OSS/ORPHE-CORE-INSOLE.js@v0.6.0/dist/browser/orphe-core-insole.js"></script>
<!-- 接続 UI（buildCoreToolkit / buildInsoleToolkit）を使う場合のみ。SDK 本体の後に読み込む -->
<script src="https://cdn.jsdelivr.net/gh/Orphe-OSS/ORPHE-CORE-INSOLE.js@v0.6.0/dist/browser/orphe-core-insole-toolkit.js"></script>
<script>
  const { OrpheCoreInsole, coreProfile } = OrpheCoreInsoleJS;
  const ble = new OrpheCoreInsole({ profile: coreProfile() });
  ble.on('converted_acc', (acc) => console.log(acc.x, acc.y, acc.z));
  button.onclick = () => ble.begin('SENSOR_VALUES');
</script>
```

新 API（`OrpheCoreInsole` など）はトップレベルのグローバルには置かず、`OrpheCoreInsoleJS` から取り出します。
旧ライブラリ互換の `Orphe` / `OrpheInsole` などは移行用に同名のグローバルにも置いています（[旧 API からの移行](#旧-api-からの移行)）。

縮小版は `orphe-core-insole.min.js` / `orphe-core-insole-toolkit.min.js` です。
CDN 版を使ったサンプル集は [ORPHE-CORE-INSOLE.js-EXAMPLE](https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js-EXAMPLE/)（[ソース](https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE)）にあります。

### ソースからビルドする

npm には未公開です。クローンしてビルドします。

```bash
git clone https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js.git
cd ORPHE-CORE-INSOLE.js
npm install
npm run build           # dist/ に ESM と型定義を出力
npm run build:browser   # dist/browser/ に <script> 用のファイルを出力
```

### リリース

`main` に push すると、`package.json` の version に対応するタグ（`v<version>`）が無ければ
GitHub Actions（`.github/workflows/release.yml`）が `dist/browser` をビルドしてタグを作ります。
jsDelivr はそのタグから配信します。

新しい版を配信し、サンプル集まで反映する流れは次のとおりです。

1. 作業ブランチで `npm version patch`（機能追加は `minor`）を実行し、`develop` への PR をマージします。
2. `develop` → `main` の PR をマージすると、`release.yml` がチェック・ビルドを通してタグ `v<version>` を作り、jsDelivr から配信されます。
3. [ORPHE-CORE-INSOLE.js-EXAMPLE](https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE) の `sdk-bump.yml`（毎日 9:00 JST）が新しいタグを検知し、
   example の CDN 参照を上げる PR を EXAMPLE の `develop` に作ります。すぐ反映したいときは手動で実行します。

   ```bash
   gh workflow run sdk-bump.yml -R Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE
   ```

4. EXAMPLE の PR で主要な example を実機で確認してマージし、EXAMPLE の `develop` → `main` をマージすると GitHub Pages に公開されます。

## 開発

```bash
npm test             # ユニットテスト
npm run check        # 型チェック + テスト
npm run build        # dist/ に出力
npm run example      # サンプル（example/）を起動
npm run docs         # api_doc/ に TypeDoc を出力
npm run build:site   # 紹介ページ index.html を正規化し en/index.html を生成
```

### 紹介ページ（GitHub Pages）

`index.html` が紹介ページの正本で、文言はページ内の `translations` 辞書（ja / en）にあります。
`en/index.html` は `npm run build:site` の生成物なので直接編集せず、編集後に再生成してコミットします。
`main` に push すると `.github/workflows/pages.yml` が TypeDoc を生成し、ページと一緒に GitHub Pages へ公開します。

## 使い方

### 接続と購読

```ts
import { OrpheCoreInsole, coreProfile, insoleProfile } from 'orphe-core-insole';

const ble = new OrpheCoreInsole({
  profile: insoleProfile(),   // CORE なら coreProfile()
  id: 0,                      // 複数台つなぐときのスロット番号
  events: {
    onConnect: () => console.log('接続'),
    onDisconnect: () => console.log('切断'),
    onError: (error) => console.error(error),
  },
});

ble.on('acc', (acc) => { /* 加速度 */ });
ble.on('*', (sample) => { /* 1 サンプル全体 */ });

await ble.begin('SENSOR_VALUES', { autoReconnect: true });
// ...
ble.stop();
```

### CORE / INSOLE を自動で判別する

`profile` を省略すると `autoProfile()` になり、chooser に CORE と INSOLE の両方が出ます。選んだデバイスの名前で種別を判別します（`INS` で始まる名前なら INSOLE、それ以外は CORE）。

```ts
import { OrpheCoreInsole } from 'orphe-core-insole';

const ble = new OrpheCoreInsole();
await ble.begin();   // 種別を省略すると、CORE は STEP_ANALYSIS、INSOLE は SENSOR_VALUES で開始する
ble.profile.kind;    // 'core' | 'insole'（接続前は 'auto'）
```

判別後に使うプロファイルへオプションを渡すときは `autoProfile()` を明示します。

```ts
import { OrpheCoreInsole, autoProfile } from 'orphe-core-insole';

const ble = new OrpheCoreInsole({
  profile: autoProfile({ core: { /* coreProfile() のオプション */ }, insole: { /* insoleProfile() のオプション */ } }),
});
```

記憶デバイスの保存先は `coreProfile()` / `insoleProfile()` とは別になります。`availableModes` は `readFirmwareInfo()` か `begin()` で接続して種別が決まるまで空です。

### 購読できるフィールド

| プロファイル | フィールド |
|---|---|
| CORE | `acc` `gyro` `quat` `converted_acc` `converted_gyro` `gait` `stride` `pronation` `steps_number` `calorie` ほか |
| INSOLE | `acc` `gyro` `quat` `euler` `press` `converted_acc` `converted_gyro` `converted_press` `ble_frequency` `lost_data` |

### 取得モード

```ts
await ble.readFirmwareInfo();   // 接続だけ先に済ませる
ble.availableModes;             // [{ id: 'STREAMING_4', label: 'Full sensor 100 Hz' }, ...]
```

| プロファイル | `begin()` の種別 | オプション |
|---|---|---|
| CORE | `SENSOR_VALUES` / `STEP_ANALYSIS` / `STEP_ANALYSIS_AND_SENSOR_VALUES` | `range`（加速度・角速度のレンジ） |
| INSOLE | `SENSOR_VALUES` | `streamingMode`: 1（姿勢 + 加速度 + 角速度）/ 3（圧力 + IMU）/ 4（全センサー） |

`availableModes` のIDは `begin()` の種別と必ずしも一致しません。`STREAMING_*` は `insoleStreamingModeOf(id)` で番号に変換し、例えば `begin('SENSOR_VALUES', { streamingMode: 4 })` と指定します。`FIFO` は `FifoRecorder.start()` で開始します。

COREの種別省略時は `STEP_ANALYSIS` です。加速度を購読する場合は `SENSOR_VALUES`、歩容解析も同時に使う場合は `STEP_ANALYSIS_AND_SENSOR_VALUES` を指定します。`gait` は歩数が増えたときに配送され、固定30Hzのイベントではありません。

INSOLEのリアルタイムセンサー配信は次の仕様です。歩容解析は下記の `InsoleGait` を使います。

| streamingMode | 取得フィールド | サンプリング | パケット送出 |
|---|---|---|---|
| 1 | クォータニオン・加速度・角速度（圧力なし） | 200Hz | 50Hz |
| 3 | 加速度・角速度・圧力（クォータニオンなし） | 200Hz | 50Hz |
| 4（既定） | クォータニオン・加速度・角速度・圧力 | 100Hz | 50Hz |

#### 圧力の荷重換算（`converted_press`）と個体別校正係数

`press` は ADC 生値、`converted_press` は荷重 [N] です。FW が 20260428 以降なら、`begin()` の中で 6ch ぶんの個体別校正係数を取得し、`ble.profile.pressure_calibrations` にセンサー番号順で保持します。取得は `begin()` の完了までに終わります。

- 係数が使えない場合は、既定式で換算します。orphe_insole_demo_app と同じ全 ch 共通の指数関数 `2.77942·exp(0.00235·x) + 4.14411` で、x（ADC 生値）が 240 以下なら 0 にします。次の場合が該当します。
  - FW が古い、または不明
  - `insoleProfile({ pressureCalibration: { fetch: false } })` で取得を無効にした
  - 応答がない
  - 係数が未書き込み（func 0・係数がすべて 1.0）
  - 換算結果が非有限
- 係数が使えない ch は、`pressure_calibrations` の要素が `null` になります。1ch も取れなければ配列自体が `null` です。
- 換算式は、func 0 が `c1·exp(c2·x) + c3`、func 1 が `c1·x⁴ + c2·x³ + c3·x² + c4·x + c5` です（x は ADC 生値）。負の結果は 0 にします。
- 接続中は `ble.commands.fetchPressureCalibrations()` で取り直せます。
  - 例外は出さず、`onError` も呼びません。取れなければ `null` を返し、既定係数で換算します。
  - 全 ch が揃うまで、前の値を使い続けます。
  - mode 1 で計測中なら、取得の間だけ mode 4 にしてから元に戻します。
- FIFO の CSV も、同じ係数と既定係数で N に換算します。
- 換算式は `pressureToNewton(raw, calibration, sensorIndex)` / `defaultPressureToNewton(raw, sensorIndex)`、既定式の係数と閾値は `DEFAULT_PRESSURE_CALIBRATION` / `DEFAULT_PRESSURE_THRESHOLD_RAW` として export しています。
- v0.3.0 までの既定係数（ch ごとの 4 次多項式。ORPHE-INSOLE.js・insole_client e342620 と同じ値）は、v0.4.0 で既定から外しました。`DEFAULT_PRESSURE_COEFFICIENTS`（deprecated）として残しています。

```ts
ble.on('converted_press', (press) => console.log(press.values));        // [N] × 6ch
await ble.begin('SENSOR_VALUES', { streamingMode: 4 });
console.log(ble.profile.pressure_calibrations);                          // [{ func, coefficients }, …] | null
const calibrations = await ble.commands.fetchPressureCalibrations({ timeoutMs: 1000 }); // 取り直し
```

動作例は `example/calibrated-pressure.html` にあります。

#### 圧力センサーの配置（INSL1.0 / INSL1.1）

INSOLE は個体によって、圧力センサー ④⑤ の位置が違います。`press.values[i]` はどちらもセンサー i + 1 の値で、並び順は同じです。

| ch | INSL1.1（新配置） | INSL1.0（旧配置） |
|---|---|---|
| ① | つま先内側 | つま先内側 |
| ② | 母趾球 | 母趾球 |
| ③ | つま先外側 | つま先外側 |
| ④ | **小趾球（外側中足部）** | 中足部中央 |
| ⑤ | **土踏まず外側** | 中足部外側 |
| ⑥ | 踵 | 踵 |

`begin()` で FW 名から版を判定し、`ble.profile.hardware_revision` に入れます。判定は次のとおりです。

- FW が `INSL-1-0001` 以降（`INSL-1-0002` なども含む）なら INSL1.1。
- 例外として `INSL-1-0000-20260622-01` も INSL1.1。
- それ以外と FW 不明は INSL1.0。

判定関数は `insoleHardwareRevision(firmware)` として export しています。

CoP（`OrpheInsoleUtils.computeCoP`）の既定の座標 `SENSOR_LAYOUT` は、FW 不明のときと同じ INSL1.0 です。INSL1.1 の個体や記録には `ble.profile.sensor_layout`（判定した版に合う座標）か `SENSOR_LAYOUT_INSL1_1` を渡してください。座標の配列と各点は凍結しているので、左足用には `mirrorForSide()` で新しい配列を作ります。`useSharedBridge` で Secondary になったタブは `begin()` を通らないため、`hardware_revision` / `sensor_layout` は `null` のままです（`computeCoP` は既定の INSL1.0 で計算します）。旧名の `SENSOR_LAYOUT_IMAGE` は INSL1.0 の画像座標として残しています（deprecated）。インソール写真の上に印を描くときは、`sensorLayoutImageFor(revision)`（`SENSOR_LAYOUT_IMAGE_INSL1_0` / `SENSOR_LAYOUT_IMAGE_INSL1_1`）で画像比率の座標を取れます。

```ts
await ble.begin('SENSOR_VALUES', { streamingMode: 4 });
console.log(ble.profile.hardware_revision);                     // 'INSL1.1' | 'INSL1.0'
const { computeCoP, mirrorForSide, pressureSensorLabelsFor } = OrpheInsoleUtils;
const layout = mirrorForSide(ble.profile.sensor_layout!, 'left'); // 左足は x を反転
ble.on('press', (press) => console.log(computeCoP(press.values, layout)));
console.log(pressureSensorLabelsFor(ble.profile.hardware_revision!).map((l) => l.ja));
```

### FIFO バッファ収録

COREは20260125以降、INSOLEは20260510以降のFWが必要です（COREの20260905より前のFWは蓄積数を返しませんが、収録できます）。既知の非対応FWでは開始を拒否します。FW情報が取得できない場合はモードを絞り込まないため、`availableModes` にFIFOがあっても対応確認済みとは限りません。

バッファ再取得で欠損回復を試みますが、回復不能な欠損は `onDataLoss` で通知します。`stopOnLoss` の既定は `false` で収録を継続します。欠損時に停止したい場合は `new FifoRecorder(ble, { stopOnLoss: true })` としてください。

INSOLEのFIFOデータパケットはFWによって2形式あり、自動で判別します。FW 20260924.1以降は1パケット8サンプル（200バイト）、それより前は4サンプル（104バイト）です。8サンプル形式ではシリアル番号の進みが約26/秒になり、CSVは1シリアルにつき8行になります。サンプル数や時間をシリアル数から換算するときは4を決め打ちせず、`fifo.framesPerPacket`（`onProgress` にも同名のフィールドがあります）を使ってください。追従遅れの上限は `fifo.ringCapacity` で分かります。1件も回収できないときは、届いた通知の内訳を `fifo.notifyStats` で確認できます。

```ts
import { FifoRecorder } from 'orphe-core-insole';

const fifo = new FifoRecorder(ble);
fifo.onSamples = (deviceId, samples) => { /* 回収したサンプル */ };
fifo.onDataLoss = (info) => console.warn(`欠損 ${info.dropped}`);

await fifo.start();     // 使えないデバイスでは false
// ...
await fifo.stop();
fifo.download('capture.csv');
```

### 歩容解析（INSOLE）

```ts
import { InsoleGait } from 'orphe-core-insole';

const gait = new InsoleGait(ble);
gait.onGait = (deviceId, row) => { /* 1 歩ぶんの歩容パラメーター */ };
await gait.start();
// ...
await gait.stop();
gait.download('gait.csv');
```

STEP_ANALYSIS の送り方は INSOLE の FW によって異なります。どちらのパケットも自動で判別してデコードし、同じ `GaitRow` で `onGait` に渡します。

| FW | 送り方 |
|---|---|
| 20260924 より前 | 1 歩ぶんを 3 種のサブパケット（header 51, 20byte）に分けて送る。motion（`onMotion`）も常時届く |
| 20260924 以降 | Step 検出時に 1 歩ぶんを 1 パケット（header 59, 51byte）で送る。motion は無く、静止中は通知が来ない。歩行タイプ `other` が届くことがある |

`gait.sendsOnlyOnSteps` が `true`（INSOLE かつ FW 20260924 以降）のときは、静止中に通知が来なくても故障ではありません。`InsoleToolkitSession` はこの場合に到着確認を省き、`onDiagnostic` へ `liveness-deferred` を出します。

### 自動再接続

自動再接続は既定で無効です。`begin()` のオプションで明示的に有効にします。

```ts
await ble.begin('SENSOR_VALUES', {
  autoReconnect: true,
  reconnect: { intervalMs: 3000, maxAttempts: 120 },
});
```

進行は `onReconnectAttempt` / `onReconnectSuccess` / `onReconnectFailed` で受け取れます。

### ライフサイクルイベント

コンストラクタの `events` のほか、`onEvent()` で構築後に何個でも購読できます（toolkit が作ったインスタンスにも使えます）。解除関数を返します。

```ts
const off = ble.onEvent('onConnect', (uuid) => console.log('接続', uuid));
ble.onEvent('onDisconnect', () => console.log('切断'));
ble.onEvent('onReconnectAttempt', (info) => console.log(`${info.attempt}/${info.maxAttempts}`));
off();
```

### デバイスコマンド

`ble.commands` にデバイス固有のコマンドがあります。プロファイルごとに型が決まります（autoProfile は接続して種別が決まってから使えます）。

| プロファイル | コマンド |
|---|---|
| CORE | `setLED(on, pattern)` `setLEDBrightness(0..255)` `setRange({ acc, gyro })` `setMountPosition(0..3)` `startInstepSetup()` `resetAttitude()` `resetAnalysisLogs()` `readDeviceInformation()` `writeDeviceInformation(settings)` |
| INSOLE | `setDataStreamingMode(1 \| 3 \| 4)` `resetAnalysisLogs()` `readDeviceInformation()` `fetchPressureCalibrations({ timeoutMs, retries })` |

```ts
await ble.commands.setLED(true, 2);
const info = await ble.commands.readDeviceInformation();   // ble.profile.device_information も更新される
console.log(info.battery);
```

CORE の取付位置は `0`: 左足底、`1`: 右足底、`2`: 左足背、`3`: 右足背です。
足背（instep）に付けるときは、取付位置を設定してから `startInstepSetup()` で取付角度をセットアップします。足を水平にして静止した状態で呼んでください。

```ts
await ble.commands.setMountPosition(2);   // 2: 左足背, 3: 右足背
await ble.commands.startInstepSetup();
```

取付位置が足底のままなら reject します。CORE は成否を返さないため、resolve は要求を送ったことだけを表します。計測中に足が動いたときは、もう一度呼んでください。

時刻は `ble.readDateTime()` / `ble.writeDateTime(date)` / `ble.syncTime()` で扱えます（begin() の中でも自動で同期します）。
直近に begin() で開始した種別は `ble.lastBeginType` でわかります。

### シミュレータ（実機なしで動かす）

`createInsoleSimulator()` は擬似 INSOLE につながった `OrpheCoreInsole` を返します。実機と同じパース経路を通るので、`on()` / `commands` / `lost_data` / `ble_frequency` がそのまま動きます。

```ts
const ble = location.search.includes('sim=1')
  ? createInsoleSimulator(0, { preset: 'walk' })       // 'walk' | 'stand' | 'sway'、または frames で再生
  : new OrpheCoreInsole({ profile: insoleProfile() });
ble.on('press', (press) => draw(press.values));
await ble.begin('SENSOR_VALUES', { streamingMode: 4 });
```

FIFO・歩容解析（STEP_ANALYSIS）・圧力校正係数の応答は持ちません。`buildInsoleToolkit(…, { simulator: true })` でも使えます。

FW 情報は、既定では持ちません（FW 不明として扱い、圧力配置は INSL1.0）。`firmware` に FW 名を渡すと GET_FW_NAME で返し、合成データの圧力配置もその FW から判定した版に合わせます。

```ts
const ble = createInsoleSimulator(0, { preset: 'walk', firmware: 'O-L4R5-35xx-BC-INSL-1-0001-20261005-01' });
await ble.begin('SENSOR_VALUES', { streamingMode: 4 });
console.log(ble.profile.hardware_revision); // 'INSL1.1'
```

接続 UI では `buildInsoleToolkit(…, { simulator: { firmware: '…' } })` のように、`simulator` に同じ設定を渡せます。同じスロットで設定を変えて呼び直すと、シミュレータを作り直します。

FW のリリース日によって、`availableModes` に FIFO・STEP_ANALYSIS が並ぶようになります。ただしシミュレータはそれらに応答しません。形式の違う FW 名を渡すと、作成時に `RangeError` になります。

### アドバタイズの監視（INSOLE）

```ts
await ble.watchAdvertisements();   // 未対応の環境では false
ble.on('status', (status) => console.log(status.battery, status.version));
```

### 複数台とタブ間共有

タブ間共有は既定で無効です。

- 複数台は `id` を変えて `OrpheCoreInsole` を台数ぶん作ります。`deviceGuard` で二重割当を防げます。
- `begin(type, { useSharedBridge: true })` にすると、同じスロットの BLE 接続を別タブと共有します。別タブが接続中なら BLE に触らずそのタブから受信し（`ble.sharedBridgeRole === 'secondary'`）、いなければ自分が接続して配信します（`'primary'`）。

### 接続 UI（toolkit）

`orphe-core-insole-toolkit.js` を読み込むと、`buildCoreToolkit()` / `buildInsoleToolkit()` / `buildCoreCompanionToolkit()` で接続トグルと設定モーダルを作れます（Bootstrap 5 と bootstrap-icons が必要）。
操作対象の `cores`（= `bles`）/ `insoles` / `orpheCore` は `OrpheCoreInsole` です。

```js
buildCoreToolkit(document.querySelector('#toolkit'), 'CORE 01', 0, 'SENSOR_VALUES');
cores[0].on('converted_acc', (acc) => { /* … */ });
cores[0].onEvent('onConnect', () => { /* … */ });

buildInsoleToolkit(document.querySelector('#toolkit1'), 'INSOLE 01', 1, { streamingMode: 4 });
insoles[1].on('press', (press) => { /* … */ });
const session = getInsoleToolkitSession(1);   // 計測（リアルタイム / FIFO / 歩容）の制御
```

### サイト機能（v0.6.0 から）

Toolkitには、アクセス計測・このブラウザ内のゲーム結果・不具合や要望の報告画面が含まれます。自動で有効になるのは公式のSDK・サンプルサイトだけです。自分のサイトやlocalhostでは、明示的に有効にするまで通信・保存・イベント監視・UI追加を行いません。自分のサイトで使う場合は、送信先を自分のものに置き換え、接続UIを作る前に設定します。詳しくは[サイト機能](docs/site-features.md)をご覧ください。

The toolkit includes access analytics, browser-local game results and a feedback dialog, introduced in **v0.6.0**. They activate automatically only on the official SDK and examples sites. Elsewhere, including localhost, they make no requests, access no storage, attach no listeners and add no UI until explicitly enabled. Configure your own destinations before building the connection UI; see [site features](docs/site-features.md).

```html
<script src="https://cdn.jsdelivr.net/gh/Orphe-OSS/ORPHE-CORE-INSOLE.js@v0.6.0/dist/browser/orphe-core-insole.js"></script>
<script src="https://cdn.jsdelivr.net/gh/Orphe-OSS/ORPHE-CORE-INSOLE.js@v0.6.0/dist/browser/orphe-core-insole-toolkit.js"
  data-page="MY-GAME" data-lang="ja" data-feedback-button="hidden"></script>
<script>
  // 自分のサイトでのみ必要です。送信先は自分のものに置き換えます。
  // Only needed on your own site. Replace both destinations with yours.
  configureOrpheSite({
    enabled: true,
    site: 'my-site',
    analytics: { endpoint: 'https://YOUR-SITE.goatcounter.com/count' },
    results: true,
    feedback: { repo: 'YOUR-ACCOUNT/YOUR-REPO', button: 'hidden' }
  });
  // ゲーム終了時に1回だけ呼びます。Call once when a play ends.
  function recordFinishedPlay(score, durationS) {
    window.OrpheSite && OrpheSite.result({
      game: 'MY-GAME', outcome: 'finish', metrics: { score, durationS }
    });
  }
  // 自分の報告ボタンのclickハンドラーから呼びます。
  // Call from your own feedback button's click handler.
  function openFeedback() {
    window.OrpheSite && OrpheSite.feedback.open({ kind: 'bug' });
  }
</script>
```

`data-feedback-button="hidden"` はToolkitのヘッダーとフローティングボタンを非表示にします。ページ側のボタンから `OrpheSite.feedback.open()` を呼べます。ゲーム中は `feedback.hide()`、メニューに戻ったら `feedback.show()` を使います。`hidden` 指定は `show()` でも解除されません。接続UIが不要なページは、SDK本体を読み込まず `orphe-core-insole-site.js`（縮小版 `.min.js`）だけを使えます。両バンドルを読み込んでも、サイト機能は1つのインスタンスを共有します。

Use `data-feedback-button="hidden"` when the page frame owns the feedback button; it can call `OrpheSite.feedback.open()`. Call `feedback.hide()` during play and `feedback.show()` on menus. `show()` does not override the configured hidden button. Pages without a connection UI can load only `orphe-core-insole-site.js` (or `.min.js`), without the SDK. Both bundles share a single site instance.

### エラー

```ts
try {
  await ble.begin();
} catch (error) {
  if (error instanceof TransportError && error.code === 'NO_DEVICE') { /* chooser でキャンセル */ }
}
```

## 旧 API からの移行

ORPHE-CORE.js の `Orphe` と ORPHE-INSOLE.js の `OrpheInsole` は、互換クラスとして残しています（`new Orphe(0)` + `gotAcc = …` のまま動きます）。
新しく書くコードでは次の対応で `OrpheCoreInsole` を使ってください。

| 旧 API | 新 API |
|---|---|
| `new Orphe(0)` / `new OrpheInsole(0)` | `new OrpheCoreInsole({ profile: coreProfile({ namePrefix: 'CR-' }), id: 0 })` / `insoleProfile()` |
| `ble.setup()` | 不要 |
| `ble.gotAcc = function (acc) {…}` | `ble.on('acc', (acc) => {…})`（`gotConvertedAcc` → `'converted_acc'` のように snake_case） |
| `ble.gotBLEFrequency` / `ble.lostData(serial, prev)` | `ble.on('ble_frequency', …)` / `ble.on('lost_data', ({ serial, prev }) => …)` |
| `ble.gotData = function (data, uuid)` | `ble.onRaw((uuid, data) => …)`（引数の順が逆） |
| `ble.onConnect = …` など | `ble.onEvent('onConnect', …)` またはコンストラクタの `events` |
| `setLED` / `resetMotionSensorAttitude` / `resetAnalysisLogs` / `getDeviceInformation` / `setDeviceInformation` | `ble.commands.setLED` / `resetAttitude` / `resetAnalysisLogs` / `readDeviceInformation` / `writeDeviceInformation` |
| `setDataStreamingMode(m)`（INSOLE） | `ble.commands.setDataStreamingMode(m)` |
| `ble.device_information` / `ble.streaming_mode` | `ble.profile.device_information` / `ble.profile.streaming_mode` |
| `ble.pressure_calibration` / `getPressureCalibration()`（INSOLE） | `ble.profile.pressure_calibrations`（要素は `{ func, coefficients }`）/ `ble.commands.fetchPressureCalibrations()` |
| `ble.notification_type` | `ble.lastBeginType` |
| `read` / `write` / `startNotify` / `stopNotify` / `bluetoothDevice` | `ble.transport.read` など / `ble.transport.device` |
| `forgetLastBluetoothDevice()` | `ble.transport.forgetRememberedDevice()` |
| `getDateTime()` / `syncCoreTime()` | `ble.readDateTime()` / `ble.syncTime()` |
| `OrpheInsoleFifo` / `OrpheInsoleGait` | `FifoRecorder` / `InsoleGait` |
| `OrpheInsoleSimulator` | `createInsoleSimulator()` |
| `begin(…, { useSharedBridge: true })` / `isBridgeSecondary` | 同じオプション / `ble.sharedBridgeRole === 'secondary'` |

互換クラス `OrpheInsole` の `pressure_calibration` と `getPressureCalibration({ timeoutMs })` は、ORPHE-INSOLE.js と同じ `{ sensor_index, func, coeffs }` の形で返します。違いが 1 点あります。ORPHE-INSOLE.js は 6ch 揃わなければ `null` ですが、こちらは使える ch だけを返し、欠けた ch を `null` 要素にします。

v0.2.0 から toolkit の `cores` / `insoles` / `orpheCore` は `OrpheCoreInsole` になりました。
toolkit を使う既存コードで `cores[0].gotAcc = …` の書き方を続ける場合は、`attachLegacyCallbacks(cores[0])` を 1 回呼んでください。
