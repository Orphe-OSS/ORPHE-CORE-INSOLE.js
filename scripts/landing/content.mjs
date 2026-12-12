// Copy and data for the landing page (index.html, ja/index.html, en/index.html).
//
// このファイルが LP の文章の「原本」です。文言を直すときはここだけを編集し、
// `npm run build:site` で HTML を作り直してください（HTML を直接編集しない）。
// t('日本語', 'English') の形で、日本語と英語を必ず対で書きます。
// 文中で使えるのは <br> と <code> だけです（{guide} {terms} はリンクに置き換わります）。
//
// 構成と順番は ORPHE-CORE.js の LP（Orphe-OSS/ORPHE-CORE.js #167）と同じです。
// ORPHE INSOLE に関わるところだけ、項目を足しています。
// ハードウェアの数値は orphe.io / shop.orphe.io の掲載値です。新しい数値を足すときは出典を確かめてください。

const t = (ja, en) => ({ ja, en });

const YT_LIST = 'PLP_ql9XSx6s2Dex83_jkLLz28Mw2X9P_2';
const GH = 'https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js';
const README = `${GH}#`;

export const links = {
  github: GH,
  shop: 'https://shop.orphe.io/products/orphe-core-3-0',
  product: 'https://orphe.io/core',
  mountStore: 'https://shop.orphe.io/products/orphe-core-shoelace-mount?variant=41745003511987',
  mountGuide: 'https://orphe-oss.github.io/ORPHE-CORE.js/docs/shoelace-mount-guide.html',
  insoleProduct: 'https://orphe.io/insole',
  insoleKit: 'https://shop.orphe.io/en/products/orphe-insole-%CE%B2-evaluation-kit',
  orphe: 'https://orphe.io/',
  coreJs: 'https://orphe-oss.github.io/ORPHE-CORE.js/',
  tutorial: 'https://orphe-oss.github.io/ORPHE-CORE.js/tutorial',
  tmuGallery: 'https://orphe-oss.github.io/ORPHE-CORE.js/ws/tmu2025/',
  bluefy: 'https://apps.apple.com/jp/app/bluefy-web-ble-browser/id1492822055',
  playlist: `https://www.youtube.com/playlist?list=${YT_LIST}`,
  examples: 'https://orphe-oss.github.io/ORPHE-CORE-INSOLE.js-EXAMPLE/',
  examplesSource: 'https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js-EXAMPLE/tree/main/',
  readmeUsage: `${README}使い方`,
  readmeToolkit: `${README}接続-uitoolkit`,
  readmeSimulator: `${README}シミュレータ実機なしで動かす`,
  readmeMigration: `${README}旧-api-からの移行`,
  license: 'LICENSE.md',
  sampleData: 'sample-data/',
  sampleTerms: 'sample-data/#terms',
};

export const meta = {
  title: t(
    'ORPHE-CORE-INSOLE.js | ORPHE CORE と ORPHE INSOLE の JavaScript ライブラリ',
    'ORPHE-CORE-INSOLE.js | JavaScript library for ORPHE CORE and ORPHE INSOLE'
  ),
  description: t(
    'ORPHE CORE と ORPHE INSOLE を、ブラウザの JavaScript から扱うためのライブラリ。足の動きと足裏の圧力を Web Bluetooth で受け取り、ゲーム、ビジュアル、サウンド、研究に活用できます。',
    'A library for using ORPHE CORE and ORPHE INSOLE from JavaScript in the browser. Receive foot motion and foot pressure over Web Bluetooth and put them to work in games, visuals, sound and research.'
  ),
};

// ページの一番上に出すお知らせ（ORPHE-CORE.js の LP では非推奨のお知らせだった場所）。
export const notice = {
  label: t('ORPHE-CORE.js・ORPHE-INSOLE.js をお使いの方へ', 'For ORPHE-CORE.js and ORPHE-INSOLE.js users'),
  badge: t('統合SDK', 'Unified SDK'),
  body: t(
    'ORPHE-CORE.js と ORPHE-INSOLE.js は、ORPHE-CORE-INSOLE.js にひとつになりました。これまでの書き方で使える互換クラスも用意しています。',
    'ORPHE-CORE.js and ORPHE-INSOLE.js are now one library: ORPHE-CORE-INSOLE.js. Compatibility classes let you keep your existing code style.'
  ),
  cta: t('移行のしかた', 'How to migrate'),
};

export const nav = {
  quickstart: t('Quick start', 'Quick start'),
  examples: t('Examples', 'Examples'),
  workshop: t('Workshop Materials', 'Workshop Materials'),
  api: t('API Reference', 'API Reference'),
  github: t('GitHub', 'GitHub'),
  buy: t('Buy ORPHE CORE 3.0', 'Buy ORPHE CORE 3.0'),
  langToggle: t('言語を切り替える', 'Switch language'),
};

export const hero = {
  eyebrow: t('JAVASCRIPT LIBRARY FOR ORPHE CORE & ORPHE INSOLE', 'JAVASCRIPT LIBRARY FOR ORPHE CORE & ORPHE INSOLE'),
  title: t('無限の創造力を<br>解放する。', 'Unleash<br>limitless creativity.'),
  lead: t(
    'ORPHE-CORE-INSOLE.js は、靴につけるモーションセンサー ORPHE CORE と、足裏の圧力を測るスマートインソール ORPHE INSOLE を、ブラウザの JavaScript から扱うためのライブラリです。センサー値と歩容データを受け取り、足の動きを様々な用途に活用できます。',
    'ORPHE-CORE-INSOLE.js is a library for using ORPHE CORE, a motion sensor worn on the shoe, and ORPHE INSOLE, a smart insole that measures foot pressure, from JavaScript in the browser. Read sensor values and gait data, and put foot motion to use in whatever you build.'
  ),
  tags: ['GAMES', 'VISUALS', 'SOUND', 'RESEARCH', 'EDUCATION'],
  ctaStart: t('3分で始める', 'Start in 3 minutes'),
  ctaMore: t('できることを見る', 'See what it can do'),
  meta: t('Chrome / Edge 対応 · ORPHE CORE 2.0 / 3.0 · ORPHE INSOLE', 'Works on Chrome / Edge · ORPHE CORE 2.0 / 3.0 · ORPHE INSOLE'),
  playBadge: 'PLAY NOW',
  playCta: t('SUPER VIRTUAL HURDLE を今すぐ遊ぶ', 'Play SUPER VIRTUAL HURDLE now'),
  playNote: t(
    'このゲームは ORPHE-CORE-INSOLE.js で作成されています。<br>センサーがなくても、キーボードで遊ぶことが可能です。',
    'This game is built with ORPHE-CORE-INSOLE.js.<br>No sensor? You can play with the keyboard.'
  ),
  imageAlt: t(
    'SUPER VIRTUAL HURDLE のプレイ画面。夜のスタジアムでハードルを跳ぶランナー',
    'SUPER VIRTUAL HURDLE gameplay: a runner clearing hurdles in a stadium at night'
  ),
  playDir: 'GAME-SUPER-HURDLE',
  playThumb: '_thumbnails/super-hurdle.png',
};

