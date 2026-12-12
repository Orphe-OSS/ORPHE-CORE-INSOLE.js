const t = (ja, en) => ({ ja, en });

const examples = '/ORPHE-CORE-INSOLE.js-EXAMPLE/';
const coreProduct = 'https://orphe.io/core';
const insoleProduct = 'https://orphe.io/insole';
const coreGuide = 'https://orphe.notion.site/b2c0a2d925804cad85c98f2a8d637e44';

// An asymmetric forefoot and a narrower heel keep the silhouette legible at phone size.
const footOutline = 'M45 180C24 180 18 161 24 138C30 118 31 104 21 88C10 72 12 41 26 18C37 0 67-5 82 12C104 35 95 73 82 99C72 119 71 137 67 157C64 174 56 182 45 180Z';

// Keep illustrations self-contained so the content works at every page depth.
const drawing = (id, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 250" role="img" aria-labelledby="start-${id}-title" aria-describedby="start-${id}-desc" style="color:var(--ink,#f4f7ff);font-family:var(--body,system-ui,sans-serif)">
  <title id="start-${id}-title">${title}</title>
  <desc id="start-${id}-desc">${title}. 手順を示す模式図です。 / An instructional diagram, not a live reading.</desc>
  <rect width="360" height="250" rx="16" fill="var(--bg-2,#0a0f1f)"/>
  <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g>
</svg>`;

const figures = {
  need: {
    alt: t('靴にセンサーをつける、ブラウザでページを開く、足を動かして画面の変化を見る、の3つの手順です。最初は手で持っても試せます。', 'Fit the sensor, open a page in your browser, then move and watch the screen respond. You can also start with the sensor in your hand.'),
    inlineSvg: drawing('need', 'つける → ひらく → うごく / Fit → open → move', `
      <path d="M26 90h308M26 169h308" stroke="var(--line-2,rgba(255,255,255,.3))"/>
      <path d="M30 70 33 45l17 3 13-17 13 9 11 13 27 7 10 8-4 7H35Z"/>
      <path d="m62 45 11 8m-7-2 9-10"/>
      <rect x="55" y="29" width="24" height="16" rx="4" transform="rotate(35 67 37)" stroke="var(--cyan,#22e3ff)"/>
      <rect x="39" y="103" width="40" height="53" rx="7"/>
      <path d="M46 113h26m-26 9h26m-26 9h17M89 120h21m-5-5 5 5-5 5" stroke="var(--cyan,#22e3ff)"/>
      <rect x="31" y="195" width="25" height="34" rx="6" transform="rotate(-22 43 212)" stroke="var(--cyan,#22e3ff)"/>
      <path d="M30 185q17-10 31 2m-8-1 8 1-1-8" stroke="var(--lime,#b6ff3c)"/>
      <rect x="79" y="182" width="48" height="50" rx="6"/>
      <path d="m86 215 7-12 8 18 8-24 8 12" stroke="var(--lime,#b6ff3c)"/>
      <g fill="currentColor" stroke="none" font-size="17" font-weight="600">
        <text x="149" y="44">01  つける</text><text x="149" y="123">02  ひらく</text><text x="149" y="202">03  うごく</text>
      </g>
      <g fill="var(--soft,#c9d4ea)" stroke="none" font-size="14">
        <text x="149" y="67">FIT THE SENSOR</text><text x="149" y="146">OPEN IN A BROWSER</text><text x="149" y="225">MOVE AND WATCH</text>
      </g>`),
  },
  open: {
    alt: t('Sensor DashboardのDEVICE 1の下で、COREの場合はSENSOR_VALUESを選びます。その後、DEVICE 1を押します。', 'For CORE, choose SENSOR_VALUES below DEVICE 1 in Sensor Dashboard, then press DEVICE 1.'),
    inlineSvg: drawing('open', 'COREの接続設定 / CORE connection settings', `
      <rect x="26" y="24" width="308" height="202" rx="12"/>
      <rect x="43" y="68" width="274" height="43" rx="7" stroke="var(--cyan,#22e3ff)"/>
      <rect x="43" y="159" width="274" height="43" rx="7"/>
      <path d="m290 177 7 7 7-7"/>
      <g fill="currentColor" stroke="none" font-size="16">
        <text x="43" y="51">Sensor Dashboard</text><text x="59" y="95">DEVICE 1</text>
        <text x="59" y="143" fill="var(--soft,#c9d4ea)">NOT CONNECTED</text><text x="59" y="186">SENSOR_VALUES</text>
      </g>`),
  },
  chooser: {
    alt: t('ブラウザのBluetooth選択画面の模式図です。CR-またはINSで始まる自分のセンサーの行を選び、接続ボタンを押します。実際の配置や表記はブラウザで異なります。', 'A schematic browser Bluetooth chooser. Select your sensor, with a name such as CR-… or INS…, and press connect. The real layout and wording vary by browser.'),
    inlineSvg: drawing('chooser', '選択画面でセンサーを選びます / Select your sensor', `
      <rect x="24" y="22" width="312" height="206" rx="12"/>
      <path d="M24 67h312" stroke="var(--line-2,rgba(255,255,255,.3))"/>
      <rect x="41" y="84" width="278" height="45" rx="6" fill="var(--panel,rgba(255,255,255,.04))" stroke="var(--cyan,#22e3ff)"/>
      <rect x="217" y="168" width="102" height="42" rx="7" fill="var(--lime,#b6ff3c)" stroke="none"/>
      <g fill="currentColor" stroke="none" font-size="16">
        <text x="42" y="50">Bluetooth</text><text x="56" y="112">CR-…  /  INS…</text>
        <text x="56" y="195" fill="var(--soft,#c9d4ea)">Cancel</text><text x="234" y="195" fill="var(--bg,#04060f)">Connect</text>
      </g>`),
  },
  moving: {
    alt: t('手元のセンサーを傾けると、画面の靴と数値が変化します。波形は説明用のイメージです。', 'Tilt the sensor and watch the shoe and readings change. The trace is illustrative, not recorded data.'),
    inlineSvg: drawing('moving', 'うごかすと表示が変わる / Move and watch', `
      <g transform="rotate(-24 76 120)"><rect x="52" y="78" width="48" height="82" rx="12"/><path d="m69 96 7-11 7 11Z" stroke="var(--cyan,#22e3ff)"/></g>
      <path d="M30 76c13-35 50-44 76-18m-14-2 14 2-1-14M43 176c23 24 57 12 69-12m0 14v-14h-14" stroke="var(--cyan,#22e3ff)"/>
      <path d="M128 119h25m-7-7 7 7-7 7"/>
      <rect x="169" y="36" width="171" height="176" rx="9"/>
      <path d="M186 113h138M186 190h138" stroke="var(--line-2,rgba(255,255,255,.3))"/>
      <path d="m199 99 13-29 26 8 12 14 44-7 14 11-2 8-106 7Z" stroke="var(--lime,#b6ff3c)"/>
      <path d="M187 164h18l10-14 13 30 15-49 14 34h17l9-14 13 19 12-6h16" stroke="var(--cyan,#22e3ff)"/>
      <g fill="currentColor" stroke="none" font-family="var(--body,system-ui,sans-serif)" font-size="14"><text x="36" y="222">MOVE</text><text x="189" y="59">SENSOR VALUES</text></g>`),
  },
  shoeTop: {
    alt: t('上から見た靴。足の甲に固定したORPHE COREの三角マークが、つま先を向いています。', 'Top view: ORPHE CORE sits on the instep with its triangle pointing toward the toe.'),
    inlineSvg: drawing('shoe-top', '靴を上から見る / Shoe from above', `
      <path d="M155 227c-29-4-42-25-38-60l-4-49c-3-50 10-94 50-99 41-5 66 28 62 70-2 29-14 57-15 88-1 38-22 55-55 50Z"/>
      <path d="M134 91h68m-72 15 69 16m-70 0 65-16m-65 31 62 15m-60 0 62-15m-61 32h54" stroke="var(--line-2,rgba(255,255,255,.3))"/>
      <rect x="136" y="101" width="64" height="65" rx="9" stroke="var(--cyan,#22e3ff)"/>
      <rect x="144" y="87" width="48" height="83" rx="12" fill="var(--bg-2,#0a0f1f)" stroke="var(--cyan,#22e3ff)"/>
      <path d="m161 109 7-12 7 12Z" stroke="var(--lime,#b6ff3c)"/>
      <path d="M168 77V48m-7 8 7-8 7 8" stroke="var(--lime,#b6ff3c)"/>
      <path d="M201 123h42m-45 30h45"/>
      <g fill="currentColor" stroke="none" font-family="var(--body,system-ui,sans-serif)" font-size="14"><text x="244" y="127">CORE</text><text x="244" y="157">MOUNT</text><text x="31" y="40">TOE</text><text x="31" y="225">HEEL</text></g>`),
  },
  shoeSide: {
    alt: t('横から見た靴。シューレースマウントは靴ひもに通し、ORPHE COREを足の甲の上に固定します。', 'Side view: thread the shoelaces through the mount to hold ORPHE CORE on the instep.'),
    inlineSvg: drawing('shoe-side', '靴を横から見る / Shoe from the side', `
      <path d="M38 179 42 124c22 9 43 8 65-1l27-37 28 9 31 42 48 21 69 11c17 3 22 12 13 22l-9 6H48c-10 0-14-8-10-18Z"/>
      <path d="M38 182h286M49 197v9h266v-9"/>
      <path d="m163 120 25-13m-17 26 27-12m-14 23 25-13" stroke="var(--cyan,#22e3ff)"/>
      <g transform="rotate(43 174 103)"><rect x="135" y="93" width="78" height="21" rx="5" stroke="var(--cyan,#22e3ff)"/><rect x="144" y="76" width="61" height="25" rx="7" fill="var(--bg-2,#0a0f1f)"/><path d="m190 83 8 5-8 5" stroke="var(--lime,#b6ff3c)"/></g>
      <path d="M150 74V45H66M191 118h59V81"/>
      <g fill="currentColor" stroke="none" font-family="var(--body,system-ui,sans-serif)" font-size="14"><text x="41" y="36">CORE</text><text x="227" y="70">LACES</text><text x="274" y="231">TOE</text></g>`),
  },
  hand: {
    alt: t('手のひらでORPHE COREを支え、指を添えて持っています。手元で小さく傾けて動きを確かめます。', 'Support ORPHE CORE in your palm with your fingers around it, then tilt it gently.'),
    inlineSvg: drawing('hand', '手で持つ / Hold in your hand', `
      <path d="M124 227v-26c-27-9-44-22-54-41L47 121c-7-13 7-25 17-13l28 28-22-65c-5-15 13-22 19-7l23 53-13-73c-3-16 17-19 20-4l14 69 1-76c0-17 20-17 20 0l1 73 12-58c3-15 22-10 19 5l-5 67 20-22c10-11 24 1 16 14l-25 43-12 48v24"/>
      <rect x="108" y="101" width="60" height="88" rx="14" fill="var(--bg-2,#0a0f1f)" stroke="var(--cyan,#22e3ff)"/>
      <path d="m129 123 9-13 9 13Z" stroke="var(--cyan,#22e3ff)"/>
      <path d="M229 86c33 7 51 34 39 64m0-14v14l14-5" stroke="var(--lime,#b6ff3c)"/>
      <path d="M252 183h63"/><g fill="currentColor" stroke="none" font-family="var(--body,system-ui,sans-serif)" font-size="14"><text x="246" y="206">TILT</text></g>`),
  },
  insole: {
    alt: t('靴の中に足型のORPHE INSOLEを入れる位置のイメージです。具体的な装着手順は製品の案内を確認します。', 'A schematic showing an ORPHE INSOLE inside a shoe. Follow the product instructions for fitting.'),
    inlineSvg: drawing('insole', '靴の中のINSOLE / INSOLE inside the shoe', `
      <path d="${footOutline}" transform="translate(57 10) rotate(20 28 50) scale(.6)" vector-effect="non-scaling-stroke" stroke="var(--cyan,#22e3ff)"/>
      <path d="m132 93 34 35m-14-1 14 1-1-14" stroke="var(--lime,#b6ff3c)" stroke-dasharray="5 6"/>
      <path d="M91 217c-20-16-13-44 11-65 28-25 45-38 72-78 17-26 56-39 86-23 37 20 43 61 10 89-30 25-56 34-82 59-38 36-72 39-97 18Z"/>
      <path d="M107 205c-12-9-7-28 8-42l38-35c25-22 30-42 53-55 21-12 48-10 62 7 17 21 7 41-13 57-26 21-54 33-77 56-25 24-52 29-71 12Z" stroke="var(--lime,#b6ff3c)"/>
      <path d="M205 169h106"/>
      <g fill="currentColor" stroke="none" font-family="var(--body,system-ui,sans-serif)" font-size="14"><text x="148" y="35">INSOLE</text><text x="270" y="191">SHOE</text></g>`),
  },
  axes: {
    alt: t('足の向きはYがつま先側、Xが右、Zが上です。図の矢印は各軸のプラス方向です。', 'The positive axes point toward the toe (Y), to the right (X), and upward (Z).'),
    inlineSvg: drawing('axes', '足の3つの軸 / Three axes of the foot', `
      <path d="${footOutline}" transform="translate(167 137) rotate(49) scale(.9 1.2) translate(-50 -90)" vector-effect="non-scaling-stroke"/>
      <path d="M98 190 218 99" stroke="var(--line-2,rgba(255,255,255,.3))" stroke-dasharray="5 6"/>
      <circle cx="158" cy="146" r="5" fill="currentColor"/>
      <path d="M158 146 279 49m-14 2 14-2-4 14" stroke="var(--lime,#b6ff3c)"/>
      <path d="M158 146 300 208m-8-12 8 12-15 2" stroke="var(--cyan,#22e3ff)"/>
      <path d="M158 146V29m-7 10 7-10 7 10" stroke="var(--pink,#ff6b8f)"/>
      <g fill="currentColor" stroke="none" font-family="var(--body,system-ui,sans-serif)" font-size="17" font-weight="700"><text x="292" y="50">Y</text><text x="312" y="218">X</text><text x="171" y="35">Z</text></g>
      <g fill="currentColor" stroke="none" font-family="var(--body,system-ui,sans-serif)" font-size="12"><text x="286" y="71">TOE</text><text x="50" y="240">HEEL</text></g>`),
  },
};

// Match the numbered locations in README.md:213–224 and the two manual images.
// Positions are diagrammatic; highlighting 4/5 preserves the revision distinction.
const pressureFigure = (revision, points) => ({
  alt: t(`${revision}の圧力センサー6か所。番号4と5の位置がもう一方の版と異なります。`, `Six pressure locations on ${revision}. Locations 4 and 5 differ from the other revision.`),
  inlineSvg: drawing(`pressure-${revision.replace('.', '-')}`, `${revision} / 6か所の圧力 / Six pressure locations`, `
    <path d="M168 229c-26 0-40-15-39-42l-7-66c-6-42 3-81 31-96 21-12 44-6 52 18 8 25 4 57-3 88l-2 53c3 30-6 45-32 45Z" stroke="var(--cyan,#22e3ff)"/>
    ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="11" fill="${i===3||i===4?'var(--lime,#b6ff3c)':'var(--ink,#f4f7ff)'}" stroke="none"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="var(--bg,#04060f)" stroke="none" font-size="14" font-weight="700">${i+1}</text>`).join('')}
    <g fill="currentColor" stroke="none" font-size="15"><text x="23" y="42">${revision}</text><text x="234" y="64">つま先 / TOE</text><text x="234" y="216">かかと / HEEL</text></g>`),
});
figures.pressureOld = pressureFigure('INSL1.0', [[186,58],[185,98],[148,71],[162,112],[136,127],[167,203]]);
figures.pressureNew = pressureFigure('INSL1.1', [[186,58],[185,98],[148,71],[136,121],[144,161],[167,203]]);
figures.sides = {
  alt: t('左のセンサーだけを動かしてLeft Footの表示を確認し、右のセンサーだけを動かしてRight Footの表示を確認します。', 'Move only the left sensor and check Left Foot, then move only the right sensor and check Right Foot.'),
  inlineSvg: drawing('sides', '片方ずつ動かして左右を確認 / Check one side at a time', `
    <rect x="42" y="42" width="69" height="102" rx="22" stroke="var(--cyan,#22e3ff)"/>
    <rect x="249" y="42" width="69" height="102" rx="22" stroke="var(--cyan,#22e3ff)"/>
    <path d="M76 157v25m-6-7 6 7 6-7M284 157v25m-6-7 6 7 6-7" stroke="var(--lime,#b6ff3c)"/>
    <rect x="22" y="188" width="130" height="42" rx="7"/><rect x="208" y="188" width="130" height="42" rx="7"/>
    <g fill="currentColor" stroke="none" font-size="16" text-anchor="middle"><text x="76" y="99">左 / L</text><text x="284" y="99">右 / R</text><text x="87" y="215">Left Foot</text><text x="273" y="215">Right Foot</text></g>`),
};

