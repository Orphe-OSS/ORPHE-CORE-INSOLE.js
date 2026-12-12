const t = (ja, en) => ({ ja, en });

// Voice: follows orphe.io (short, declarative headlines; calm, concrete body copy).
// Facts: hardware figures follow orphe.io and shop.orphe.io as listed on the previous page; do not add new hardware claims here.
// Photos in assets/images/site/photo/ are ORPHE's own product and event photos from orphe.io.
const examples = '/ORPHE-CORE-INSOLE.js-EXAMPLE/';
const join = (...values) => t(values.map(v => v.ja).join('<br>'), values.map(v => v.en).join('<br>'));

const quickCode = "<button id=\"connect\">Connect ORPHE CORE / INSOLE</button>\n<pre id=\"sensor-data\"></pre>\n<pre id=\"pressure-data\"></pre>\n\n<script src=\"https://cdn.jsdelivr.net/gh/Orphe-OSS/ORPHE-CORE-INSOLE.js@v{{version}}/dist/browser/orphe-core-insole.js\"></script>\n<script>\n  const { OrpheCoreInsole } = OrpheCoreInsoleJS;\n  const ble = new OrpheCoreInsole();\n\n  ble.on(\"converted_acc\", (acc) => {\n    document.getElementById(\"sensor-data\").textContent =\n      JSON.stringify({ x: acc.x, y: acc.y, z: acc.z });\n  });\n  ble.on(\"press\", (press) => {\n    document.getElementById(\"pressure-data\").textContent =\n      JSON.stringify(press.values);\n  });\n\n  document.getElementById(\"connect\").onclick = async () => {\n    try {\n      await ble.begin(\"SENSOR_VALUES\");\n      console.log(\"connected:\", ble.profile.kind);\n    } catch (error) {\n      document.getElementById(\"sensor-data\").textContent = String(error);\n    }\n  };\n</script>";
const gaitCode = "const { OrpheCoreInsole, coreProfile } = OrpheCoreInsoleJS;\nconst core = new OrpheCoreInsole({ profile: coreProfile() });\ncore.on(\"gait\", (gait) => console.log(gait));\ndocument.getElementById(\"connect\").onclick = () =>\n  core.begin(\"STEP_ANALYSIS\").catch(console.error);";

const coreSpecs = join(
  t('サイズ 45 × 29 × 14 mm、重さ約20 g。IPX7 の防水性能、フルカラー LED、micro USB 充電、約8時間駆動。', 'Size 45 × 29 × 14 mm, weight about 20 g. IPX7 water resistance, full-color LED, micro USB charging, about 8 hours per charge.'),
  t('3軸加速度・3軸角速度。CORE 3.0 は最大 200 Hz。レンジは ±2〜16 G / ±250〜2000 dps から SDK で切り替えられます。', '3-axis acceleration and 3-axis angular velocity, up to 200 Hz on CORE 3.0. Select ranges of ±2–16 G / ±250–2000 dps from the SDK.'),
  t('歩数・歩容タイプ・方向・距離・カロリー・立脚／遊脚時間、ストライド・プロネーション・接地角・着地衝撃を、センサー内で1歩ごとに解析します。', 'Step count, gait type, direction, distance, calories, stance / swing time, stride, pronation, foot angle and landing impact are analysed on the sensor, step by step.'),
  t('お持ちのシューズにはシューレースマウントで、対応シューズ（EASYRUN SHIBUYA 3.0、RUNWALK ORPHE）ならソールの中に。両足を計測するには2台必要です。', 'Use the shoelace mount on your own shoes, or fit it inside the sole of compatible shoes (EASYRUN SHIBUYA 3.0, RUNWALK ORPHE). Measuring both feet takes two sensors.'),
  t('SDK は CORE 2.0 と CORE 3.0 に対応しています。200 Hz でのデータ欠損の検出は CORE 3.0 のみです。', 'The SDK supports CORE 2.0 and CORE 3.0. Data-loss detection at 200 Hz is available on CORE 3.0 only.'),
  t('<a href="https://orphe.io/core">製品ページ</a> · <a href="https://shop.orphe.io/products/orphe-core-3-0">ORPHE CORE 3.0 を購入</a> · <a href="https://shop.orphe.io/products/orphe-core-shoelace-mount?variant=41745003511987">シューレースマウント</a>', '<a href="https://orphe.io/core">Product page</a> · <a href="https://shop.orphe.io/products/orphe-core-3-0">Buy ORPHE CORE 3.0</a> · <a href="https://shop.orphe.io/products/orphe-core-shoelace-mount?variant=41745003511987">Shoelace mount</a>'),
);
const insoleSpecs = join(
  t('片足6点の圧力センサーと、3軸加速度・3軸角速度。計測範囲は ±16 G / ±2000 dps / 0〜148 N（ストア掲載値）。', 'Six pressure sensors per foot plus 3-axis acceleration and 3-axis angular velocity. Ranges: ±16 G / ±2000 dps / 0–148 N (as listed in the store).'),
  t('サンプリングレートは 100 Hz / 200 Hz。アプリや取得モードによって変わります。', 'Sampling at 100 Hz or 200 Hz, depending on the application and acquisition mode.'),
  t('約24時間駆動。マグネット式の充電に加え、別売の ORPHE MAT でワイヤレス充電にも対応します。', 'About 24 hours per charge. Magnetic charging, plus wireless charging with the separately sold ORPHE MAT.'),
  t('ORPHE INSOLE β は、承認されたお客さまと研究パートナー向けの評価キット（インソール3ペアと iOS アプリ）として案内しています。最新の提供状況はストアでご確認ください。', 'ORPHE INSOLE β is offered as an Evaluation Kit for approved customers and research partners (three pairs of insoles and an iOS app). Check the store for current availability.'),
  t('<a href="https://orphe.io/insole">製品ページ</a> · <a href="https://shop.orphe.io/en/products/orphe-insole-%CE%B2-evaluation-kit">Evaluation Kit</a> · <a href="https://orphe-oss.github.io/ORPHE-INSOLE.js/demo-app/">iOS DEMO App マニュアル</a>', '<a href="https://orphe.io/insole">Product page</a> · <a href="https://shop.orphe.io/en/products/orphe-insole-%CE%B2-evaluation-kit">Evaluation Kit</a> · <a href="https://orphe-oss.github.io/ORPHE-INSOLE.js/demo-app/">iOS DEMO App manual</a>'),
);