// key は計測用のラベル。local はこのサイト内、href は外部。
export const topLinks = [
  { key: 'github', label: 'SOURCE', name: 'GitHub', href: links.github },
  { key: 'api', label: 'DOCS', name: 'API Reference', local: 'api_doc/' },
  { key: 'buy-core', label: 'STORE', name: 'Buy ORPHE CORE 3.0', href: links.shop },
  { key: 'insole-kit', label: 'EVALUATION KIT', name: 'ORPHE INSOLE β', href: links.insoleKit },
  { key: 'workshop', label: 'YOUTUBE', name: 'Workshop Materials', href: '#workshop', play: true },
  { key: 'sample-data', label: 'DATASET', name: 'Sample Data', local: links.sampleData },
];

// list: true は、2 行が並列の項目。せまくて数字の下に 1 行で回すときは「 / 」で区切る
export const stats = [
  { num: '1', unit: 'LINE', list: true, text: t('script タグ1行で導入<br>アプリのインストール不要', 'One script tag<br>No app to install') },
  { num: '200', unit: 'HZ', text: t('ORPHE CORE 3.0 の<br>解析性能', 'Analysis rate of<br>ORPHE CORE 3.0') },
  { num: '6', unit: 'AXIS', list: true, text: t('加速度 XYZ<br>角速度 XYZ', 'Acceleration XYZ<br>Angular velocity XYZ') },
  { num: '6', unit: 'POINTS', text: t('ORPHE INSOLE の<br>足裏の圧力センサー', 'Foot pressure sensors<br>on ORPHE INSOLE') },
  { num: '50+', unit: 'EXAMPLES', text: t('動かせるサンプルと<br>ソースコード', 'Runnable samples<br>with source code') },
];

export const hardware = {
  eyebrow: 'HARDWARE',
  title: t('靴ひもにつける、<br>約20gのセンサー。', 'A 20 g sensor<br>that rides on your laces.'),
  lead: t(
    'ORPHE CORE〈オルフェコア〉は、身体動作計測を新たなレベルに進めるセンサーデバイスです。歩行・走行のリアルタイム可視化や、研究クラスの動作計測を手軽に運用できます。',
    'ORPHE CORE is a sensor device that advances human motion measurement. It makes real-time visualization of walking and running, and research-class motion measurement, easy to operate.'
  ),
  imageAlt: t('ORPHE CORE 3.0 本体', 'ORPHE CORE 3.0, front view'),
  specs: [
    [t('サイズ', 'Size'), t('45 × 29 × 14 mm', '45 × 29 × 14 mm'), true],
    [t('重量', 'Weight'), t('約 20 g', 'Approx. 20 g'), true],
    [t('センサー', 'Sensors'), t('加速度 XYZ、角速度 XYZ', 'Acceleration XYZ, angular velocity XYZ')],
    [t('解析性能', 'Analysis rate'), t('200 Hz', '200 Hz'), true],
    [t('本体仕様', 'Body'), t('Bluetooth、フルカラー LED、micro USB、IPX7、約8時間駆動', 'Bluetooth, full-color LED, micro USB, IPX7, approx. 8 hours of battery')],
    [t('対応シューズ', 'Compatible shoes'), t('EASYRUN SHIBUYA 3.0、RUNWALK ORPHE', 'EASYRUN SHIBUYA 3.0, RUNWALK ORPHE')],
    [t('両足計測', 'Both feet'), t('ORPHE CORE 3.0 が2個必要です', 'Requires two ORPHE CORE 3.0 units')],
    [t('同梱品', 'In the box'), t('本体、シューレースマウント、充電用 USB ケーブル', 'Sensor, shoelace mount, USB charging cable')],
  ],
  buy: t('ORPHE CORE 3.0 を購入', 'Buy ORPHE CORE 3.0'),
  product: t('製品の詳細', 'Product details'),
  mount: {
    eyebrow: 'SHOELACE MOUNT',
    title: t('手持ちのシューズに、<br>取り付ける。', 'Attach it to<br>the shoes you own.'),
    body: t(
      'ORPHE Official Store で購入できるシューレースマウントを使うと、ORPHE CORE 2.0 / 3.0 を靴ひものある手持ちのシューズに取り付けられます。足の甲に固定して使います。向き、取り付け手順、左右の確認は{guide}にまとめています。',
      'With the shoelace mount from the ORPHE Official Store, you can attach ORPHE CORE 2.0 / 3.0 to any laced shoes you already own. It sits on the instep. Orientation, mounting steps and left/right checks are covered in the {guide}.'
    ),
    imageAlt: t('シューレースマウントで靴ひもに取り付けた ORPHE CORE', 'ORPHE CORE attached to shoelaces with the shoelace mount'),
    guide: t('ガイド', 'guide'),
    store: t('ORPHE Official Store で購入', 'Buy at the ORPHE Official Store'),
  },
  // ここから ORPHE INSOLE。CORE と同じ形の板（写真 + 仕様）で、シューレースマウントの後に置く。
  insole: {
    eyebrow: 'ORPHE INSOLE',
    title: t('中敷きと入れ替える、<br>足裏の圧力センサー。', 'A foot pressure sensor<br>that replaces your insole.'),
    lead: t(
      'ORPHE INSOLE〈オルフェインソール〉は、片足6点の圧力センサーとモーションセンサーを内蔵したスマートインソールです。いつもの中敷きと入れ替えるだけで、体重のかかり方やバランスの変化をリアルタイムに計測できます。',
      'ORPHE INSOLE is a smart insole with six pressure sensors per foot and a motion sensor. Put it in place of your usual insole and measure weight distribution and changes in balance in real time.'
    ),
    imageAlt: t('ORPHE INSOLE の左右一組', 'A pair of ORPHE INSOLE'),
    plateTitle: 'ORPHE INSOLE β',
    specs: [
      [t('センサー', 'Sensors'), t('片足6点の圧力センサー、加速度 XYZ、角速度 XYZ', 'Six pressure sensors per foot, acceleration XYZ, angular velocity XYZ')],
      [t('計測範囲', 'Range'), t('±16 G / ±2000 dps / 0〜148 N', '±16 G / ±2000 dps / 0–148 N'), true],
      [t('サンプリング', 'Sampling'), t('100 Hz / 200 Hz（取得モードによる）', '100 Hz / 200 Hz (depends on the mode)')],
      [t('駆動時間', 'Battery'), t('約24時間', 'Approx. 24 hours')],
      [t('充電', 'Charging'), t('マグネット式。別売の ORPHE MAT でワイヤレス充電にも対応', 'Magnetic connector; wireless charging with the separately sold ORPHE MAT')],
      [t('提供形態', 'Availability'), t('Evaluation Kit（承認制。インソール3ペアと iOS アプリ）', 'Evaluation Kit, by approval (three pairs of insoles and an iOS app)')],
      [t('受賞', 'Award'), t('CES 2026 Innovation Awards Best of Innovation（Sports & Fitness）', 'CES 2026 Innovation Awards Best of Innovation (Sports & Fitness)')],
    ],
    rangeNote: t('計測範囲はストア掲載値です。', 'Ranges are as listed in the store.'),
    product: t('製品の詳細', 'Product details'),
    kit: t('Evaluation Kit について', 'About the Evaluation Kit'),
  },
};