export default {
  id: 'start', path: 'start/',
  title: t('はじめる | ORPHE CORE・ORPHE INSOLE', 'Get started | ORPHE CORE & ORPHE INSOLE'),
  description: t('センサーを1台接続し、動きが画面に届くところまで進めます。iPhoneの準備、接続、装着、困ったときの対処を案内します。', 'Connect one sensor and see its movement on screen. Get help with iPhone setup, connection, fitting and common problems.'),
  hero: {
    eyebrow: 'GET STARTED',
    title: t('接続して、<br>動かします。', 'Connect it.<br>See it move.'),
    lead: t('まずはセンサー1台と、スマートフォンかパソコンを用意します。コードを書く必要はありません。<br><strong>iPhone・iPadでは、先にBluefyをインストールし、このページをBluefyで開きます。</strong>', 'Start with one sensor and a phone or computer. No code needed.<br><strong>On iPhone or iPad, first install Bluefy and open this page in Bluefy.</strong>'),
    actions: [
      { label: t('接続をはじめる', 'Start connecting'), href: '#connect', kind: 'primary', event: 'start-connect' },
      { label: t('困ったとき', 'Find help'), href: '#help', kind: 'ghost', event: 'start-help' },
    ],
    figure: figures.need,
  },
  toc: true,
  sections: [
    {
      id: 'connect', nav: t('接続する', 'Connect'), eyebrow: '01 / CONNECT', title: t('まずは、動きを見ます。', 'Watch your first movement.'),
      lead: t('準備ができたら、3分を目安に1台の接続を試します。手元で傾けて、傾きの絵や数値が変われば成功です。', 'Once you are ready, allow about three minutes to try one sensor. Gently tilt it: a changing picture or reading shows that your movement is reaching the page.'),
      blocks: [
        { type: 'checklist', id: 'start-ready', items: [
          { id: 'start-ready-device', label: t('使うセンサーを1台、手元に置きます', 'Keep one sensor beside you'), hint: t('充電と電源の入れ方は製品の案内で確認します。', 'Follow the product guide to charge and turn on your sensor.') },
          { id: 'start-ready-browser', label: t('接続できるブラウザで開きます', 'Open a browser that can connect'), hint: t('パソコン・AndroidはChromeかEdge、iPhone・iPadはBluefyです。', 'Use Chrome or Edge on a computer or Android, or Bluefy on iPhone or iPad.') },
          { id: 'start-ready-bluetooth', label: t('スマートフォン・パソコンのBluetoothをオンにします', 'Turn on Bluetooth on your phone or computer') },
        ] },
        { type: 'prose', html: t(`電源や充電で迷ったら、<a href="${coreGuide}">ORPHE COREの公式ガイド</a>を確認します。ORPHE INSOLEは製品の案内と<a href="${insoleProduct}">製品ページ</a>を確認してください。`, `For power and charging, use the <a href="${coreGuide}">official ORPHE CORE guide</a>. For ORPHE INSOLE, check the product instructions and its <a href="${insoleProduct}">product page</a>.`) },
        { type: 'prose', html: t('<strong>①機器を選ぶ → ②接続する → ③ゆっくり傾ける</strong>。下の欄でORPHE COREかORPHE INSOLEを選びます。', '<strong>1. Choose your sensor → 2. Connect → 3. Tilt gently.</strong> Select ORPHE CORE or ORPHE INSOLE below.') },
        { type: 'custom', id: 'start-sensor-check' },
        { type: 'steps', items: [
          { title: t('「接続する」を押します', 'Press Connect'), body: t('ブラウザの選択画面で、COREなら「CR-」、INSOLEなら「INS」で始まる名前が目印です。使うセンサーを選び、選択画面の接続ボタンを押します。', 'In the browser chooser, look for a name beginning with CR- for CORE or INS for INSOLE. Select your sensor and press the chooser’s connect button.'), figure: figures.chooser, note: t('図は模式図です。実際の名前やボタンの表記・配置は機器やブラウザで異なります。', 'The chooser is a schematic. Actual names, labels and layout vary by device and browser.') },
          { title: t('ゆっくり傾けます', 'Tilt the sensor gently'), body: t('上の欄に動きが届くと、傾きの絵と加速度のX・Y・Zが変わります。静止していても、重力が含まれるので0にはなりません。数字だけでも動きの変化を確認できます。', 'When readings arrive, the tilt picture and acceleration values X, Y and Z change above. Readings include gravity, so they are not zero at rest. You can also check movement from the numbers alone.') },
        ] },
        { type: 'checklist', id: 'start-connected', items: [
          { id: 'start-connected-motion', label: t('動かすと絵や数値が変わりました', 'The picture or readings change when I move the sensor') },
        ] },
        { type: 'callout', tone: 'tip', title: t('動きが見えたら、成功です。', 'A response means it is working.'), body: t('「切断する」を押したら、次の体験へ進めます。この欄は1台ずつ試します。2台の左右や圧力を一緒に見るには、下のSensor Dashboardを使います。', 'Press Disconnect before moving on. This check handles one sensor at a time. Use Sensor Dashboard below to view two sensors or pressure readings together.') },
        { type: 'details', summary: t('別の画面で試す・2台を接続する', 'Try another page or connect two sensors'), blocks: [
        { type: 'tabs', id: 'start-connect-device', tabs: [
          { id: 'start-connect-core', label: t('ORPHE CORE', 'ORPHE CORE'), blocks: [
            { type: 'cta', title: t('COREを接続します', 'Connect your CORE'), body: t('Sensor Dashboardを開きます。接続前に「STEP_ANALYSIS」を「SENSOR_VALUES」へ変えます。手の動きを見るための設定です。', 'Open Sensor Dashboard. Before connecting, change STEP_ANALYSIS to SENSOR_VALUES to receive the readings for this motion check.'), actions: [{ label: t('COREのチェック画面を開く', 'Open CORE check'), href: `${examples}SENSOR-DASHBOARD/?slot0=core&slot1=core`, kind: 'primary', event: 'start-check-core' }] },
          ] },
          { id: 'start-connect-insole', label: t('ORPHE INSOLE', 'ORPHE INSOLE'), blocks: [
            { type: 'cta', title: t('INSOLEを1台ずつ接続します', 'Connect one INSOLE at a time'), body: t('Sensor Dashboardを開きます。このリンクでは2つの接続欄ともORPHE INSOLEを選択済みです。まず1台で動きを確かめます。', 'Open Sensor Dashboard with both connection slots set to ORPHE INSOLE. Check movement with one insole first.'), actions: [{ label: t('INSOLEのチェック画面を開く', 'Open INSOLE check'), href: `${examples}SENSOR-DASHBOARD/?slot0=insole&slot1=insole`, kind: 'primary', event: 'start-check-insole' }] },
          ] },
        ] },
        { type: 'steps', items: [
          { title: t('「DEVICE 1」を押します', 'Press DEVICE 1'), body: t('COREは「SENSOR_VALUES」を選んでから押します。INSOLEではその切り替えは不要です。ブラウザのBluetooth選択画面が開きます。', 'For CORE, select SENSOR_VALUES first. INSOLE needs no mode change here. Press DEVICE 1 to open the browser’s Bluetooth chooser.'), figure: figures.open },
          { title: t('自分のセンサーを選びます', 'Select your sensor'), body: t('COREは「CR-」、INSOLEは「INS」で始まる名前が目印です。使う機器の行を選び、選択画面の接続ボタンを押します。', 'Look for a name beginning with CR- for CORE or INS for INSOLE. Select the row for your sensor, then press the chooser’s connect button.'), figure: figures.chooser, note: t('図は操作の模式図です。名前やボタンの表記・配置は機器やブラウザで異なります。', 'This is a schematic. Names, labels and layout vary by device and browser.') },
          { title: t('ゆっくり傾けます', 'Tilt it gently'), body: t('「CONNECTED」と表示されたら、手元のセンサーをゆっくり傾けます。画面の靴や、ACCELEROMETER（加速度）・GYROSCOPE（回転の速さ）の数値が変わるか見ます。', 'When Connected appears, gently tilt the sensor. Watch the shoe and the ACCELEROMETER (acceleration) or GYROSCOPE (rotation speed) readings change.'), figure: figures.moving },
        ] },
        { type: 'callout', tone: 'tip', title: t('できました。次の体験へ進めます。', 'You are ready for the next activity.'), body: t('次のページへ移る前に、接続中のボタン（DEVICE 1 / DEVICE 2）をもう一度押して切断します。2台目を試すときは「DEVICE 2」を押し、もう一方を選びます。片方ずつ動かして左右を確認します。', 'Before switching pages, press each connected button (DEVICE 1 / DEVICE 2) again to disconnect. To check a second sensor, press DEVICE 2 and select the other one. Move them one at a time to check left and right.') },
        ] },
      ],
    },
    {
      id: 'mount', nav: t('装着する', 'Fit'), eyebrow: '02 / FIT', title: t('足につけるときは。', 'Ready to wear it?'),
      lead: t('接続の確認は手元でもできます。足の動きを見る体験では、装着する向きと画面の左右を合わせます。', 'You can check the connection with the sensor in your hand. For activities using your feet, match the sensor’s orientation and the on-screen side.'),
      blocks: [
        { type: 'tabs', id: 'start-fit-device', tabs: [
          { id: 'start-fit-core', label: t('ORPHE CORE', 'ORPHE CORE'), blocks: [
            { type: 'steps', items: [
              { title: t('三角をつま先へ向けます', 'Point the triangle toward the toes'), body: t('CORE 2.0 / 3.0を靴ひもにつけるときは、シューレースマウント（靴ひも用の固定具）を使います。平らな面の三角マークをつま先側へ向けます。', 'For CORE 2.0 or 3.0, use the shoelace mount. Point the triangle on the flat face toward your toes.'), figure: figures.shoeTop },
              { title: t('靴ひもで固定します', 'Secure the mount with the laces'), body: t('本体をマウントの溝に、カチッと音がするまで押し込みます。左右の靴ひもを裏側の穴に通し、足の甲で横向きにならないよう固定します。', 'Press CORE into the mount’s groove until it clicks. Thread the laces through the holes on the back and secure it on the instep without letting it turn sideways.'), figure: figures.shoeSide },
            ] },
            { type: 'figure', ...figures.hand, caption: t('手で使う体験では、COREを手のひらで支え、指を添えて持ちます。最初は小さく傾けて確かめます。', 'For handheld activities, support CORE in your palm and hold it with your fingers. Start with gentle tilts.') },
          ] },
          { id: 'start-fit-insole', label: t('ORPHE INSOLE', 'ORPHE INSOLE'), blocks: [
            { type: 'figure', ...figures.insole, caption: t('ORPHE INSOLEは靴の中で使います。図は装着位置のイメージです。', 'ORPHE INSOLE goes inside the shoe. This diagram shows the intended position.') },
            { type: 'prose', html: t(`サイズや元の中敷きとの組み合わせは、製品の案内で確認してください。<a href="${insoleProduct}">ORPHE INSOLEの製品ページへ</a>。`, `Check your product instructions for sizing and use with your existing insoles. <a href="${insoleProduct}">See the ORPHE INSOLE product page</a>.`) },
          ] },
        ] },
        { type: 'figure', ...figures.sides, caption: t('Sensor Dashboardの「Left Foot」は左足、「Right Foot」は右足です。片方ずつ動かして確認し、違う欄が動いたら選び直します。', 'In Sensor Dashboard, Left Foot and Right Foot select the displayed side. Move one sensor at a time and change the selection if the wrong side responds.') },
        { type: 'faq', items: [{ q: t('左右は自動で決まりますか？', 'How are left and right assigned?'), a: t('Sensor DashboardではCOREのDEVICE 1が左、DEVICE 2が右です。INSOLEは本体の装着位置情報で決めます。「Left Foot」「Right Foot」を自分で選ぶと、その選択が優先されます。', 'Sensor Dashboard initially assigns CORE DEVICE 1 to the left and DEVICE 2 to the right. INSOLE uses its mount information. Choosing Left Foot or Right Foot manually overrides that assignment.') }] },
      ],
    },
    {
      id: 'axes', nav: t('向きと圧力', 'Axes & pressure'), eyebrow: '03 / ORIENTATION', title: t('向きと圧力を見ます。', 'Explore direction and pressure.'),
      lead: t('動きが見えたら、1方向ずつゆっくり動かします。どの数値が変わるか確かめます。', 'Once you see a response, move slowly in one direction at a time and notice which readings change.'),
      blocks: [
        { type: 'figure', ...figures.axes, caption: t('Yはつま先側、Xは右、Zは上です。矢印はプラス方向です。COREの三角マークはYのプラス方向を示します。正しい向きで装着したときの目安です。', 'Positive Y points toward the toes, X to the right, and Z upward. CORE’s triangle points along positive Y. This assumes the sensor is fitted in the correct orientation.') },
        { type: 'details', summary: t('軸の名前とINSOLEの圧力位置を確認する', 'Axis names and INSOLE pressure locations'), blocks: [
        { type: 'table', head: [t('画面の名前', 'Reading'), t('このSDKで表す回転', 'Rotation in this SDK')], rows: [
          ['roll', t('X軸まわり。つま先を上げ下げする方向です。', 'Around X: lifting and lowering the toes.')],
          ['pitch', t('Y軸まわり。足を内側・外側に傾ける方向です。', 'Around Y: tilting the foot inward or outward.')],
          ['yaw', t('Z軸まわり。つま先を左右へ向ける方向です。', 'Around Z: turning the toes left or right.')],
        ], caption: t('この3つをオイラー角と呼び、姿勢を表します。', 'These three rotations are called Euler angles and describe orientation.') },
        { type: 'callout', tone: 'info', title: t('表示の向きはページで異なります', 'Pages can display axes differently'), body: t('Sensor Dashboardの数値はPITCH・ROLL・YAWの順です。上の表とは並びが違うので、名前を確かめます。', 'Sensor Dashboard lists PITCH, ROLL and YAW in that order. This differs from the table above, so check the labels.') },
        { type: 'tabs', id: 'start-pressure', tabs: [
          { id: 'start-pressure-new', label: t('INSOLE：INSL1.1', 'INSOLE: INSL1.1'), blocks: [
            { type: 'figure', ...figures.pressureNew, caption: t('6か所の圧力です。①つま先内側、②母趾球（親指の付け根）、③つま先外側、④小趾球（小指の付け根）、⑤土踏まず外側、⑥かかと。図は位置の目安です。', 'Six pressure locations: 1 inner toe, 2 ball below the big toe, 3 outer toe, 4 ball below the little toe, 5 outer arch, 6 heel. Positions are schematic.') },
          ] },
          { id: 'start-pressure-old', label: t('INSOLE：INSL1.0', 'INSOLE: INSL1.0'), blocks: [
            { type: 'figure', ...figures.pressureOld, caption: t('①②③⑥は同じ並びです。④は中足部中央、⑤は中足部外側にあります。図は位置の目安です。', 'Locations 1, 2, 3 and 6 follow the same arrangement. Here, 4 is the middle of the midfoot and 5 is the outer midfoot. Positions are schematic.') },
          ] },
        ] },
        { type: 'prose', html: t('INSOLEは製品の版によって④⑤の位置が異なります。使う機器の案内と照らし合わせてください。圧力の単位やデータの扱い方は<a href="develop/">つくる</a>で説明します。', 'Locations 4 and 5 differ between INSOLE revisions. Compare the diagram with your product information. See <a href="develop/">Build</a> for pressure units and using the data.') },
        ] },
      ],
    },
    {
      id: 'help', nav: t('困ったとき', 'Help'), eyebrow: '04 / HELP', title: t('困ったときは。', 'Find the next thing to try.'),
      lead: t('画面に近い状態を選んでください。接続と、動きのデータが届くことを分けて確かめます。', 'Choose the situation that matches your screen. A Bluetooth connection and incoming motion data are two separate checks.'),
      blocks: [
        { type: 'faq', items: [
          { q: t('選択画面にセンサーが出ません。', 'My sensor is missing from the chooser.'), a: t('電源・充電、端末のBluetooth、選んだ機器の種類を確認します。COREを選んでいると、INSOLEは候補に出ない場合があります。別のアプリやタブで接続中なら、そこで切断してから、このページの「接続する」を押し直します。', 'Check power, charge, Bluetooth and the selected sensor type. Selecting CORE can exclude INSOLE from the chooser. If another app or tab is connected, disconnect there before pressing Connect on this page again.') },
          { q: t('Safariで開いた／Web Bluetoothが使えません。', 'I opened Safari, or Web Bluetooth is unavailable.'), a: t('このブラウザには、センサーへ接続する機能がありません。iPhone・iPadはBluefyをインストールし、このページのURLをBluefyで開き直します。パソコン・AndroidはChromeかEdgeで公開ページを開きます。', 'This browser cannot connect to the sensor. On iPhone or iPad, install Bluefy and reopen this page’s URL in Bluefy. On a computer or Android, open the published page in Chrome or Edge.') },
          { q: t('選択をキャンセルしました。', 'I cancelled the chooser.'), a: t('キャンセルした時点では接続していません。準備ができたら、このページの「接続する」をもう一度押し、使うセンサーを選びます。', 'Cancelling leaves the sensor disconnected. When you are ready, press Connect on this page again and choose your sensor.') },
          { q: t('接続したのに、絵や数値が動きません。', 'It connects, but nothing moves.'), a: t('このページでは「切断する」から接続し直します。Sensor DashboardのCOREは設定が原因の場合もあります。「DEVICE 1」で切断し、「SENSOR_VALUES」を選んで接続し直します。「STEP_ANALYSIS」は歩容用の設定なので、手で傾ける確認には使いません。INSOLEはACCELEROMETERとGYROSCOPEも確認し、どちらも変わらなければ接続し直します。', 'On this page, press Disconnect and reconnect. For CORE in Sensor Dashboard, the selected mode may be the cause. Press DEVICE 1 to disconnect, choose SENSOR_VALUES, then reconnect. STEP_ANALYSIS is for gait data, so it is not the mode for this tilt check. For INSOLE, also check ACCELEROMETER and GYROSCOPE; reconnect if neither updates.') },
          { q: t('接続が途中で切れました／接続に失敗しました。', 'The connection dropped or failed.'), a: t('通信が途切れたり、接続が時間内に終わらなかった可能性があります。端末の近くで電源・充電・Bluetoothを確認し、このページの「接続する」で再試行します。Sensor Dashboardでは「NOT CONNECTED」なら「DEVICE 1」で再試行します。充電状態は接続中のSTATUS欄でも確認できます。', 'The link may have dropped or the connection may have timed out. Keep the sensor near your phone or computer, check power, charge and Bluetooth, then retry with Connect on this page. In Sensor Dashboard, press DEVICE 1 if it says NOT CONNECTED. Its STATUS panel shows battery information while connected.') },
          { q: t('2台の左右が逆です／向きが合いません。', 'Left and right are swapped, or the orientation looks wrong.'), a: t('COREの三角マークがつま先を向いているか確認します。片方ずつ動かし、Sensor Dashboardの「Left Foot」「Right Foot」を実際の足に合わせます。COREには「RESET ATTITUDE」という姿勢リセットもあります。<a href="#mount">装着の図を見る</a>。', 'Check that CORE’s triangle points toward the toes. Move one sensor at a time and set Left Foot or Right Foot to match. Sensor Dashboard also has Reset Attitude for CORE. <a href="#mount">See the fitting guide</a>.') },
          { q: t('動きは見えますが、歩数が増えません。', 'I see movement, but no steps.'), a: t('この接続チェックでは歩数を計測しません。COREの「SENSOR_VALUES」は動きの確認用で、歩数を受け取らない設定です。歩容を扱うサンプルでは、対応する計測方法と機器を確認してください。INSOLEの歩容解析も、本体内のソフトウェアにより使える機能が異なります。', 'This check does not measure steps. CORE does not send step counts in SENSOR_VALUES mode. For gait examples, check the required measurement mode and supported device. INSOLE gait features also depend on the software inside the sensor.') },
          { q: t('Androidで許可を求められました。', 'Android asks for permission.'), a: t('接続に必要な機器へのアクセスを求めています。表示内容を確認し、使うBluetooth機器へのアクセスを許可します。表記や設定の場所は端末によって異なります。', 'The browser is asking for access needed to connect. Read the prompt and allow access to the Bluetooth sensor you want to use. Labels and settings vary by device.') },
          { q: t('会社や学校のパソコンで使えません。', 'I cannot connect on a work or school computer.'), a: t('管理設定で制限されている場合があります。管理者にBluetoothとWeb Bluetoothの利用可否を確認します。変更できない場合は、利用が認められた別の端末で試します。', 'An administrator may have restricted access. Ask whether Bluetooth and Web Bluetooth are allowed. If the setting cannot be changed, use another approved device.') },
          { q: t('まだ解決しません。', 'I still need help.'), a: t('「不具合・要望」から、使ったページ、端末の種類、ブラウザ、試した操作を伝えてください。Bluetoothのデバイス名やシリアル番号は不要です。', 'Use Feedback to report the page, device type, browser and steps you tried. Bluetooth device names and serial numbers are not needed.') },
        ] },
        { type: 'table', head: [t('使う端末・ブラウザ', 'Your device or browser'), t('接続するための準備', 'What to use')], rows: [
          ['Windows / macOS', t('ChromeまたはEdgeで、Bluetoothをオンにします。', 'Chrome or Edge, with Bluetooth enabled.')],
          ['Android', t('ChromeまたはEdgeで、Bluetoothをオンにします。', 'Chrome or Edge, with Bluetooth enabled.')],
          ['iPhone / iPad', t('Bluefyをインストールし、その中でページを開きます。', 'Install Bluefy and open the page inside it.')],
          ['Safari / Firefox', t('案内は読めます。センサーの接続には上記のブラウザを使います。', 'You can read this guide here. Use one of the browsers above to connect.')],
        ], caption: t('自分の端末で接続できますか？ 公開ページはHTTPSで開きます。Web Bluetoothは、ページからBluetooth機器へ接続する機能です。', 'Can your device connect? Open the published page over HTTPS. Web Bluetooth is the browser feature that connects a web page to a Bluetooth sensor.') },
      ],
    },
    {
      id: 'learn', nav: t('ことば', 'Terms'), eyebrow: '05 / WORDS', title: t('ことばを確認します。', 'A few useful terms.'),
      blocks: [
        { type: 'faq', items: [
          { q: t('加速度・角速度とは？', 'What are acceleration and angular velocity?'), a: t('加速度は、速さや動く向きの変化です。静止していても重力が現れます。角速度は回転の速さです。IMUは、このような動きを測るセンサーの呼び名です。', 'Acceleration describes changes in speed or direction; these sensors also detect gravity at rest. Angular velocity is rotation speed. An IMU is a sensor that measures these kinds of motion.') },
          { q: t('歩容とは？', 'What is gait?'), a: t('歩き方のことです。歩く速さや1歩の時間などから、動きの特徴を見ます。', 'The way a person walks, described through features such as walking speed and step timing.') },
          { q: t('SDKとは？', 'What is an SDK?'), a: t('アプリやWebページをつくるための道具です。ORPHE-CORE-INSOLE.jsを使うと、センサーの値を自分のページで扱えます。<a href="develop/">コードから始める</a>。', 'A toolkit for building apps and web pages. ORPHE-CORE-INSOLE.js lets your page use sensor readings. <a href="develop/">Start with code</a>.') },
          { q: t('ファームウェアとは？', 'What is firmware?'), a: t('センサー本体の中で動くソフトウェアです。使える機能は版によって異なります。', 'Software running inside the sensor. Available features can differ between versions.') },
        ] },
      ],
    },
    {
      id: 'care', nav: t('製品ガイド', 'Product guides'), eyebrow: '06 / PRODUCT GUIDE', title: t('製品ガイドを開きます。', 'Power, charging and care.'),
      blocks: [
        { type: 'cards', columns: 2, items: [
          { title: t('ORPHE COREの公式ガイド', 'Official ORPHE CORE guide'), body: t('電源や充電、取り扱いの手順を確認します。', 'Check the instructions for power, charging and handling.'), href: coreGuide },
          { title: t('ORPHE INSOLEの製品ページ', 'ORPHE INSOLE product page'), body: t('サイズ、充電、手入れは製品の案内で確認します。不明な点は製品窓口へお問い合わせください。', 'Check your product instructions for sizing, charging and care. Contact product support if anything is unclear.'), href: insoleProduct },
        ] },
        { type: 'prose', html: t(`ORPHE COREはIPX7の防水仕様です。水に触れた後の手入れ、充電時の注意、保証は製品の案内を確認してください。<a href="${coreProduct}">製品ページを見る</a>。`, `ORPHE CORE has an IPX7 water-resistance rating. Follow the product instructions for care after water exposure, charging precautions and warranty information. <a href="${coreProduct}">See the product page</a>.`) },
      ],
    },
    {
      id: 'try', nav: t('次に進む', 'Next steps'), eyebrow: '07 / NEXT', title: t('動いたら、次の楽しみへ。', 'Choose what comes next.'),
      lead: t('接続チェックの画面で切断してから、次のページを開きます。', 'Disconnect on the connection-check page before opening your next activity.'),
      blocks: [
        { type: 'cards', columns: 3, items: [
          { eyebrow: 'PLAY', title: t('あそぶ', 'Play'), body: t('持っているセンサーに合うサンプルを探します。必要な台数や装着する場所は、各サンプルで確認します。', 'Find examples for your sensor. Check each one for device count and wearing position.'), href: `${examples}play/` },
          { eyebrow: 'UNDERSTAND', title: t('センサーを知る', 'Understand your sensor'), badge: t('CORE 1台 · 手で持ちます', '1 CORE · handheld'), body: t('「はじめてのモーションセンサ」で「CORE をつなぐ」を押します。手の動きと数値の関係を学べます。「デモで見る」は仮想データです。', 'Open Motion Basics. If it opens in Japanese, choose English at the top. Press Connect CORE to explore hand movements. Watch the demo uses a virtual sensor.'), href: `${examples}motion-basics/` },
          { eyebrow: 'BUILD', title: t('つくる', 'Build'), body: t('センサーの値を使って、自分の作品をつくります。最初のコードから始められます。', 'Use sensor data in your own project, starting with a small code example.'), href: 'develop/' },
        ] },
        { type: 'prose', html: t(`INSOLEの圧力や、2台の値を比べるなら<a href="${examples}SENSOR-DASHBOARD/?slot0=insole&slot1=insole">Sensor Dashboard</a>へ。記録済みの動きを見るなら<a href="sample-data/">サンプルデータ</a>へ進みます。`, `For INSOLE pressure or a side-by-side view of two sensors, open <a href="${examples}SENSOR-DASHBOARD/?slot0=insole&slot1=insole">Sensor Dashboard</a>. To explore recorded movement, visit <a href="sample-data/">Sample data</a>.`) },
      ],
    },
  ],
};