const fieldTabs = {type:'tabs',id:'home-data',tabs:[
  {id:'home-data-core',label:t('ORPHE CORE','ORPHE CORE'),blocks:[
    {type:'prose',html:t('取得モードは <code>SENSOR_VALUES</code>（センサー値）、<code>STEP_ANALYSIS</code>（歩容解析）、その両方の3つから選びます。','Choose one of three modes: <code>SENSOR_VALUES</code> (sensor values), <code>STEP_ANALYSIS</code> (gait analysis), or both.')},
    {type:'table',head:[t('データ','Data'),t('フィールド・操作','Fields / commands'),t('内容','What you get')],rows:[
      [t('モーション','Motion'),'converted_acc / converted_gyro / quat / euler',t('加速度・角速度・クォータニオン・オイラー角。CORE 3.0 は最大 200 Hz。','Acceleration, angular velocity, quaternion and Euler angles. Up to 200 Hz on CORE 3.0.')],
      [t('歩容解析','Gait analysis'),'steps_number / gait / direction / distance / calorie',t('歩数、歩容タイプ、方向、距離、カロリー、立脚・遊脚時間を1歩ごとに。','Step count, gait type, direction, distance, calories, stance and swing time, per step.')],
      [t('足部の指標','Foot metrics'),'stride / pronation / foot_angle / landing_impact',t('ストライド、プロネーション、接地角、着地衝撃。','Stride, pronation, foot angle at contact and landing impact.')],
      [t('デバイス操作','Device control'),'commands.setLED / setMountPosition / resetAttitude',t('LED の色と明るさ、装着位置、センサーレンジ、姿勢のリセット、デバイス情報。','LED colour and brightness, mount position, sensor range, attitude reset and device information.')],
    ]},
  ]},
  {id:'home-data-insole',label:t('ORPHE INSOLE','ORPHE INSOLE'),blocks:[
    {type:'prose',html:t('リアルタイムのセンサー値は <code>SENSOR_VALUES</code> で受け取り、<code>streamingMode</code> 1 / 3 / 4 で届く項目を選びます。歩容解析と FIFO 収録は別の取得方法です。','Real-time sensor values use <code>SENSOR_VALUES</code>; <code>streamingMode</code> 1 / 3 / 4 selects the fields. Gait analysis and FIFO recording use separate paths.')},
    {type:'table',head:[t('データ','Data'),t('フィールド・操作','Fields / helpers'),t('内容','What you get')],rows:[
      [t('圧力','Pressure'),'press / converted_press',t('片足6点の圧力の生値と、ニュートン換算の荷重。個体別の校正係数があればそれを使い、なければ共通の換算式で換算します。','Six raw pressure channels per foot and load in newtons. Uses the unit’s calibration coefficients when available, otherwise a shared default formula.')],
      [t('モーション','Motion'),'converted_acc / converted_gyro',t('XYZ の加速度と角速度。','XYZ acceleration and angular velocity.')],
      [t('姿勢','Orientation'),'quat / euler',t('既定の streamingMode 4 では、クォータニオンとオイラー角が圧力・モーションと一緒に届きます。','In the default streaming mode 4, quaternion and Euler angles arrive together with pressure and motion.')],
      [t('歩容解析','Gait analysis'),'InsoleGait',t('1歩ごとの歩容を記録し、CSV に書き出せます。','Records gait per step and exports CSV.')],
      [t('シミュレーター','Simulator'),'createInsoleSimulator()',t('実機と同じ処理を通る仮想の INSOLE。センサーなしでも開発できます。','A virtual INSOLE that runs through the same parsing path as hardware, so you can develop without a sensor.')],
    ]},
    {type:'figure',variant:'light',src:'assets/images/manual/coordinate-system.jpg',alt:t('INSOLE の X・Y・Z 軸の説明図','INSOLE X, Y and Z coordinate axes'),caption:t('座標軸。圧力センサー4・5の位置は製品の版によって異なります。','Coordinate axes. The positions of pressure sensors 4 and 5 vary by hardware revision.')},
    {type:'figure',variant:'light',src:'assets/images/manual/pressure-placement-insl1-1.jpg',alt:t('INSL1.1 の6点の圧力センサー配置','Six pressure sensor locations on INSL1.1'),caption:t('INSL1.1 の圧力センサー配置。','Pressure sensor layout on INSL1.1.')},
    {type:'prose',html:t('座標系は右手系で、Y がつま先方向、X がその右、Z がインソールの上面から上向きです（静止時の accZ は約 +1 G）。<code>press.values[i]</code> は図のセンサー i + 1 に対応します。INSL1.0 では4が中足部の中央、5が中足部の外側にあり、版は <code>ble.profile.hardware_revision</code> で分かります。','The frame is right-handed: Y points to the toes, X to the right of that, Z up from the top of the insole (accZ reads about +1 G at rest). <code>press.values[i]</code> is sensor i + 1 in the figure. On INSL1.0, sensor 4 sits at the centre of the midfoot and sensor 5 on its outer side; <code>ble.profile.hardware_revision</code> tells you the revision.')},
  ]},
]};