export const how = {
  eyebrow: 'HOW IT WORKS',
  title: t('関数ひとつで、<br>様々な足のジェスチャを取得。', 'Write one function.<br>Get all kinds of foot gestures.'),
  lead: t(
    'ORPHE-CORE-INSOLE.js は Web Bluetooth で ORPHE CORE や ORPHE INSOLE に接続し、センサーが測った値をコールバック関数に渡します。受け取った値をどう使うかは自由。グラフにする、音を鳴らす、キャラクターを走らせる、CSV に記録する。',
    'ORPHE-CORE-INSOLE.js connects to ORPHE CORE or ORPHE INSOLE over Web Bluetooth and hands the measured values to your callback functions. What you do with them is up to you: draw a chart, play a sound, make a character run, or log a CSV.'
  ),
  codeTitle: t('あなたが書くコード', 'The code you write'),
  codeComment: t('// 加速度が届くたびに呼ばれる（単位は G）', '// Called every time acceleration arrives (in G)'),
  waveTitle: t('届くデータ', 'The data you get'),
  waveAlt: t(
    '歩行中の加速度 x・y・z のサンプル波形。接地のたびに z が跳ね上がる',
    'Sample waveform of acceleration x, y and z while walking; z spikes at each foot strike'
  ),
  strike: t('接地', 'strike'),
  waveCaption: t('サンプル波形（歩行4歩ぶんのイメージ）', 'Sample waveform (an illustration of four walking steps)'),
  points: [
    {
      label: 'WEB BLUETOOTH',
      title: t('ブラウザから、直接つながる', 'Connect straight from the browser'),
      body: t(
        'Web Bluetooth API で BLE 通信。Chrome や Edge を開けば、専用アプリなしで ORPHE CORE や ORPHE INSOLE に接続できます。',
        'BLE communication through the Web Bluetooth API. Open Chrome or Edge and connect to ORPHE CORE or ORPHE INSOLE with no dedicated app.'
      ),
    },
    {
      label: 'ONE API',
      title: t('CORE も INSOLE も、同じ書き方で', 'One API for CORE and INSOLE'),
      body: t(
        'ひとつのクラスで、どちらのセンサーにも接続できます。種類を指定しなければ、選んだセンサーを自動で判別します。',
        'One class connects to either sensor. Leave out the type and it detects which one you picked.'
      ),
    },
    {
      label: 'RAW + ANALYZED',
      title: t('生データも、歩容解析も', 'Raw data and gait analysis'),
      body: t(
        '6軸モーションセンサーの生データと、デバイス内で解析された歩容データを同時に取得できます。ORPHE INSOLE なら、足裏の圧力も。',
        'Get raw 6-axis motion sensor data and gait data analyzed on the device, at the same time. With ORPHE INSOLE, foot pressure too.'
      ),
    },
    {
      label: 'START SMALL',
      title: t('最初の一歩は、LED から', 'Your first step: the LED'),
      body: t(
        'ORPHE CORE なら、まずはフルカラー LED を光らせて接続を確認。そのままセンサー値の取得へ進めます。',
        'With ORPHE CORE, light the full-color LED to confirm the connection, then move on to reading sensor values.'
      ),
    },
  ],
};

