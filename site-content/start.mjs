const t = (ja, en) => ({ ja, en });

const examples = '/ORPHE-CORE-INSOLE.js-EXAMPLE/';
const coreProduct = 'https://orphe.io/core';
const insoleProduct = 'https://orphe.io/insole';
const coreGuide = 'https://orphe.notion.site/b2c0a2d925804cad85c98f2a8d637e44';

// Photos are ORPHE's own (orphe.io); the mount, axis and pressure figures come from ORPHE's product manuals.
const photo = (src, alt) => ({ variant: 'photo', src: `assets/images/${src}`, alt });
const manual = (src, alt) => ({ variant: 'light', src: `assets/images/manual/${src}`, alt });

const figures = {
  hero: photo('site/photo/core-3-light.jpg', t('靴ひもに取り付けた ORPHE CORE 3.0。本体の両側が光っている', 'ORPHE CORE 3.0 on a shoelace, glowing on both sides')),
  mount: manual('core-shoelace-mount.jpg', t('ORPHE CORE 3.0 とシューレースマウントの取扱説明図。マウントの取り外し、靴ひもへの引っかけ方、本体のはめ込み方を示している', 'Manual illustration of ORPHE CORE 3.0 and the shoelace mount: removing the mount, hooking it onto the laces and clicking the sensor in')),
  worn: photo('site/photo/core-worn.jpg', t('足の甲の中央、靴ひもの上に ORPHE CORE を固定したシューズ', 'A shoe with ORPHE CORE fixed on the laces at the centre of the instep')),
  insole: photo('site/photo/insole-pair.jpg', t('ORPHE INSOLE の左右一組', 'A pair of ORPHE INSOLE')),
  axes: manual('coordinate-system.jpg', t('ORPHE INSOLE の上に X・Y・Z の3軸を重ねた図。Y がつま先、X が右、Z が上を指している', 'ORPHE INSOLE with the three axes: Y toward the toe, X to the right, Z upward')),
  pressureNew: manual('pressure-placement-insl1-1.jpg', t('INSL1.1 の左右のインソールと、①〜⑥の圧力センサーの位置', 'Left and right INSL1.1 insoles with pressure sensors 1 to 6')),
  pressureOld: manual('pressure-placement.jpg', t('INSL1.0 の左右のインソールと、①〜⑥の圧力センサーの位置', 'Left and right INSL1.0 insoles with pressure sensors 1 to 6')),
};