const modeTable = {type:'table',head:[t('センサー','Sensor'),t('begin() の種別・オプション','begin() type / option'),t('届くデータ','Data stream')],rows:[
  ['ORPHE CORE','SENSOR_VALUES',t('加速度・角速度・クォータニオンを 50〜200 Hz で。','Acceleration, angular velocity and quaternion at 50–200 Hz.')],
  ['ORPHE CORE','STEP_ANALYSIS',t('歩数が増えるたびに歩容解析の結果。種別を省略したときの既定です。','Gait results each time the step count increases. The default when no type is given.')],
  ['ORPHE CORE','STEP_ANALYSIS_AND_SENSOR_VALUES',t('両方を同時に。','Both at once.')],
  ['ORPHE INSOLE','streamingMode: 4',t('角速度・加速度・圧力・クォータニオン。サンプリング 100 Hz、送信 50 Hz。既定。','Angular velocity, acceleration, pressure, quaternion. 100 Hz sampling, 50 Hz packets. Default.')],
  ['ORPHE INSOLE','streamingMode: 3',t('角速度・加速度・圧力。サンプリング 200 Hz、送信 50 Hz。','Angular velocity, acceleration, pressure. 200 Hz sampling, 50 Hz packets.')],
  ['ORPHE INSOLE','streamingMode: 1',t('クォータニオン・加速度・角速度。サンプリング 200 Hz、送信 50 Hz。','Quaternion, acceleration, angular velocity. 200 Hz sampling, 50 Hz packets.')],
]};