// 行: [CATEGORY, VALUES, on() のフィールド / メソッド, 取得モード（null は「いつでも」）, 対応デバイス]
// 対応デバイスは 'both' | 'core' | 'insole'。表では VALUES の後ろに小さなラベルで出す。
export const data = {
  eyebrow: 'DATA',
  title: t('生の加速度から、<br>歩き方の解析まで。', 'From raw acceleration<br>to gait analysis.'),
  lead: t(
    'モーションセンサー値、足裏の圧力、歩容解析、足部の指標、デバイス制御。すべて JavaScript の関数として扱えます。',
    'Motion sensor values, foot pressure, gait analysis, foot metrics and device control: all available as JavaScript functions.'
  ),
  head: ['CATEGORY', 'VALUES', 'on() / METHOD', 'MODE'],
  devices: { both: 'CORE · INSOLE', core: 'CORE', insole: 'INSOLE' },
  rows: [
    [t('モーションセンサー値', 'Motion sensor values'), t('加速度（G）', 'Acceleration (G)'), 'converted_acc', 'SENSOR_VALUES', 'both'],
    [null, t('角速度（deg/s）', 'Angular velocity (deg/s)'), 'converted_gyro', 'SENSOR_VALUES', 'both'],
    [null, t('クォータニオン・オイラー角', 'Quaternion, Euler angles'), 'quat · euler', 'SENSOR_VALUES', 'both'],
    [t('足裏の圧力', 'Foot pressure'), t('片足6点の圧力値・荷重（N）', 'Six pressure values per foot, load (N)'), 'press · converted_press', 'SENSOR_VALUES', 'insole'],
    [t('歩容解析', 'Gait analysis'), t('歩数・歩行/走行の種別・方向・距離・立脚/遊脚時間', 'Steps, walk/run type, direction, distance, stance/swing duration'), 'steps_number · gait · direction · distance', 'STEP_ANALYSIS', 'core'],
    [t('足部の指標', 'Foot metrics'), t('ストライド・プロネーション', 'Stride, pronation'), 'stride · pronation', 'STEP_ANALYSIS', 'core'],
    [null, t('着地衝撃・接地角', 'Landing impact, foot angle'), 'landing_impact · foot_angle', 'STEP_ANALYSIS', 'core'],
    [t('デバイス制御', 'Device control'), t('LED・装着位置・姿勢のリセット・デバイス情報', 'LED, mount position, attitude reset, device information'), 'commands.setLED · setMountPosition · resetAttitude · readDeviceInformation', null, 'core'],
    [null, t('取得モードの切り替え・圧力の校正係数・デバイス情報', 'Streaming mode, pressure calibration, device information'), 'commands.setDataStreamingMode · fetchPressureCalibrations · readDeviceInformation', null, 'insole'],
    [t('通信の状態', 'Stream health'), t('実際の受信レート・データの抜け', 'Actual packet rate, missing data'), 'ble_frequency · lost_data', null, 'both'],
    [t('記録・解析', 'Recording and analysis'), t('取りこぼしを取り戻す FIFO 収録・INSOLE の1歩ごとの歩容解析', 'FIFO recording that recovers missed samples, per-step gait analysis for INSOLE'), 'FifoRecorder · InsoleGait', null, 'both'],
  ],
  anytime: t('いつでも', 'Any time'),
  note: t(
    'ORPHE CORE でセンサー値と歩容解析の両方がほしいときは、begin() に <code>STEP_ANALYSIS_AND_SENSOR_VALUES</code> を指定します。ORPHE INSOLE は <code>begin(\'SENSOR_VALUES\', { streamingMode })</code> で、届く項目を 1・3・4 から選びます。FIFO 収録には、CORE は 2026.01.25 以降、INSOLE は 2026.05.10 以降のファームウェアが必要です。',
    'Need both sensor values and gait analysis from ORPHE CORE? Pass <code>STEP_ANALYSIS_AND_SENSOR_VALUES</code> to begin(). For ORPHE INSOLE, <code>begin(\'SENSOR_VALUES\', { streamingMode })</code> selects the fields with mode 1, 3 or 4. FIFO recording needs CORE firmware dated 2026-01-25 or later, or INSOLE firmware dated 2026-05-10 or later.'
  ),
  // ORPHE INSOLE の圧力センサーの配置（表の下に、写真 + 文の段で置く）
  pressureMap: {
    eyebrow: 'PRESSURE MAP',
    title: t('6点の圧力センサーの、<br>番号と位置。', 'Six pressure sensors:<br>numbers and positions.'),
    body: t(
      '<code>press.values[i]</code> は、図のセンサー i + 1 に対応します。図は INSL1.1 の配置です。INSL1.0 では4が中足部の中央、5が中足部の外側にあり、版は <code>ble.profile.hardware_revision</code> で分かります。座標系は右手系で、Y がつま先の方向、X がその右、Z がインソールの上面から上向きです。',
      '<code>press.values[i]</code> is sensor i + 1 in the figure, which shows the INSL1.1 layout. On INSL1.0, sensor 4 sits at the centre of the midfoot and sensor 5 on its outer side; <code>ble.profile.hardware_revision</code> tells you the revision. The frame is right-handed: Y points to the toes, X to the right of that, and Z up from the top of the insole.'
    ),
    imageAlt: t('INSL1.1 の6点の圧力センサーの配置図', 'Six pressure sensor locations on INSL1.1'),
  },
  // 実機で記録したサンプルデータ（ORPHE INSOLE β）。圧力センサーの段の後に置く。
  sample: {
    eyebrow: 'SAMPLE DATA',
    title: t('センサーがなくても、<br>本物のデータで。', 'No sensor yet?<br>Try real recordings.'),
    body: t(
      'ORPHE INSOLE β で収録した歩行・走行の12試技を公開しています。動画と同期した波形をブラウザで確かめてから、CSV・骨格データ（ARKit）・動画をダウンロードできます。',
      'Twelve walking and running trials recorded with ORPHE INSOLE β. Check the waveforms in sync with video in your browser, then download CSV, ARKit skeleton data and video.'
    ),
    imageAlt: t(
      '通常歩行の試技を再生している画面。左に収録動画、右に左足の加速度・角速度・圧力の波形',
      'The normal-walking trial in playback: recorded video on the left, left-foot acceleration, angular velocity and pressure on the right'
    ),
    cta: t('サンプルデータを見る', 'Browse the sample data'),
    note: t(
      'ダウンロードの前に{terms}をご確認ください。データの再配布はできません。',
      'Please read the {terms} before downloading. The data may not be redistributed.'
    ),
    terms: t('利用条件', 'terms of use'),
  },
};

export const quickstart = {
  eyebrow: 'QUICK START',
  title: t('3分で、接続を試す。', 'Try connecting in 3 minutes.'),
  steps: [
    [t('コードを保存する', 'Save the code'), t('右の DOWNLOAD で index.html を保存します。読み込みは CDN から。', 'Press DOWNLOAD to save index.html. The library loads from the CDN.')],
    [t('Chrome か Edge で開く', 'Open it in Chrome or Edge'), t('Connect ORPHE を押して、一覧から自分の CORE か INSOLE を選びます。', 'Press Connect ORPHE and pick your CORE or INSOLE from the list.')],
    [t('数字が動けば成功', 'The numbers move'), t('接続できました。CORE なら LED も光ります。次は on() で、受け取る値を増やしていきます。', 'You are connected, and a CORE lights its LED. Next, subscribe to more values with on().')],
  ],
  copy: 'COPY',
  download: 'DOWNLOAD',
  copied: 'COPIED',
  cdnLabel: 'CDN LINKS',
  toolkitNote: t('接続 UI・設定画面のツールキット（Bootstrap 5 と bootstrap-icons が必要）', 'Toolkit for connection UI and settings (needs Bootstrap 5 and bootstrap-icons)'),
  firstCheck: 'FIRST CHECK',
  ledTitle: t('最初の確認は、LED で。', 'Check the connection with the LED.'),
  ledBody: t(
    'ORPHE CORE は、接続できたらフルカラー LED を点滅させて確かめられます。ORPHE INSOLE は、足を乗せて圧力の値が動けば接続できています。',
    'With ORPHE CORE, blink the full-color LED once connected. With ORPHE INSOLE, step on it and watch the pressure values move.'
  ),
  ledAlt: t('フルカラー LED が点滅している ORPHE CORE', 'ORPHE CORE with its full-color LED blinking'),
  led: t('LED 制御を試す', 'Try LED control'),
  ledDir: 'LIGHT',
  pressure: t('圧力を見てみる', 'See the pressure'),
  pressureDir: 'showcase',
};