export default {
  id: 'start', path: 'start/',
  title: t('はじめる | ORPHE-CORE-INSOLE.js', 'Get started | ORPHE-CORE-INSOLE.js'),
  description: t('センサーを1台つないで、足の動きが画面に届くまで。iPhone での準備、接続、装着のしかた、困ったときの対処をまとめています。', 'Connect one sensor and watch your movement reach the screen. iPhone setup, connecting, wearing the sensor and what to do when something goes wrong.'),
  hero: {
    eyebrow: 'GET STARTED',
    title: t('つないで、<br>動かすだけ。', 'Connect.<br>Then move.'),
    lead: t('用意するのは、センサー1台とスマートフォンかパソコン。コードを書く必要はありません。<br><strong>iPhone・iPad では、先に Bluefy をインストールして、このページを Bluefy で開いてください。</strong>', 'All you need is one sensor and a phone or computer. No code required.<br><strong>On iPhone or iPad, install Bluefy first and open this page in Bluefy.</strong>'),
    actions: [
      { label: t('接続してみる', 'Connect now'), href: '#connect', kind: 'primary', event: 'start-connect' },
      { label: t('困ったとき', 'Troubleshooting'), href: '#help', kind: 'ghost', event: 'start-help' },
    ],
    figure: figures.hero,
  },
  toc: true,
  sections: [
    {
      id: 'connect', nav: t('接続する', 'Connect'), eyebrow: '01 / CONNECT', title: t('まずは、<br>1台つないでみる。', 'First,<br>connect one sensor.'),
      lead: t('かかる時間は3分ほど。センサーは手に持ったままで大丈夫です。傾けたときに画面の絵や数値が動けば、接続できています。', 'It takes about three minutes, and you can keep the sensor in your hand. If the picture or the numbers move when you tilt it, you are connected.'),
      blocks: [
        { type: 'checklist', id: 'start-ready', items: [
          { id: 'start-ready-device', label: t('センサーを1台、手元に用意する', 'Have one sensor at hand'), hint: t('充電と電源の入れ方は、製品のガイドをご覧ください。', 'See the product guide for charging and switching it on.') },
          { id: 'start-ready-browser', label: t('対応ブラウザでこのページを開く', 'Open this page in a supported browser'), hint: t('パソコン・Android は Chrome か Edge、iPhone・iPad は Bluefy です。', 'Chrome or Edge on a computer or Android; Bluefy on iPhone or iPad.') },
          { id: 'start-ready-bluetooth', label: t('スマートフォン・パソコンの Bluetooth をオンにする', 'Turn on Bluetooth on your phone or computer') },
        ] },
        { type: 'prose', html: t(`電源や充電で迷ったときは、<a href="${coreGuide}">ORPHE CORE の公式ガイド</a>、ORPHE INSOLE は<a href="${insoleProduct}">製品ページ</a>をご覧ください。`, `For power and charging, see the <a href="${coreGuide}">official ORPHE CORE guide</a> or the <a href="${insoleProduct}">ORPHE INSOLE product page</a>.`) },
        { type: 'prose', html: t('<strong>センサーを選ぶ → 接続する → ゆっくり傾ける。</strong>下の欄で ORPHE CORE か ORPHE INSOLE を選んでください。', '<strong>Choose your sensor → connect → tilt it gently.</strong> Select ORPHE CORE or ORPHE INSOLE below.') },
        { type: 'custom', id: 'start-sensor-check' },
        { type: 'steps', items: [
          { title: t('「接続する」を押す', 'Press Connect'), body: t('ブラウザに接続先の一覧が開きます。CORE は「CR-」、INSOLE は「INS」で始まる名前が目印です。使うセンサーを選んで、一覧の接続ボタンを押してください。一覧の見た目やボタンの表記は、ブラウザによって異なります。', 'Your browser opens a list of nearby sensors. Look for a name starting with CR- for CORE or INS for INSOLE, select it and press the connect button in the list. The list and its wording vary by browser.') },
          { title: t('ゆっくり傾ける', 'Tilt it gently'), body: t('動きが届くと、傾きの絵と加速度の X・Y・Z が変わります。止まっていても重力がかかっているため、値は0になりません。', 'Once data arrives, the tilt picture and the X, Y and Z acceleration change. Gravity is always included, so the values are not zero even at rest.') },
        ] },
        { type: 'checklist', id: 'start-connected', items: [
          { id: 'start-connected-motion', label: t('傾けると、絵や数値が動いた', 'The picture or numbers move when I tilt it') },
        ] },
        { type: 'callout', tone: 'tip', title: t('動いたら、接続は完了です。', 'If it moves, you are connected.'), body: t('次に進む前に「切断する」を押してください。この欄で試せるのは1台ずつです。2台の左右や足裏の圧力をまとめて見るときは、下の Sensor Dashboard を使います。', 'Press Disconnect before you move on. This check works with one sensor at a time. To see two sensors side by side, or foot pressure, use Sensor Dashboard below.') },
        { type: 'details', summary: t('別の画面で試す・2台つなぐ', 'Try another page, or connect two sensors'), blocks: [
          { type: 'tabs', id: 'start-connect-device', tabs: [
            { id: 'start-connect-core', label: t('ORPHE CORE', 'ORPHE CORE'), blocks: [
              { type: 'cta', title: t('ORPHE CORE をつなぐ', 'Connect ORPHE CORE'), body: t('Sensor Dashboard を開き、接続する前に「STEP_ANALYSIS」を「SENSOR_VALUES」に切り替えてください。手で動かして確かめるための設定です。', 'Open Sensor Dashboard and, before connecting, switch STEP_ANALYSIS to SENSOR_VALUES. This is the setting for checking movement by hand.'), actions: [{ label: t('CORE 用の画面を開く', 'Open the CORE check'), href: `${examples}SENSOR-DASHBOARD/?slot0=core&slot1=core`, kind: 'primary', event: 'start-check-core' }] },
            ] },
            { id: 'start-connect-insole', label: t('ORPHE INSOLE', 'ORPHE INSOLE'), blocks: [
              { type: 'cta', title: t('ORPHE INSOLE をつなぐ', 'Connect ORPHE INSOLE'), body: t('2つの接続欄とも ORPHE INSOLE を選んだ状態で Sensor Dashboard が開きます。まずは1台で動きを確かめてください。', 'Sensor Dashboard opens with both connection slots set to ORPHE INSOLE. Check one insole first.'), actions: [{ label: t('INSOLE 用の画面を開く', 'Open the INSOLE check'), href: `${examples}SENSOR-DASHBOARD/?slot0=insole&slot1=insole`, kind: 'primary', event: 'start-check-insole' }] },
            ] },
          ] },
          { type: 'steps', items: [
            { title: t('「DEVICE 1」を押す', 'Press DEVICE 1'), body: t('CORE は「SENSOR_VALUES」を選んでから押してください。INSOLE は切り替え不要です。ブラウザに接続先の一覧が開きます。', 'For CORE, select SENSOR_VALUES first; INSOLE needs no change. Your browser opens the list of sensors.') },
            { title: t('自分のセンサーを選ぶ', 'Select your sensor'), body: t('CORE は「CR-」、INSOLE は「INS」で始まる名前が目印です。使うセンサーを選んで、接続ボタンを押してください。', 'Look for a name starting with CR- for CORE or INS for INSOLE, select it and press the connect button.') },
            { title: t('ゆっくり傾ける', 'Tilt it gently'), body: t('「CONNECTED」と表示されたら、センサーをゆっくり傾けます。画面の靴や、ACCELEROMETER（加速度）・GYROSCOPE（角速度）の数値が動けば成功です。', 'When CONNECTED appears, tilt the sensor slowly. If the shoe on screen or the ACCELEROMETER and GYROSCOPE readings move, it works.') },
          ] },
          { type: 'callout', tone: 'tip', title: t('つながったら、次の体験へ。', 'Connected? On to the next activity.'), body: t('別のページへ移る前に、接続中のボタン（DEVICE 1 / DEVICE 2）をもう一度押して切断してください。2台目は「DEVICE 2」から同じ手順でつなぎます。片方ずつ動かすと、左右を確かめられます。', 'Before opening another page, press each connected button (DEVICE 1 / DEVICE 2) again to disconnect. Connect a second sensor the same way with DEVICE 2, then move one at a time to check left and right.') },
        ] },
      ],
    },
    {
      id: 'mount', nav: t('装着する', 'Wear it'), eyebrow: '02 / FIT', title: t('足につけて、<br>動きを見る。', 'Put it on<br>your feet.'),
      lead: t('接続の確認は、手に持ったままでできます。足の動きを使う体験では、センサーの向きと画面の左右を合わせてください。', 'You can check the connection with the sensor in your hand. For activities that use your feet, match the sensor’s direction and the left and right on screen.'),
      blocks: [
        { type: 'tabs', id: 'start-fit-device', tabs: [
          { id: 'start-fit-core', label: t('ORPHE CORE', 'ORPHE CORE'), blocks: [
            { type: 'steps', items: [
              { title: t('三角をつま先へ', 'Triangle to the toes'), body: t('CORE 2.0 / 3.0 は、シューレースマウント（靴ひも用の固定具）で靴ひもに取り付けます。本体の三角マークがつま先を向くようにしてください。', 'CORE 2.0 and 3.0 attach to your laces with the shoelace mount. Make sure the triangle on the sensor points toward your toes.'), figure: figures.mount, note: t('図は ORPHE CORE 3.0 の取扱説明書より。', 'Illustration from the ORPHE CORE 3.0 manual.') },
              { title: t('足の甲の中央に固定する', 'Fix it on the centre of the instep'), body: t('マウントの上下のツメに靴ひもを通して引っかけ、足の甲の中央にぶれないように固定します。本体の上部をマウントにセットし、カチッと音がするまで下部をはめ込んでください。', 'Hook the laces through the clips at the top and bottom of the mount so it sits firmly on the centre of the instep. Set the top of the sensor into the mount and press the bottom in until it clicks.'), figure: figures.worn },
            ] },
            { type: 'prose', html: t('手に持って遊ぶ体験では、CORE を手のひらにのせて指で支えます。最初は小さく傾けて、動きを確かめてください。', 'For handheld activities, rest CORE in your palm and hold it with your fingers. Start with small tilts.') },
          ] },
          { id: 'start-fit-insole', label: t('ORPHE INSOLE', 'ORPHE INSOLE'), blocks: [
            { type: 'figure', ...figures.insole, caption: t('ORPHE INSOLE は、シューズの中敷きと入れ替えて使います。', 'ORPHE INSOLE goes in your shoe in place of the regular insole.') },
            { type: 'prose', html: t(`サイズや、元の中敷きとの組み合わせは製品の案内をご確認ください。<a href="${insoleProduct}">ORPHE INSOLE の製品ページ</a>`, `Check the product instructions for sizing and for use with your existing insoles. <a href="${insoleProduct}">ORPHE INSOLE product page</a>`) },
          ] },
        ] },
        { type: 'callout', tone: 'info', title: t('左右を確かめる', 'Check left and right'), body: t('Sensor Dashboard の「Left Foot」は左足、「Right Foot」は右足の表示です。片方ずつ動かして、違う欄が動いたら選び直してください。', 'In Sensor Dashboard, Left Foot shows the left foot and Right Foot the right. Move one sensor at a time and change the selection if the wrong side responds.') },
        { type: 'faq', items: [{ q: t('左右は自動で決まりますか？', 'Are left and right assigned automatically?'), a: t('Sensor Dashboard では、CORE は DEVICE 1 が左、DEVICE 2 が右になります。INSOLE は本体の装着位置の情報で決まります。「Left Foot」「Right Foot」を手動で選ぶと、そちらが優先されます。', 'In Sensor Dashboard, CORE on DEVICE 1 is left and DEVICE 2 is right. INSOLE uses the mounting position stored in the sensor. Choosing Left Foot or Right Foot yourself overrides both.') }] },
      ],
    },
    {
      id: 'axes', nav: t('向きと圧力', 'Axes & pressure'), eyebrow: '03 / ORIENTATION', title: t('向きと、<br>足裏の圧力。', 'Direction<br>and pressure.'),
      lead: t('動きが見えたら、1方向ずつゆっくり動かしてみてください。どの値が変わるかがわかります。', 'Once you see movement, try one direction at a time, slowly. You will see which values change.'),
      blocks: [
        { type: 'figure', ...figures.axes, caption: t('X は右、Y はつま先、Z は上がプラスの向きです。CORE は、正しく装着すると三角マークが Y のプラス方向を指します。', 'Positive X points right, positive Y toward the toe and positive Z up. When CORE is fitted correctly, its triangle points along positive Y.') },
        { type: 'details', summary: t('軸の名前と、INSOLE の圧力センサーの位置', 'Axis names and INSOLE pressure sensor positions'), blocks: [
          { type: 'table', head: [t('画面の表示', 'Reading'), t('この SDK での回転', 'Rotation in this SDK')], rows: [
            ['roll', t('X 軸まわり。つま先を上げ下げする向き。', 'Around X: raising and lowering the toes.')],
            ['pitch', t('Y 軸まわり。足を内側・外側へ傾ける向き。', 'Around Y: tilting the foot inward or outward.')],
            ['yaw', t('Z 軸まわり。つま先を左右へ向ける向き。', 'Around Z: turning the toes left or right.')],
          ], caption: t('この3つをオイラー角と呼び、姿勢を表します。', 'Together these are the Euler angles that describe orientation.') },
          { type: 'callout', tone: 'info', title: t('ページによって並びが違います', 'The order differs between pages'), body: t('Sensor Dashboard では PITCH・ROLL・YAW の順に並んでいます。上の表とは順番が違うので、名前で確かめてください。', 'Sensor Dashboard lists PITCH, ROLL and YAW in that order, unlike the table above. Go by the names.') },
          { type: 'tabs', id: 'start-pressure', tabs: [
            { id: 'start-pressure-new', label: t('INSOLE：INSL1.1', 'INSOLE: INSL1.1'), blocks: [
              { type: 'figure', ...figures.pressureNew, caption: t('①つま先内側、②母趾球（親指の付け根）、③つま先外側、④小趾球（小指の付け根）、⑤土踏まず外側、⑥かかと。', '1 inner toe, 2 ball of the big toe, 3 outer toe, 4 ball of the little toe, 5 outer arch, 6 heel.') },
            ] },
            { id: 'start-pressure-old', label: t('INSOLE：INSL1.0', 'INSOLE: INSL1.0'), blocks: [
              { type: 'figure', ...figures.pressureOld, caption: t('①②③⑥は INSL1.1 と同じ位置です。④は中足部の中央、⑤は中足部の外側にあります。', '1, 2, 3 and 6 are where they are on INSL1.1. Here, 4 is the centre of the midfoot and 5 the outer midfoot.') },
            ] },
          ] },
          { type: 'prose', html: t('INSOLE は製品の版によって ④⑤ の位置が異なります。お使いの製品の案内とあわせてご確認ください。圧力の単位やデータの扱い方は<a href="develop/">つくる</a>で紹介しています。', 'Sensors 4 and 5 sit in different places depending on the INSOLE revision; check them against your product information. Pressure units and how to handle the data are covered in <a href="develop/">Build</a>.') },
        ] },
      ],
    },
    {
      id: 'help', nav: t('困ったとき', 'Help'), eyebrow: '04 / HELP', title: t('うまくいかない<br>ときは。', 'When something<br>goes wrong.'),
      lead: t('いまの画面に近いものを選んでください。Bluetooth でつながることと、動きのデータが届くことは、別々に確かめます。', 'Pick the case closest to what you see. Connecting over Bluetooth and receiving motion data are two separate checks.'),
      blocks: [
        { type: 'faq', items: [
          { q: t('一覧にセンサーが出てこない', 'My sensor is not in the list'), a: t('電源と充電、端末の Bluetooth、選んだセンサーの種類を確かめてください。CORE を選んでいると、INSOLE は一覧に出ないことがあります。別のアプリやタブで接続中なら、そちらで切断してから「接続する」を押し直してください。', 'Check power and charge, your device’s Bluetooth and the sensor type you selected. With CORE selected, INSOLE may not appear. If another app or tab is connected to the sensor, disconnect it there and press Connect again.') },
          { q: t('Safari で開いた／Web Bluetooth が使えない', 'I opened Safari, or Web Bluetooth is unavailable'), a: t('このブラウザからはセンサーに接続できません。iPhone・iPad は Bluefy をインストールし、このページを Bluefy で開き直してください。パソコン・Android は Chrome か Edge で開いてください。', 'This browser cannot connect to the sensor. On iPhone or iPad, install Bluefy and reopen this page in it. On a computer or Android, use Chrome or Edge.') },
          { q: t('一覧をキャンセルしてしまった', 'I cancelled the list'), a: t('まだ接続されていません。準備ができたら、もう一度「接続する」を押してセンサーを選んでください。', 'Nothing is connected yet. When you are ready, press Connect again and select your sensor.') },
          { q: t('つながったのに、絵や数値が動かない', 'It is connected, but nothing moves'), a: t('このページでは「切断する」を押してから、つなぎ直してください。Sensor Dashboard の CORE は、設定が原因のことがあります。「DEVICE 1」で切断し、「SENSOR_VALUES」を選んでつなぎ直してください。「STEP_ANALYSIS」は歩容解析用の設定なので、手で傾ける確認には使いません。INSOLE は ACCELEROMETER と GYROSCOPE の両方を見て、どちらも動かなければつなぎ直してください。', 'On this page, press Disconnect and connect again. For CORE in Sensor Dashboard, the mode may be the cause: press DEVICE 1 to disconnect, choose SENSOR_VALUES and reconnect. STEP_ANALYSIS is for gait analysis, not for this tilt check. For INSOLE, watch both ACCELEROMETER and GYROSCOPE, and reconnect if neither moves.') },
          { q: t('途中で切れた／接続に失敗した', 'The connection dropped or failed'), a: t('通信が途切れたか、時間内に接続できなかった可能性があります。センサーを端末の近くに置き、電源・充電・Bluetooth を確かめてから「接続する」を押し直してください。Sensor Dashboard で「NOT CONNECTED」と出ているときは「DEVICE 1」から。接続中は STATUS 欄で電池の残りも確かめられます。', 'The link may have dropped or timed out. Keep the sensor close, check power, charge and Bluetooth, then press Connect again. In Sensor Dashboard, press DEVICE 1 if it says NOT CONNECTED. While connected, the STATUS panel shows the battery level.') },
          { q: t('左右が逆になる／向きが合わない', 'Left and right are swapped, or the direction looks wrong'), a: t('CORE の三角マークがつま先を向いているか確かめてください。片方ずつ動かして、Sensor Dashboard の「Left Foot」「Right Foot」を実際の足に合わせます。CORE には姿勢をリセットする「RESET ATTITUDE」もあります。<a href="#mount">装着のしかたを見る</a>', 'Check that CORE’s triangle points toward your toes. Move one sensor at a time and set Left Foot or Right Foot to match. CORE also has RESET ATTITUDE to reset its orientation. <a href="#mount">See how to wear it</a>') },
          { q: t('動きは見えるのに、歩数が増えない', 'I see movement, but no steps are counted'), a: t('この接続チェックでは歩数を数えません。CORE の「SENSOR_VALUES」は動きを確かめるための設定で、歩数は届きません。歩容を扱うサンプルでは、必要な取得モードと対応機種をそれぞれのページでご確認ください。INSOLE の歩容解析も、本体のファームウェアによって使える機能が異なります。', 'This check does not count steps. CORE’s SENSOR_VALUES mode is for checking movement and sends no step data. For gait examples, check each page for the mode and devices it needs. INSOLE gait features also depend on the sensor’s firmware.') },
          { q: t('Android で許可を求められた', 'Android asks for permission'), a: t('センサーに接続するための許可です。内容を確かめて、使う Bluetooth 機器へのアクセスを許可してください。表示や設定の場所は端末によって異なります。', 'This is the permission needed to connect. Read it and allow access to the Bluetooth sensor you want to use. Wording and settings vary by device.') },
          { q: t('会社や学校のパソコンで使えない', 'It does not work on a work or school computer'), a: t('管理者の設定で制限されていることがあります。Bluetooth と Web Bluetooth を使えるか、管理者に確かめてください。変えられない場合は、使用が認められている別の端末でお試しください。', 'An administrator may have restricted it. Ask whether Bluetooth and Web Bluetooth are allowed. If not, try another device you are allowed to use.') },
          { q: t('それでも解決しない', 'Still stuck?'), a: t('メニューの「不具合・要望」から、使ったページ、端末の種類、ブラウザ、試したことをお知らせください。Bluetooth のデバイス名やシリアル番号は必要ありません。', 'Use Feedback in the menu to tell us the page, your device type, the browser and what you tried. Bluetooth device names and serial numbers are not needed.') },
        ] },
        { type: 'table', head: [t('端末・ブラウザ', 'Device or browser'), t('接続に使うもの', 'What to use')], rows: [
          ['Windows / macOS', t('Chrome または Edge。Bluetooth をオンにしてください。', 'Chrome or Edge, with Bluetooth on.')],
          ['Android', t('Chrome または Edge。Bluetooth をオンにしてください。', 'Chrome or Edge, with Bluetooth on.')],
          ['iPhone / iPad', t('Bluefy をインストールし、その中でページを開きます。', 'Install Bluefy and open the page in it.')],
          ['Safari / Firefox', t('このガイドは読めますが、接続には上のブラウザを使ってください。', 'You can read this guide, but use one of the browsers above to connect.')],
        ], caption: t('公開ページは HTTPS で開いてください。Web Bluetooth は、Web ページから Bluetooth 機器に接続するためのブラウザの機能です。', 'Open the published page over HTTPS. Web Bluetooth is the browser feature that lets a web page connect to a Bluetooth device.') },
      ],
    },
    {
      id: 'learn', nav: t('ことば', 'Terms'), eyebrow: '05 / WORDS', title: t('よく出てくる、<br>ことば。', 'A few<br>useful words.'),
      blocks: [
        { type: 'faq', items: [
          { q: t('加速度・角速度', 'Acceleration and angular velocity'), a: t('加速度は、速さや向きの変わり方です。止まっていても重力の分が表れます。角速度は、回転の速さです。これらを測るセンサーを IMU と呼びます。', 'Acceleration is how speed or direction changes; at rest it still shows gravity. Angular velocity is how fast something rotates. A sensor that measures both is called an IMU.') },
          { q: t('歩容', 'Gait'), a: t('歩き方のことです。歩く速さや1歩にかかる時間などから、その人の歩き方の特徴をとらえます。', 'The way a person walks, described by features such as walking speed and the time each step takes.') },
          { q: t('SDK', 'SDK'), a: t('アプリや Web ページをつくるための道具です。ORPHE-CORE-INSOLE.js を使うと、センサーの値を自分のページで扱えます。<a href="develop/">コードから始める</a>', 'A toolkit for building apps and web pages. ORPHE-CORE-INSOLE.js lets your own page use sensor data. <a href="develop/">Start with code</a>') },
          { q: t('ファームウェア', 'Firmware'), a: t('センサー本体の中で動いているソフトウェアです。版によって使える機能が異なります。', 'The software running inside the sensor. Available features depend on its version.') },
        ] },
      ],
    },
    {
      id: 'care', nav: t('製品ガイド', 'Product guides'), eyebrow: '06 / PRODUCT GUIDE', title: t('電源・充電・お手入れは、<br>製品ガイドで。', 'Power, charging and care<br>are in the product guides.'),
      blocks: [
        { type: 'cards', columns: 2, items: [
          { title: t('ORPHE CORE 公式ガイド', 'Official ORPHE CORE guide'), body: t('電源の入れ方、充電、取り扱いの手順をご覧いただけます。', 'How to power on, charge and handle the sensor.'), href: coreGuide },
          { title: t('ORPHE INSOLE 製品ページ', 'ORPHE INSOLE product page'), body: t('サイズや充電、お手入れについては製品の案内をご確認ください。ご不明な点は製品窓口へお問い合わせください。', 'Sizing, charging and care are in the product instructions. Contact product support with any questions.'), href: insoleProduct },
        ] },
        { type: 'prose', html: t(`ORPHE CORE は IPX7 の防水仕様です。水に触れたあとのお手入れ、充電時の注意、保証については製品の案内をご確認ください。<a href="${coreProduct}">製品ページを見る</a>`, `ORPHE CORE is rated IPX7 for water resistance. See the product instructions for care after contact with water, charging precautions and the warranty. <a href="${coreProduct}">See the product page</a>`) },
      ],
    },
    {
      id: 'try', nav: t('次に進む', 'Next steps'), eyebrow: '07 / NEXT', title: t('動いたら、<br>次の体験へ。', 'It moves.<br>Now what?'),
      lead: t('接続チェックの画面で切断してから、次のページを開いてください。', 'Disconnect on the connection check before you open the next page.'),
      blocks: [
        { type: 'cards', columns: 3, items: [
          { eyebrow: 'PLAY', title: t('あそぶ', 'Play'), body: t('手元のセンサーで遊べるサンプルを探せます。必要な台数やつける場所は、それぞれのページでご確認ください。', 'Find examples that run on your sensor. Each page lists how many sensors it needs and where to wear them.'), href: `${examples}play/` },
          { eyebrow: 'UNDERSTAND', title: t('センサーを知る', 'Understand your sensor'), badge: t('CORE 1台 · 手で持つ', '1 CORE · handheld'), body: t('「はじめてのモーションセンサ」で「CORE をつなぐ」を押すと、手の動きと数値の関係を確かめられます。「デモで見る」は仮想のデータで動きます。', 'Open Motion Basics and press Connect CORE to see how hand movements map to numbers. Watch the demo runs on a virtual sensor.'), href: `${examples}motion-basics/` },
          { eyebrow: 'BUILD', title: t('つくる', 'Build'), body: t('センサーの値を使って、自分の作品をつくれます。数行のコードから始められます。', 'Use the sensor data in your own project, starting from a few lines of code.'), href: 'develop/' },
        ] },
        { type: 'prose', html: t(`INSOLE の圧力や2台の値を見比べるなら <a href="${examples}SENSOR-DASHBOARD/?slot0=insole&slot1=insole">Sensor Dashboard</a> へ。収録済みの動きを見るなら <a href="sample-data/">サンプルデータ</a> へどうぞ。`, `For INSOLE pressure or two sensors side by side, open <a href="${examples}SENSOR-DASHBOARD/?slot0=insole&slot1=insole">Sensor Dashboard</a>. To explore recorded movement, visit <a href="sample-data/">Sample data</a>.`) },
      ],
    },
  ],
};