const page = {
  id: 'home', path: '',
  title: t('ORPHE-CORE-INSOLE.js | ブラウザを開けば、足元とつながる。', 'ORPHE-CORE-INSOLE.js | Open a browser. Connect to your feet.'),
  description: t('ORPHE CORE と ORPHE INSOLE のための JavaScript ライブラリ。足の動きと足裏の圧力を、Web Bluetooth でそのままブラウザへ。ゲームも計測ツールも、ここから始められます。', 'The JavaScript library for ORPHE CORE and ORPHE INSOLE. Stream foot motion and pressure straight into the browser over Web Bluetooth, and start building games or measurement tools.'),
  toc: true,
  hero: {
    eyebrow: 'JAVASCRIPT SDK FOR ORPHE CORE + INSOLE',
    title: t('ブラウザを開けば、<br>足元とつながる。', 'Open a browser.<br>Connect to<br>your feet.'),
    lead: t('ORPHE CORE と ORPHE INSOLE がとらえた足の動きと足裏の圧力を、Web Bluetooth でそのままブラウザへ。アプリのインストールは要りません。ゲームも、計測ツールも、研究のプロトタイプも、ここから始められます。', 'Motion and foot pressure from ORPHE CORE and ORPHE INSOLE, streamed straight into your browser over Web Bluetooth. Nothing to install. Games, measurement tools and research prototypes all start here.'),
    actions: [{label:t('はじめる','Get started'),href:'start/',kind:'primary',event:'home-start'},{label:t('あそぶ','Play'),href:examples+'play/',kind:'ghost',event:'home-play'},{label:t('つくる','Build'),href:'develop/',kind:'ghost',event:'home-build'}],
  },
  sections: [
    {id:'examples',nav:t('あそぶ','Play'),eyebrow:'MADE WITH ORPHE',title:t('まずは、<br>足で遊んでみる。','Start by playing<br>with your feet.'),
      lead:t('ハードル走、走り幅跳び、温泉卓球、うどんこね。体を動かして遊ぶゲームから、重心の揺れや歩容のレポートまで。どれもブラウザで開けて、ソースコードも公開しています。','Hurdles, long jump, hot-spring table tennis, udon kneading. Games you play by moving, through to balance and gait reports. Each one opens in the browser, with its source code.'),
      blocks:[
        {type:'custom',id:'example-strip'},
        {type:'cta',title:t('40本以上のサンプルを公開中。','More than 40 examples, all open.'),body:t('ゲーム、可視化、計測、研究ツール。CORE でも INSOLE でも、手元のセンサーで動くものを選べます。','Games, visualizations, measurement and research tools. Pick the ones that run on the sensor you have, CORE or INSOLE.'),actions:[{label:t('あそぶ','Play'),href:examples+'play/',kind:'primary',event:'home-play'},{label:t('サンプル一覧','All examples'),href:examples,kind:'ghost',event:'home-gallery'}]},
      ]},
    {id:'product',nav:t('センサー','Sensors'),eyebrow:'HARDWARE',title:t('靴ひもに、<br>中敷きに。','On your laces.<br>Under your feet.'),
      lead:t('ひとつのライブラリで、ORPHE の2つのセンサーに対応しています。','One library for both ORPHE sensors.'),
      blocks:[
        {type:'feature',eyebrow:'ORPHE CORE',image:{src:'assets/images/site/photo/core-on-shoe.jpg',alt:t('シューズの靴ひもに ORPHE CORE を取り付けている手元','Attaching ORPHE CORE to the laces of a shoe')},
          title:t('靴ひもにつける、<br>約20gのモーションセンサー。','A 20 g motion sensor<br>that clips onto your laces.'),
          body:t('加速度と角速度を計測し、歩数やストライド、プロネーションといった歩容解析をセンサーの中で行って、1歩ごとに届けます。お持ちのシューズにはシューレースマウントで取り付けられます。','It measures acceleration and angular velocity, runs gait analysis such as step count, stride and pronation on the sensor itself, and delivers it step by step. The shoelace mount fits the shoes you already own.'),
          points:[t('約20 g','About 20 g'),t('6軸モーションセンサー','6-axis motion sensor'),t('最大200 Hz（CORE 3.0）','Up to 200 Hz (CORE 3.0)'),t('1歩ごとの歩容解析','Per-step gait analysis')],
          links:[{label:t('製品ページ','Product page'),href:'https://orphe.io/core',event:'product-core'},{label:t('ORPHE CORE 3.0 を購入','Buy ORPHE CORE 3.0'),href:'https://shop.orphe.io/products/orphe-core-3-0',event:'shop-core'}]},
        {type:'feature',reverse:true,eyebrow:'ORPHE INSOLE',image:{src:'assets/images/site/photo/insole-pair.jpg',alt:t('ORPHE INSOLE の左右一組','A pair of ORPHE INSOLE')},
          title:t('中敷きを替えるだけで、<br>足裏の圧力まで。','Swap the insole.<br>See the pressure.'),
          body:t('片足6点の圧力センサーとモーションセンサーを内蔵したスマートインソール。いつもの中敷きと入れ替えるだけで、体重のかかり方やバランスの変化をリアルタイムに計測できます。CES 2026 Innovation Awards で Best of Innovation、2026年度グッドデザイン賞を受賞しました。','A smart insole with six pressure sensors per foot and a motion sensor. Put it in place of your usual insole and measure weight distribution and balance in real time. Winner of a CES 2026 Innovation Awards Best of Innovation and a 2026 Good Design Award.'),
          points:[t('片足6点の圧力','6 pressure points per foot'),t('6軸モーションセンサー','6-axis motion sensor'),t('100 / 200 Hz','100 / 200 Hz'),t('約24時間駆動','About 24 hours per charge')],
          links:[{label:t('製品ページ','Product page'),href:'https://orphe.io/insole',event:'product-insole'},{label:t('Evaluation Kit','Evaluation Kit'),href:'https://shop.orphe.io/en/products/orphe-insole-%CE%B2-evaluation-kit',event:'shop-insole'}]},
        {type:'faq',items:[{q:t('ORPHE CORE の仕様','ORPHE CORE specifications'),a:coreSpecs},{q:t('ORPHE INSOLE の仕様と提供形態','ORPHE INSOLE specifications and availability'),a:insoleSpecs}]},
      ]},
    {id:'about',nav:t('特長','Why this SDK'),eyebrow:'WHY ORPHE-CORE-INSOLE.js',title:t('ブラウザだけで、<br>計測から表現まで。','From measurement to expression,<br>all in the browser.'),
      lead:t('足の動きを数値で確かめる。画面や音に変える。記録して解析する。必要なのは、センサーとブラウザだけです。','Check foot motion as numbers. Turn it into visuals and sound. Record it and analyse it. All you need is a sensor and a browser.'),
      blocks:[
        {type:'feature',image:{src:'assets/images/site/photo/motion-display.jpg',alt:t('トレッドミルで歩く人と、足の動きのデータを映した大型ディスプレイ','A person on a treadmill in front of a large display showing their foot-motion data')},
          title:t('受け取った値を、<br>そのまま表現に。','Take the data.<br>Make it yours.'),
          body:t('ORPHE-CORE-INSOLE.js はセンサーから届いた値を、あなたの関数にそのまま渡します。グラフにする、音を鳴らす、キャラクターを走らせる、CSV に記録する。使い道は自由です。','ORPHE-CORE-INSOLE.js hands every value from the sensor to your own function. Chart it, play a sound, make a character run, log it to CSV. It is up to you.')},
        {type:'cards',columns:3,items:[
          {eyebrow:'NO INSTALL',title:t('インストールは不要','Nothing to install'),body:t('Chrome や Edge で開くだけ。Web Bluetooth でセンサーとブラウザが直接つながります。iPhone・iPad では Bluefy を使います。','Open it in Chrome or Edge and Web Bluetooth connects the sensor to the browser directly. On iPhone and iPad, use Bluefy.')},
          {eyebrow:'ONE API',title:t('CORE も INSOLE も、同じ書き方で','One API for CORE and INSOLE'),body:t('ひとつのクラスで両方に接続でき、選んだセンサーを自動で判別します。','A single class connects to either sensor and detects which one you picked.')},
          {eyebrow:'RAW + ANALYZED',title:t('生の値も、解析結果も','Raw values and analysis'),body:t('加速度・角速度・姿勢・圧力の生データと、1歩ごとの歩容解析を同時に受け取れます。','Receive raw acceleration, angular velocity, orientation and pressure together with per-step gait analysis.')},
        ]},
      ]},
    {id:'data',nav:t('取れるデータ','Data'),eyebrow:'DATA',title:t('動き、姿勢、足圧。<br>そして1歩ごとの解析。','Motion, orientation, pressure.<br>And every step, analysed.'),
      lead:t('センサーが計測した値は、すべて JavaScript から扱えます。取得できる項目は、センサーと取得モードによって変わります。','Every value the sensor measures is available in JavaScript. The fields you get depend on the sensor and the acquisition mode.'),
      blocks:[
        {type:'cards',columns:4,items:[
          {image:{variant:'photo',src:'assets/images/site/home/screen-motion.jpg',alt:t('歩行中の左足の加速度グラフ（収録データの再生）','Acceleration of the left foot while walking (recorded data playback)')},eyebrow:'MOTION',title:t('動き','Motion'),body:t('3軸の加速度と角速度。走る、跳ぶ、振るといった動きの強さとタイミングに。','3-axis acceleration and angular velocity, for the strength and timing of running, jumping and swinging.')},
          {image:{variant:'photo',src:'assets/images/site/home/screen-orientation.jpg',alt:t('左右のシューズの3Dモデルが姿勢データに合わせて傾いている画面','3D shoe models tilting with orientation data')},eyebrow:'ORIENTATION',title:t('姿勢','Orientation'),body:t('クォータニオンとオイラー角。足の向きや傾きを 3D で再現できます。','Quaternion and Euler angles. Recreate the direction and tilt of the foot in 3D.')},
          {image:{variant:'photo',src:'assets/images/site/home/screen-pressure.jpg',alt:t('インソールの6点の圧力を色で示した足型と、圧力の波形','A foot map colouring six pressure points, with pressure waveforms')},eyebrow:'PRESSURE',title:t('足裏の圧力','Foot pressure'),body:t('ORPHE INSOLE の片足6点。荷重の移り変わりやバランスを見られます。','Six points per foot on ORPHE INSOLE, for load shifts and balance.')},
          {image:{variant:'photo',src:'assets/images/site/home/screen-gait.jpg',alt:t('左右20歩の平均とばらつきをまとめた歩行計測レポート','A gait report summarising the mean and spread of 20 steps per foot')},eyebrow:'GAIT',title:t('歩容解析','Gait analysis'),body:t('ストライドやプロネーション、接地角を、ORPHE CORE が1歩ごとに解析します。','ORPHE CORE analyses stride, pronation and foot angle at contact for every step.')},
        ],note:t('画面はサンプルの再生画面です。「動き」は ORPHE INSOLE β で収録した歩行データ、そのほかは各サンプルのデモデータを表示しています。','Screens from the examples in playback. Motion shows walking recorded with ORPHE INSOLE β; the others show each example’s demo data.')},
        {type:'details',summary:t('フィールドと座標系の一覧','All fields and the coordinate system'),blocks:[
          fieldTabs,
          {type:'faq',items:[
            {q:t('通信の状態を確かめる','Check the stream'),a:t('実際のパケットレートと、シリアル番号の抜けを検出できます。Bluetooth の取りこぼしとセンサーの挙動を切り分けられます。','Measure the real packet rate and detect gaps in serial numbers, so you can tell Bluetooth drops from sensor behaviour.')},
            {q:t('接続・切断のイベント','Connection events'),a:t('接続、切断、エラー、再接続の進み具合を購読できます。いくつでも登録でき、それぞれ解除用の関数が返ります。','Subscribe to connect, disconnect, error and reconnect progress. Register as many listeners as you like; each returns a function to remove it.')},
            {q:t('取りこぼさずに記録する（FIFO）','Record without gaps (FIFO)'),a:t('センサー内のバッファから取りこぼしたデータを取り戻し、CSV に書き出せます。CORE は 2026.01.25 以降、INSOLE は 2026.05.10 以降のファームウェアが必要です。取り戻せなかった欠損は onDataLoss で知らせます。','Recover missed samples from the sensor’s buffer and export CSV. Requires CORE firmware dated 2026-01-25 or later, or INSOLE firmware dated 2026-05-10 or later. Losses that cannot be recovered are reported through onDataLoss.')},
          ]},
        ]},
      ]},
    {id:'quick-start',nav:t('最初のコード','First code'),eyebrow:'QUICK START',title:t('HTML ファイル<br>ひとつから。','Start with<br>one HTML file.'),
      lead:t('下のコードを保存して開き、ボタンを押してセンサーを選ぶだけ。CORE と INSOLE のどちらをつないでも、値が画面に表示されます。','Save the code below, open it, press the button and pick your sensor. CORE or INSOLE, the values appear on screen.'),
      blocks:[
        {type:'steps',items:[
          {title:t('コードを保存する','Save the code'),body:t('index.html として保存します。SDK は CDN から読み込みます。','Save it as index.html. The SDK loads from the CDN.')},
          {title:t('Chrome か Edge で開く','Open it in Chrome or Edge'),body:t('localhost か HTTPS で開きます。Web Bluetooth はそれ以外では使えません。','Serve it from localhost or over HTTPS; Web Bluetooth needs one of these.')},
          {title:t('接続して、動かす','Connect and move'),body:t('ボタンを押してセンサーを選びます。動かすと加速度が変わり、INSOLE なら圧力も届きます。','Press the button and choose your sensor. Move it and the acceleration changes; INSOLE also sends pressure.')},
        ]},
        {type:'code',title:t('index.html','index.html'),lang:'html',code:quickCode,copy:true,run:{href:examples+'SENSOR-DASHBOARD/',label:t('動くサンプルを開く','Open the running example')}},
        {type:'details',summary:t('取得モードと、CORE の歩容解析','Acquisition modes and CORE gait analysis'),blocks:[
          modeTable,
          {type:'prose',html:t('CORE の歩容解析を受け取るときは、script の中身を次のように置き換えます。センサー値も必要なら <code>STEP_ANALYSIS_AND_SENSOR_VALUES</code> を指定します。','For CORE gait analysis, replace the script with the code below. Use <code>STEP_ANALYSIS_AND_SENSOR_VALUES</code> when you also need sensor values.')},
          {type:'code',title:t('CORE の歩容解析','CORE gait analysis'),lang:'js',code:gaitCode,copy:true},
          {type:'prose',html:t('接続ボタンと設定画面をまとめて用意したいときは、<code>orphe-core-insole-toolkit.js</code> を読み込み、<code>buildCoreToolkit()</code> / <code>buildInsoleToolkit()</code> を使います（Bootstrap 5 が必要です）。<br><a href="api_doc/">API リファレンス</a> · <a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js#使い方">README</a> · <a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/tags">リリース一覧</a>','For a ready-made connect toggle and settings dialog, load <code>orphe-core-insole-toolkit.js</code> and call <code>buildCoreToolkit()</code> / <code>buildInsoleToolkit()</code> (requires Bootstrap 5).<br><a href="api_doc/">API reference</a> · <a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js#使い方">README</a> · <a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/tags">Releases</a>')},
        ]},
        {type:'cta',title:t('次は、自分のアプリへ。','Next, your own app.'),body:t('つなぎ方、データの扱い方、サンプルの改造のしかたをまとめています。','How to connect, handle the data and adapt the examples.'),actions:[{label:t('つくる','Build'),href:'develop/',kind:'primary',event:'home-build'},{label:t('Terminal を開く','Open Terminal'),href:examples+'TERMINAL/',kind:'ghost',event:'home-terminal'}]},
      ]},
    {id:'sample-data',nav:t('サンプルデータ','Sample data'),eyebrow:'SAMPLE DATA',title:t('センサーがなくても、<br>本物のデータで。','No sensor yet?<br>Try real recordings.'),
      lead:t('ORPHE INSOLE β で収録した歩行・走行の12試技を公開しています。通常の歩行、すくみ足やぶん回し歩行などを模した歩き方8種、トレッドミルでの走行3速度。動画と同期した波形をブラウザで確かめてから、CSV・骨格データ（ARKit）・動画をダウンロードできます。','Twelve walking and running trials recorded with ORPHE INSOLE β: normal walking, eight simulated gait patterns such as freezing and circumduction, and treadmill running at three speeds. Check the waveforms in sync with video in your browser, then download CSV, ARKit skeleton data and video.'),
      blocks:[
        {type:'feature',eyebrow:'VIEWER',image:{src:'assets/images/site/home/screen-sample-data.jpg',alt:t('通常歩行の試技を再生している画面。左に収録動画、右に左足の加速度・角速度・圧力の波形','The normal-walking trial in playback: recorded video on the left, left-foot acceleration, angular velocity and pressure on the right')},
          title:t('動画と波形を、<br>同じ時間軸で。','Video and waveforms<br>on one timeline.'),
          body:t('試技を選ぶと、収録した動画と左右の加速度・角速度・圧力が同期して再生されます。圧力の合計グラフをクリックすれば、気になる瞬間へすぐに移動できます。','Pick a trial and the recorded video plays in sync with acceleration, angular velocity and pressure for both feet. Click the total-pressure graph to jump straight to the moment you want.'),
          links:[{label:t('サンプルデータを見る','Browse the sample data'),href:'sample-data/',event:'home-sample-data'}],
          note:t('ダウンロードの前に<a href="sample-data/#terms">利用条件</a>をご確認ください。データの再配布はできません。','Please read the <a href="sample-data/#terms">terms of use</a> before downloading. The data may not be redistributed.')},
        {type:'cards',columns:4,items:[['01_normal_walking',t('通常歩行','Normal walking')],['03_freezing',t('すくみ足','Freezing of gait')],['05_circumduction',t('ぶん回し歩行','Circumduction gait')],['12_running_12kmh',t('走行 12 km/h','Running 12 km/h')]].map(([id,title])=>({title,body:t('動画と波形を見る','View video and waveforms'),href:'sample-data/#trial-'+id}))},
        {type:'custom',id:'sample-download'},
      ]},
    {id:'workshop',nav:t('活用例','Use cases'),eyebrow:'USE CASES',title:t('授業で、研究で、<br>新しいサービスの試作に。','In class, in the lab,<br>in your next prototype.'),
      lead:t('ORPHE のセンサーは、スポーツ、ヘルスケア、研究、エンターテインメントの現場で使われています。その計測を、自分のコードで動かせます。','ORPHE sensors are used in sports, healthcare, research and entertainment. Now you can drive that measurement with your own code.'),
      blocks:[
        {type:'cards',columns:2,items:[
          {image:{variant:'photo',src:'assets/images/site/photo/light-trails.jpg',alt:t('足元の光が暗闇に描いた色とりどりの軌跡','Colourful light trails drawn by moving feet in the dark')},eyebrow:'CREATIVE',title:t('ゲーム・作品づくり','Games and creative work'),body:t('走る、跳ぶ、踏む。足の動きをコントローラーにして、ゲームやインスタレーション、音や光の表現をつくれます。','Run, jump, stomp. Use foot motion as the controller for games, installations, sound and light.'),href:examples+'play/'},
          {image:{variant:'photo',src:'assets/images/site/photo/feet-circle.jpg',alt:t('光るシューズを履いて輪になった参加者の足元','Participants standing in a circle wearing glowing shoes')},eyebrow:'WORKSHOP',title:t('授業・ワークショップ','Classes and workshops'),body:t('センサーの値を画面で確かめ、公開されているサンプルを読み、自分の作品へ。授業の進め方と教材をまとめています。','See sensor values on screen, read the open examples, and turn them into your own work. Lesson plans and materials are ready.'),href:'workshop/'},
          {image:{variant:'photo',src:'assets/images/site/photo/research-lab.jpg',alt:t('ノートパソコンで計測データを確認する研究者たち','Researchers reviewing measurement data on a laptop')},eyebrow:'RESEARCH',title:t('研究・計測','Research and measurement'),body:t('動き・歩容・圧力を同期して記録し、解析や検証、データセットづくりに。取りこぼしたデータを取り戻す FIFO 収録にも対応しています。','Record motion, gait and pressure in sync for analysis, validation and datasets. FIFO recording recovers samples that would otherwise be lost.'),href:'research/'},
          {image:{variant:'photo',src:'assets/images/site/photo/gait-assessment.jpg',alt:t('計測機器の前で歩行を計測している様子','A walking measurement in progress in front of recording equipment')},eyebrow:'PROTOTYPING',title:t('歩行評価・安全管理の試作','Prototypes for gait assessment and safety'),body:t('歩き方の変化や、転倒・つまずきにつながる動きをとらえる仕組みを、本格的なシステムに組み込む前に手元で試せます。このライブラリは医療機器ではありません。','Try out ideas that capture changes in walking, or movements that lead to falls and trips, before building them into a full system. This library is not a medical device.'),href:'research/'},
        ]},
      ]},
    {id:'migration',nav:t('旧SDKから','Migration'),eyebrow:'MIGRATION',title:t('ORPHE-CORE.js・<br>ORPHE-INSOLE.js をお使いの方へ','Coming from ORPHE-CORE.js<br>or ORPHE-INSOLE.js?'),
      lead:t('2つのライブラリは ORPHE-CORE-INSOLE.js にひとつになりました。<code>new Orphe()</code> / <code>new OrpheInsole()</code> を直接使っているコードは、同じ名前の互換クラスでそのまま動きます。toolkit を使っている場合は、値の受け取り方を <code>on()</code> に書き換えるか、<code>attachLegacyCallbacks()</code> で以前のコールバックをつなぎます。','The two libraries are now one: ORPHE-CORE-INSOLE.js. Code that calls <code>new Orphe()</code> / <code>new OrpheInsole()</code> directly keeps working through compatibility classes of the same name. If you use the toolkit, switch to <code>on()</code> or connect your old callbacks with <code>attachLegacyCallbacks()</code>.'),
      blocks:[
        {type:'details',summary:t('旧 API と新 API の対応表','Old and new API'),blocks:[
          {type:'table',head:[t('ORPHE-CORE.js / ORPHE-INSOLE.js','ORPHE-CORE.js / ORPHE-INSOLE.js'),t('ORPHE-CORE-INSOLE.js','ORPHE-CORE-INSOLE.js')],rows:[
            ['new Orphe(0) / new OrpheInsole(0)','new OrpheCoreInsole({ profile: coreProfile(), id: 0 }) / insoleProfile()'],['ble.setup()',t('不要','Not needed')],['ble.gotAcc = (acc) => {…}',"ble.on('acc', (acc) => {…})"],['ble.onConnect = () => {…}',"ble.onEvent('onConnect', () => {…})"],['ble.setLED(1, 0) / resetMotionSensorAttitude()','ble.commands.setLED(true, 0) / ble.commands.resetAttitude()'],['OrpheInsoleFifo / OrpheInsoleGait / OrpheInsoleSimulator','FifoRecorder / InsoleGait / createInsoleSimulator()'],
          ]},
          {type:'prose',html:t('<a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js#旧-api-からの移行">すべての対応表（README）</a> · <a href="https://orphe-oss.github.io/ORPHE-CORE.js/">ORPHE-CORE.js</a> · <a href="https://orphe-oss.github.io/ORPHE-INSOLE.js/">ORPHE-INSOLE.js</a>','<a href="https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js#旧-api-からの移行">Full mapping (README)</a> · <a href="https://orphe-oss.github.io/ORPHE-CORE.js/">ORPHE-CORE.js</a> · <a href="https://orphe-oss.github.io/ORPHE-INSOLE.js/">ORPHE-INSOLE.js</a>')},
        ]},
      ]},
    {id:'terms',nav:t('利用条件','License'),eyebrow:'LICENSE',title:t('個人の制作、授業、研究は、<br>無料で使えます。','Free for personal projects,<br>classes and research.'),
      lead:t('ORPHE-CORE-INSOLE.js は、これまでの ORPHE-CORE.js / ORPHE-INSOLE.js と同じ方針で公開しています。非商用であれば、改変も含めて無料でお使いいただけます。','ORPHE-CORE-INSOLE.js follows the same policy as ORPHE-CORE.js and ORPHE-INSOLE.js. For non-commercial use it is free, modifications included.'),
      blocks:[
        {type:'cards',columns:2,items:[
          {eyebrow:'FREE',title:t('無料で使えるもの','Free to use'),body:t('個人の制作、試作や社内での検証、授業・ワークショップ、大学などでの非商用の研究、無償の非商用アプリやサービス。','Personal projects, prototypes and internal trials, classes and workshops, non-commercial research at universities and similar institutions, and free non-commercial apps and services.')},
          {eyebrow:'COMMERCIAL',title:t('契約が必要なもの','Needs an agreement'),body:t('有料のアプリやサービス、製品への組み込み、受託開発、事業としてのサービス。ORPHE との商用契約が必要です。','Paid apps and services, integration into products, commissioned work and business services. These need a commercial agreement with ORPHE.')},
        ]},
        {type:'prose',html:t('詳しくは <a href="LICENSE.md">LICENSE.md</a> をご覧ください。この方針は ORPHE-CORE.js v1.4.0 以降と同じで、ORPHE-CORE-INSOLE.js のすべてのリリースに適用されます。Copyright (C) 2025–2026, Tetsuaki BABA and ORPHE Inc.','See <a href="LICENSE.md">LICENSE.md</a> for details. The policy matches ORPHE-CORE.js v1.4.0 and later and applies to every release of ORPHE-CORE-INSOLE.js. Copyright (C) 2025–2026, Tetsuaki BABA and ORPHE Inc.')},
        {type:'callout',tone:'info',title:t('ORPHE-CORE-INSOLE.js はベータ版です。','ORPHE-CORE-INSOLE.js is in beta.'),body:t('ドキュメントとチュートリアルは順次整えています。不具合やご要望は、メニューの「不具合・要望」からお寄せください。','Documentation and tutorials are being expanded. Send bugs and requests from “Feedback” in the menu.')},
        {type:'doors'},
      ]},
  ],
};

export default page;