// items: name は表示名。local はこのサイト内、href は外部。example はサンプル集のフォルダ名。
export const lanes = {
  eyebrow: 'CHOOSE YOUR LANE',
  title: t('どこから始める？', 'Where do you start?'),
  lead: t(
    '作りたいものや開発環境に合わせて、入口を選べます。迷ったらレーン1から。',
    'Pick an entry point that fits what you want to build and how you work. Not sure? Take lane 1.'
  ),
  list: [
    {
      title: t('いますぐ試したい', 'I want to try it right now'),
      sub: t('環境構築なし。ブラウザだけで。', 'No setup. Just the browser.'),
      items: [
        { key: 'sensor-dashboard', name: 'Sensor Dashboard', example: 'SENSOR-DASHBOARD', body: t('つないだセンサーの値と姿勢を、1画面ですべて確かめます。', 'See every value and the orientation of your sensor on one screen.') },
        { key: 'starter-templates', name: 'Starter Templates', href: '#starter-templates', body: t('LED、加速度、圧力、取得モードなど、小さなサンプルから始めます。', 'Start from small samples for the LED, acceleration, pressure, streaming modes and more.') },
        { key: 'sample-data', name: 'Sample Data', local: links.sampleData, body: t('センサーがなくても、実機で記録した歩行・走行データを見られます。', 'No sensor? Browse walking and running data recorded on real hardware.') },
      ],
    },
    {
      title: t('自分の環境で作りたい', 'I want to build in my own setup'),
      sub: t('ローカルで書いて、アプリに育てる。', 'Write locally and grow it into an app.'),
      items: [
        { key: 'readme', name: 'README', href: links.readmeUsage, body: t('接続、購読、取得モード、記録まで。使い方をひとつのページに。', 'Connecting, subscribing, modes and recording, all on one page.') },
        { key: 'toolkit', name: 'Toolkit', href: links.readmeToolkit, body: t('接続ボタンと設定画面を、buildCoreToolkit() / buildInsoleToolkit() ですばやく追加します。', 'Quickly add a connect button and settings with buildCoreToolkit() / buildInsoleToolkit().') },
        { key: 'simulator', name: 'INSOLE Simulator', href: links.readmeSimulator, body: t('createInsoleSimulator() で、実機がなくても INSOLE のデータで開発できます。', 'Develop with INSOLE data and no hardware, using createInsoleSimulator().') },
      ],
    },
    {
      title: t('実装例から学びたい', 'I want to learn from working code'),
      sub: t('動くコードを読んで、改造する。', 'Read code that runs, then remix it.'),
      items: [
        { key: 'examples', name: 'Examples', href: links.examples, body: t('ゲーム、センサービューア、歩容解析、圧力とバランス、研究ツールを目的別に探します。', 'Browse games, sensor viewers, gait analysis, pressure and balance, and research tools by purpose.') },
        { key: 'technical-examples', name: 'Technical Examples', href: '#motion-intelligence', body: t('ジェスチャー認識、周波数解析、姿勢の検証、取りこぼさない記録。', 'Gesture recognition, frequency analysis, orientation checks and gap-free recording.') },
      ],
    },
  ],
};

export const audience = {
  eyebrow: "WHO IT'S FOR",
  title: t('様々な方が利用できます。', 'For people who build,<br>learn and investigate.'),
  cards: [
    {
      label: 'DEVELOPERS',
      title: t('Web 開発者・エンジニア', 'Web developers and engineers'),
      body: t('CDN から読み込むだけ。接続 UI はツールキットで追加でき、ORPHE-CORE.js・ORPHE-INSOLE.js からの移行用に互換クラスも用意しています。', 'Just load it from the CDN. Add connection UI with the toolkit, and move over from ORPHE-CORE.js or ORPHE-INSOLE.js with the compatibility classes.'),
    },
    {
      label: 'STUDENTS',
      title: t('学生・授業・<br>ワークショップ', 'Students, classes and workshops'),
      body: t('環境構築なしで、ブラウザを開いたその場から。身体を使ったプログラミングを、授業やワークショップで始められます。', 'Nothing to set up: start right from the browser. Bring programming with your body into classes and workshops.'),
    },
    {
      label: 'RESEARCHERS',
      title: t('研究・計測', 'Research and measurement'),
      body: t('歩行・走行をリアルタイムに可視化。足裏の圧力や歩容の記録、取りこぼしを取り戻す FIFO 収録、実機で記録したサンプルデータから始められます。', 'Visualize walking and running in real time. Start from foot pressure and gait recording, FIFO recording that recovers missed samples, and sample data recorded on real hardware.'),
    },
    {
      label: 'CREATORS',
      title: t('クリエイター・<br>アーティスト', 'Creators and artists'),
      body: t('足の動きで音を鳴らし、映像を動かす。ビジュアル、サウンド、身体を使ったインターフェースの入力に。', 'Trigger sound and drive visuals with your feet. An input for visuals, sound and body-based interfaces.'),
    },
  ],
};

// Example cards. dir はサンプル集（ORPHE-CORE-INSOLE.js-EXAMPLE）のフォルダ名、thumb はサンプル集の中の画像のパス。
// thumb が null のものは、文字だけの面（TUTORIAL のカードと同じ形）にする。
// devices は対応するセンサー（'core' | 'insole' | 'both'）。カードにラベルで出す。
const ex = (dir, thumb, name, tag, devices, desc) => ({ dir, thumb, name, tag, devices, desc });

export const examples = {
  eyebrow: 'EXAMPLES',
  title: t('活用のヒントに。<br>50以上の Examples。', 'Ideas to build on.<br>50+ examples.'),
  all: t('すべての Example を目的別に探す', 'Browse all examples by purpose'),
  demo: 'DEMO',
  source: 'SOURCE',
  devices: { both: 'CORE / INSOLE', core: 'CORE', insole: 'INSOLE' },
  play: {
    id: 'what-you-can-build',
    aliases: ['virtual-sports-examples', 'creative-examples'],
    heading: 'VIRTUAL SPORTS & CREATIVE',
    lead: t(
      '歩行・走行・足の動きで、陸上競技や対戦、グラフィック、サウンドの体験を作る Example です。',
      'Examples that turn walking, running and foot motion into track events, versus games, graphics and sound.'
    ),
    items: [
      ex('GAME-SUPER-HURDLE', '_thumbnails/super-hurdle.png', 'SUPER VIRTUAL HURDLE', 'VIRTUAL SPORTS', 'both', t('夜のスタジアムを走る110mハードル。VS、スタミナ配分、走りの分析つき。', '110m hurdles in a stadium at night, with VS mode, stamina pacing and run analysis.')),
      ex('GAME-SUPER-START', '_thumbnails/super-start.png', 'SUPER VIRTUAL START', 'VIRTUAL SPORTS · 1 CORE', 'core', t('号砲リアクション。CORE を手に持って「SET」で止まり、号砲の瞬間に動かします。0.100秒より速いとフライング。', 'Starting-gun reaction: hold a CORE still on "SET" and move the instant the gun fires. Faster than 0.100 s is a false start.')),
      ex('GAME-SUPER-RELAY', '_thumbnails/super-relay.png', 'SUPER VIRTUAL RELAY', 'VIRTUAL SPORTS · 1 CORE', 'core', t('CORE 1個がバトンの 4×100m リレー。走る区間は全力で振り、受け渡しではぴたりと止めます。1〜4人。', 'A 4×100 m relay with one CORE as the baton: shake it flat out, then hold it still to hand it on. 1–4 players.')),
      ex('GAME-SUPER-JUMP', '_thumbnails/super-jump.png', 'SUPER VIRTUAL JUMP', 'VIRTUAL SPORTS · REAL JUMP', 'both', t('走り幅跳びと三段跳び。足ぶみで助走し、踏み切りでその場で本当に跳びます。高く跳ぶほど遠くへ。', 'Long jump and triple jump: stamp your feet for the run-up, then really jump on the spot. The higher you jump, the farther you fly.')),
      ex('GAME-HURDLE', '_thumbnails/hurdle-110m.png', t('110m ハードル走', '110m Hurdles'), 'VIRTUAL SPORTS · 2 CORES', 'core', t('Gait Analysis と足の動きで走る、Virtual Sports の代表 Example です。', 'The signature Virtual Sports example: run with gait analysis and foot motion.')),
      ex('GAME-SUPER-PINGPONG', '_thumbnails/super-pingpong.png', 'SUPER PINGPONG', 'CREATIVE', 'core', t('足首・太ももの運動で遊ぶ3Dの温泉卓球。キャラクター選択と動きの分析レポート付き。', '3D hot-spring ping-pong played with ankle and thigh exercises, with selectable characters and a movement report.')),
      ex('UDON', '_thumbnails/udon.png', 'UDON', 'CREATIVE', 'both', t('足踏みでうどんをこねるゲーム。リズムや左右のバランスを、足踏みのレポートで振り返れます。', 'Knead udon dough by stamping your feet, then look back on your rhythm and left/right balance in a stepping report.')),
      ex('GAME-DDR', '_thumbnails/ddr.png', 'ORPHE STEP BEAT', 'CREATIVE', 'core', t('音楽と足の動きを組み合わせたリズムゲーム。', 'A rhythm game that combines music and foot motion.')),
      ex('GAME-BOXING', '_thumbnails/boxing.png', 'BOXING GAME', 'CREATIVE', 'core', t('パンチ動作を使ったアクションゲーム。', 'An action game driven by punching motion.')),
      ex('GAME-PINGPONG', '_thumbnails/pingpong.png', 'PINGPONG GAME', 'CREATIVE', 'core', t('2人で遊べるシンプルな対戦ゲーム。', 'A simple versus game for two players.')),
      ex('MOVEYOURFEET', '_thumbnails/move-your-feet.png', 'MOVEYOURFEET', 'CREATIVE', 'core', t('足を動かして遊ぶエクササイズ系ゲーム。', 'An exercise game you play by moving your feet.')),
      ex('drum_test', '_thumbnails/drum.png', 'ORPHE CORE Gesture Drum', 'CREATIVE', 'core', t('ジェスチャーで音を鳴らすドラムサンプラー。', 'A drum sampler you play with gestures.')),
    ],
    // ORPHE-CORE.js の LP では p5.js のスケッチを並べていた行。ここではサンプル集のほかのゲームを並べる。
    moreLabel: 'MORE TO PLAY',
    more: [
      ['100M SPRINT VS', 'GAME-SPRINT-100M-VS'],
      ['400M HURDLES VS', 'GAME-HURDLE-400M-VS'],
      ['PENALTY KICK', 'GAME-PK'],
      ['SHOOTING', 'GAME-SHOOTING'],
      ['VIRTUAL SPORTS ASSET KIT', 'ASSET-KIT'],
    ],
    category: t('Virtual Sports カテゴリを見る', 'See the Virtual Sports category'),
    categoryQuery: '?category=virtual-sports',
  },
  apps: {
    id: 'examples',
    heading: 'APPLICATION EXAMPLES',
    lead: t(
      'デバイス情報、センサー値や歩容データの可視化、外部 API 連携など、アプリ開発の起点になる Example です。',
      'Starting points for app development: device information, visualizing sensor and gait data, and connecting external APIs.'
    ),
    items: [
      ex('TERMINAL', '_thumbnails/insole-terminal.jpg', 'TERMINAL', 'DEVICE · RAW', 'both', t('デバイス情報の確認、BLE の読み書き、通知の生データの表示ができます。', 'Check device information, read and write BLE characteristics, and see raw notification bytes.')),
      ex('SENSOR-DASHBOARD', 'SENSOR-DASHBOARD/data-viewer.gif', 'SENSOR DASHBOARD', 'VIEWER · ALL FIELDS', 'both', t('1台か2台をつなぎ、すべての値と姿勢、左右の割り当てを1画面で確かめます。', 'Connect one or two sensors and check every field, the orientation and the left/right assignment on one screen.')),
      ex('VISUALIZE', '_thumbnails/visualize.png', 'VISUALIZE', 'SENSOR · CHART', 'both', t('最大2台の加速度・角速度を、INSOLE なら圧力もグラフにします。', 'Chart acceleration and angular velocity from up to two sensors, plus pressure on INSOLE.')),
      ex('FOOT-ANGLE', '_thumbnails/foot-angle.png', 'FOOT ANGLE', 'GAIT · FOOT ANGLE', 'core', t('歩容解析から得られる接地角や足角度を可視化します。', 'Visualize the landing angle and foot angle from gait analysis.')),
      ex('PRONATION', '_thumbnails/pronation.png', 'PRONATION', 'GAIT · PRONATION', 'core', t('プロネーションや着地に関わる歩容データを可視化します。', 'Visualize gait data related to pronation and landing.')),
      ex('AIRWALKER', '_thumbnails/airwalker.png', 'AIR WALKER', 'DASHBOARD · ACTIVITY', 'core', t('歩数、動き、アクティビティをダッシュボードで表示します。', 'Show steps, motion and activity on a dashboard.')),
      ex('POSE', '_thumbnails/pose.png', 'POSE', 'POSE · CREATIVE', 'core', t('MediaPipe Pose と ORPHE CORE のセンサーデータを組み合わせます。', 'Combine MediaPipe Pose with ORPHE CORE sensor data.')),
      ex('OH1', '_thumbnails/oh1.png', 'OH1', 'BLE · HEART RATE', 'core', t('OH1 の心拍データと ORPHE CORE のモーションデータを連携します。', 'Link OH1 heart-rate data with ORPHE CORE motion data.')),
      ex('SENSOR-CALIBRATION', '_thumbnails/sensor-calibration.png', 'SENSOR CALIBRATION', 'RECORDING · AI', 'core', t('ジェスチャー認識や AI 学習用にセンサーデータを記録します。', 'Record sensor data for gesture recognition and AI training.')),
    ],
  },
  // ここから ORPHE INSOLE の Example。APPLICATION EXAMPLES と同じカードで、その後に置く。
  insole: {
    id: 'insole-examples',
    heading: 'PRESSURE & BALANCE',
    lead: t(
      'ORPHE INSOLE の足裏の圧力で、荷重やバランス、歩き方を見る Example です。デモ再生つきのものは、センサーがなくても動きます。',
      'Examples that read load, balance and walking from the foot pressure of ORPHE INSOLE. The ones with demo playback run without a sensor.'
    ),
    items: [
      ex('showcase', '_thumbnails/insole-showcase.jpg', 'SHOWCASE', 'GUIDED TOUR · DEMO', 'insole', t('製品仕様、6点の圧力ヒートマップ、モーションのグラフ、姿勢の3D表示、CSV 記録をひとつに。デモ再生で、センサーがなくても動きます。', 'Specs, a six-point pressure heatmap, motion charts, 3D orientation and CSV recording in one place. Demo playback runs without a sensor.')),
      ex('gait-report', '_thumbnails/insole-gait-report.svg', 'GAIT REPORT', 'GAIT · REPORT', 'insole', t('片足20歩を記録して、平均±SD、左右差、ばらつき、接地パターンをその場でレポートにします。', 'Record 20 steps per foot and get an instant report: mean ± SD, left/right asymmetry, variability and contact patterns.')),
      ex('balance-sway', '_thumbnails/insole-balance-sway.jpg', 'BALANCE SWAY', 'BALANCE · DEMO', 'insole', t('圧力中心の軌跡と揺れの指標、左右の荷重を表示します。デモ再生つき。医療機器ではありません。', 'Shows the centre-of-pressure path, sway metrics and left/right load, with demo playback. Not a medical device.')),
      ex('balance-tuner', '_thumbnails/insole-balance-tuner.jpg', 'BALANCE TUNER', 'BALANCE · SOUND', 'insole', t('荷重の中心と左右のバランスを、音の高さや響きに変えて聴きます。', 'Hear your balance: the load centre and left/right balance become pitch, panning and harmony.')),
      ex('music-shoe', '_thumbnails/insole-music-shoe.jpg', 'MUSIC SHOE', 'GESTURE · SOUND', 'insole', t('インソールを手に持って演奏する楽器。ループやジェスチャーの記録も。マウスやキーボードでも遊べます。', 'An instrument you play with the insole in your hand, with loops and gesture recording. Mouse and keyboard work too.')),
      ex('hula-motion-sonifier', '_thumbnails/insole-hula-motion-sonifier.jpg', 'HULA MOTION SONIFIER', 'MOTION · SOUND', 'insole', t('圧力とモーションからフラのステップを見分けて、音に変えます。', 'Detects hula steps from pressure and motion together, and turns them into sound.')),
    ],
  },
  starters: {
    id: 'starter-templates',
    heading: 'STARTER TEMPLATES',
    lead: t(
      '1つのデータや取得モードを、小さく試すためのサンプルです。',
      'Small samples for trying one kind of data or one mode at a time.'
    ),
    // ORPHE-CORE.js の LP では starter-templates/ の HTML だった欄。ここではサンプル集の小さなサンプルを並べる。
    // [サンプル集のフォルダ名, サムネイル（null は文字の面）, 表示名, 説明, 対応デバイス]
    items: [
      ['LIGHT', 'LIGHT/teaser.gif', 'LIGHT', t('LED の制御', 'LED control'), 'core'],
      ['motion-basics', '_thumbnails/motion-basics.png', 'MOTION BASICS', t('加速度と角速度のきほん', 'Acceleration and angular velocity basics'), 'core'],
      ['CORETOOLKIT-STARTER', '_thumbnails/coretoolkit-starter.png', 'CORETOOLKIT STARTER', t('ツールキットで、すばやく接続して見る', 'Connect and monitor quickly with the toolkit'), 'core'],
      ['calibrated-pressure', '_thumbnails/insole-calibrated-pressure.svg', 'CALIBRATED PRESSURE', t('6点の圧力を、ニュートンの荷重に', 'Six pressure channels as load in newtons'), 'insole'],
      ['data-modes', null, 'DATA MODES', t('取得モードごとの値と切り替え', 'Values and switching across streaming modes'), 'insole'],
      ['step-analysis', '_thumbnails/insole-step-analysis.svg', 'STEP ANALYSIS + RAW', t('左右の歩容を1歩ずつ、生の値と一緒に', 'Left and right gait step by step, with raw values'), 'insole'],
      ['fifo-vs-realtime', null, 'FIFO VS REALTIME', t('FIFO 収録とリアルタイムの届き方を比べる', 'Compare FIFO and real-time delivery'), 'insole'],
      ['insole-core-combo', null, 'INSOLE + CORE', t('INSOLE 2台と CORE 1台を同時に記録', 'Record two INSOLEs and one CORE together'), 'both'],
    ],
  },
  technical: {
    id: 'motion-intelligence',
    heading: 'TECHNICAL EXAMPLES',
    lead: t(
      'ジェスチャー認識、周波数解析、姿勢の検証、取りこぼさない記録を試すための Example です。',
      'Examples for trying gesture recognition, frequency analysis, orientation checks and gap-free recording.'
    ),
    tag: 'GESTURE · DETECTION',
    name: 'GESTURE DEMO',
    dir: 'GESTURE-DEMO',
    thumb: '_thumbnails/gesture-demo.png',
    devices: 'core',
    body: t(
      'リアルタイムのジェスチャー検出を試す実用的な起点です。つま先タップ、かかとタップ、踏み込みを検出します。',
      'A practical starting point for real-time gesture detection. It detects toe taps, heel taps and stomps.'
    ),
    // ORPHE-CORE.js の LP では p5.js の解析スケッチを並べていた行。
    moreLabel: 'MORE TECHNICAL EXAMPLES',
    more: [
      ['FOURIER / DFT', 'WORKSHOP_07'],
      ['QUATERNION VALIDATION', 'quaternion-validation'],
      ['FIFO GUIDE', 'fifo-guide'],
      ['CORE TIME SYNC', 'CORE_TIME_SYNC'],
    ],
  },
};

export const workshop = {
  eyebrow: 'ORPHE CORE WORKSHOP ON YOUTUBE',
  title: t('見ながら、一緒に作れる。<br>全9本の動画ワークショップ。', 'Watch and build along.<br>A 9-part video workshop.'),
  lead: t(
    'ORPHE CORE 3.0 と ORPHE-CORE.js で、モーションセンサーを使った IoT プログラミングを進める動画シリーズです。PC への最初の接続から、ChatGPT と作るシューティングゲーム、FFT による周波数解析までを扱っています。',
    'A video series on IoT programming with a motion sensor, using ORPHE CORE 3.0 and ORPHE-CORE.js. It covers everything from the first connection to your PC, to a shooting game built with ChatGPT, to frequency analysis with FFT. (Videos are in Japanese.)'
  ),
  // ORPHE-CORE-INSOLE.js のページで見せるための一文（リードの下に小さく出す）
  legacyNote: t(
    '動画で使っている ORPHE-CORE.js は、このライブラリの前身です。ORPHE-CORE-INSOLE.js には、ORPHE-CORE.js と同じ書き方で使える互換クラス <code>Orphe</code> があります。',
    'The videos use ORPHE-CORE.js, the predecessor of this library. ORPHE-CORE-INSOLE.js includes a compatibility class, <code>Orphe</code>, that you write the same way as ORPHE-CORE.js.'
  ),
  startHere: 'START HERE',
  featuredNote: t('まずはここから。p5.js Web Editor を使って、最初の接続まで。', 'Start here: your first connection, using the p5.js Web Editor.'),
  cast: t(
    '出演：馬場 哲晃（東京都立大学 教授／ORPHE 技術顧問）<br>菊川 裕也（ORPHE CEO / Founder）',
    'With Tetsuaki Baba (Professor, Tokyo Metropolitan University / Technical Advisor, ORPHE)<br>and Yuya Kikukawa (CEO / Founder, ORPHE)'
  ),
  playlistCta: t('YouTube で再生リストを見る', 'Watch the playlist on YouTube'),
  playlistHead: 'PLAYLIST',
  playlistMeta: t('9 VIDEOS · 約3時間45分', '9 VIDEOS · APPROX. 3 H 45 MIN'),
  watch: t('YouTube で再生', 'Play on YouTube'),
  // [YouTube video id, episode label, length, title]
  episodes: [
    ['GChcShH6u7E', 'EP 01', '13 MIN', t('ORPHE CORE を PC に接続しよう！', 'Connect ORPHE CORE to your PC')],
    ['QQtIiS31JVk', 'EP 02', '23 MIN', t('CoreToolkit.js を使いこなそう！', 'Get the most out of CoreToolkit.js')],
    ['IHxyfFoqAOY', 'EP 03', '25 MIN', t('ZANGEKI アプリを作ってみよう！', 'Build the ZANGEKI app')],
    ['xZ0asvhgsaI', 'EP 04', '20 MIN', t('ChatGPT と一緒にシューティングゲームを作ろう！', 'Build a shooting game with ChatGPT')],
    ['A46HOM9F8cs', 'EP 05', '32 MIN', t('ORPHE CORE で移動距離を測ろう！', 'Measure travel distance with ORPHE CORE')],
    ['0S6JK9YBSWg', 'EP 06', '26 MIN', t('フーリエ変換を基本から学ぼう', 'Learn the Fourier transform from the basics')],
    ['QZf1BP99_b0', 'EP 07', '33 MIN', t('フーリエ変換を ORPHE CORE で実装しよう', 'Implement the Fourier transform with ORPHE CORE')],
    ['Tz9xtM9e-UA', 'EP 08', '21 MIN', t('DFT 離散フーリエ変換を実装しよう', 'Implement the DFT (discrete Fourier transform)')],
    ['vh9gOQ_eYfM', 'EP 09', '29 MIN', t('p5.js と ORPHE-CORE.js で FFT による周波数解析を実装する！', 'Implement FFT frequency analysis with p5.js and ORPHE-CORE.js')],
  ],
  ytList: YT_LIST,
  cards: {
    gallery: {
      tag: 'EDUCATION · STUDENT WORKS',
      title: 'TMU 2025 Workshop Gallery',
      body: t('東京都立大学での授業・ワークショップ成果をまとめたギャラリーです。学生が作った作品を見られます。', 'A gallery of results from classes and workshops at Tokyo Metropolitan University. See what the students built.'),
      alt: t('ORPHE-CORE.js Workshop in SHIBUYA の会場。講師の話を聞く参加者たち', 'ORPHE-CORE.js Workshop in SHIBUYA: participants listening to the instructor'),
    },
    tutorial: {
      tag: 'TUTORIAL',
      title: 'ORPHE-CORE.js Tutorial',
      body: t('手順を追って学習できる Tutorial ページを公開しています。', 'A step-by-step tutorial page is available.'),
    },
  },
};

export const api = {
  eyebrow: 'API',
  title: t('すべての API は、<br>リファレンスに。', 'The full API,<br>in the reference.'),
  lead: t(
    'TypeDoc によって生成された API リファレンスです。クラス、メソッド、受け取れる値、オプションの詳細を確認できます。',
    'The API reference generated with TypeDoc. Look up the details of classes, methods, the values you receive and options.'
  ),
  cta: 'API Reference for ORPHE-CORE-INSOLE.js',
  panelNote: t('主なメソッド', 'Main methods'),
  profileComment: t('// profile を省略すると CORE / INSOLE を自動判別', '// omit profile to detect CORE / INSOLE'),
  coreComment: t('// CORE', '// CORE'),
  insoleComment: t('// INSOLE', '// INSOLE'),
};

export const closing = {
  eyebrow: 'GET STARTED',
  title: t('まずは、1台つないでみよう。', 'First, connect one sensor.'),
  compat: t(
    'Web Bluetooth を使うため、Chrome や Edge などの Chromium 系ブラウザで動作します。Safari と Firefox では動作しません。iOS では Bluefy などの Web Bluetooth 対応ブラウザをご利用ください。',
    'ORPHE-CORE-INSOLE.js uses Web Bluetooth, so it runs on Chromium-based browsers such as Chrome and Edge. It does not work on Safari or Firefox. On iOS, use a Web Bluetooth-capable browser such as Bluefy.'
  ),
};

export const footer = {
  insole: 'ORPHE INSOLE β',
  sampleData: 'Sample Data',
  license: t('ライセンス', 'License'),
  coreJs: t('ORPHE-CORE.js（以前の SDK）', 'ORPHE-CORE.js (previous SDK)'),
  copyright: '© 2025–2026 Tetsuaki BABA and ORPHE Inc.',
};

// Template-only accessibility and interaction labels.
export const ui = {
  mainNav: t('メインナビゲーション', 'Main navigation'),
  importantLinks: t('関連リンク', 'Important links'),
  keyFacts: t('主な特徴', 'Key facts'),
  footerNav: t('フッターナビゲーション', 'Footer navigation'),
  copy: t('コピー', 'Copy'),
  copied: t('コピーしました', 'Copied'),
  copyFailed: t('コピーできませんでした。コードを選択してコピーしてください。', 'Copy failed. Select and copy the code.'),
  saved: t('ダウンロードを開始しました', 'Download started'),
  skip: t('本文へ移動', 'Skip to content'),
  dataTable: t('取得できるデータの表。横にスクロールできます。', 'Available data table. Scroll horizontally.'),
  stepByStep: t('STEP<br>BY STEP', 'STEP<br>BY STEP'),
  steps: '01 → 02 → 03 → …',
  tutorial: 'TUTORIAL',
  gallery: 'GALLERY',
};
