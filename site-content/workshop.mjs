const t = (ja, en) => ({ ja, en });
const ex = '/ORPHE-CORE-INSOLE.js-EXAMPLE/';
const action = (ja, en, href, event, kind = 'ghost') => ({ label: t(ja, en), href, event, kind });

// One shared stroke and the page font make this a diagram, not a product specification.
const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 330" role="img" style="color:var(--ink,#f4f7ff)">
<title>Try, observe, make</title><rect width="480" height="330" rx="16" fill="var(--bg-2,#0a0f1f)"/>
<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<rect x="160" y="30" width="160" height="105" rx="8"/><path d="M160 51h160m-140-11h2m8 0h2M240 135v20m-35 0h70"/>
<path d="M181 98h20l12-24 17 45 20-52 17 31h33" stroke="var(--cyan,#22e3ff)"/>
<path d="M130 103H75v62m275-62h55v62M240 176v23" stroke="var(--line-2,rgba(255,255,255,.3))"/>
<rect x="39" y="185" width="72" height="93" rx="17" stroke="var(--cyan,#22e3ff)"/><path d="m65 206 10-13 10 13Z" stroke="var(--cyan,#22e3ff)"/>
<circle cx="240" cy="240" r="39" stroke="var(--lime,#b6ff3c)"/><path d="M213 241h12l8-17 12 32 9-15h15" stroke="var(--lime,#b6ff3c)"/>
<rect x="358" y="203" width="94" height="69" rx="7"/><path d="m390 225-12 12 12 12m30-24 12 12-12 12m-3-28-10 34" stroke="var(--cyan,#22e3ff)"/>
</g><g fill="currentColor" font-family="var(--body)" font-size="16" font-weight="700" text-anchor="middle"><text x="240" y="22" fill="var(--mute,#9fb0d0)">ONE SHARED SCREEN</text><text x="75" y="309">01 TRY</text><text x="240" y="309">02 OBSERVE</text><text x="405" y="309">03 MAKE</text></g></svg>`;

export default {
  id: 'workshop', path: 'workshop/',
  title: t('授業・ワークショップ | ORPHE CORE・ORPHE INSOLE', 'Classes & workshops | ORPHE CORE & ORPHE INSOLE'),
  description: t('ORPHE COREで授業や体験会をひらく方へ。機材と会場の準備、45分・90分の進行案、ゲームと教材の選び方をまとめました。', 'Plan an ORPHE CORE class or event: equipment, room checks, 45- and 90-minute agendas, games and teaching materials.'),
  hero: {
    eyebrow: 'CLASSES / WORKSHOPS / EVENTS',
    title: t('動きを試す。<br>発見を持ち帰る。', 'Try a movement.<br>Find an idea.'),
    lead: t('5〜30人の授業や体験会を考えている方へ。手元のセンサーと会場に合わせて、あそぶ・しくみを知る・つくる時間を組み立てます。', 'Planning for 5–30 people? Build a session around your sensors and room: play, investigate how motion is measured, or make something of your own.'),
    actions: [action('45分・90分の進行案へ', 'See the session plans', '#timetable', 'workshop-plan', 'primary'), action('準備を確認する', 'Check your setup', '#prepare', 'workshop-prepare')],
    figure: { inlineSvg: hero, alt: t('共有画面を中心に、センサーを試す、波形を観察する、コードをつくる3つの活動を示した模式図です。', 'A shared screen connects three activities: try the sensor, observe a trace, and write code. Illustrative diagram.') },
  },
  toc: true,
  sections: [
    { id: 'formats', nav: t('内容を選ぶ', 'Formats'), eyebrow: '01 / PICK A FORMAT', title: t('今日は、何を持ち帰りますか。', 'Choose what people take away.'), lead: t('まずは1つを選びます。時間と機材が少ない場合は、講師の実演と交代制でも進められます。以下は開催方法の提案です。', 'Pick one main outcome. With fewer sensors or less time, use a facilitator demo and take turns. These are suggested formats.'), blocks: [
      { type: 'cards', columns: 3, items: [
        { eyebrow: 'PLAY', title: t('あそんで、動きに気づく', 'Play and notice'), body: t('体を動かすと画面が変わる体験をします。Playで台数と動きに合うゲームを選び、同じ条件で交代します。', 'See movement change a game. Pick an activity in Play that fits your sensors and space, then let everyone try the same setup.'), href: ex + 'play/', badge: t('45分の体験会向け', 'Suggested: 45 minutes') },
        { eyebrow: 'UNDERSTAND', title: t('傾けて、数値を読む', 'Move and investigate'), body: t('motion-basicsで置く・傾ける・回す動きを試します。VISUALIZEでは加速度や角速度の波形を比べます。', 'Use motion-basics to rest, tilt and rotate the sensor. Compare acceleration and angular velocity traces in VISUALIZE.'), href: ex + 'motion-basics/', badge: t('45分の授業向け', 'Suggested: 45 minutes') },
        { eyebrow: 'MAKE', title: t('値を、自分の表現にする', 'Turn data into an idea'), body: t('「つくる」の動くコードから始めます。p5.jsで色や図形を変える課題や、WORKSHOP_07の周波数を見る課題へ進めます。', 'Start with the working code in Build. Try changing a color or shape with p5.js, or explore frequency in WORKSHOP_07.'), href: 'develop/', badge: t('90分・PCと編集環境を準備', '90 minutes; PCs and editors') },
      ] },
    ] },
    { id: 'activities', nav: t('教材とゲーム', 'Activities'), eyebrow: '02 / CHOOSE THE ACTIVITY', title: t('必要な台数と、動く場所を決めます。', 'Match the activity to the room.'), lead: t('下の時間はPlayの編集上の目安です。接続・装着・交代は含みません。会場の広さを保証する値ではないため、講師が同じ動きを試してから決めます。', 'The times below are editorial estimates from Play, excluding connection, fitting and changeovers. They are not space guarantees: try each movement in the actual room first.'), blocks: [
      { type: 'cards', columns: 3, items: [
        { eyebrow: 'CORE × 1 / ~2 MIN', title: t('号砲リアクション', 'Reaction start'), body: t('1人ずつ、手に持って試します。Playでは座って手を動かす活動に分類されています。周囲に手が当たらない席を用意します。', 'One player holds one CORE. Play classifies it as a seated hand activity. Leave room for the hand movement.'), href: ex + 'GAME-SUPER-START/' },
        { eyebrow: 'CORE × 1 / ~3 MIN', title: t('リレーで交代する', 'Take turns in a relay'), body: t('1〜4人のリレーです。手に持ち、腕を振って遊びます。隣の人や机に当たらない間隔を取ります。', 'A relay for 1–4 players using a handheld CORE. Allow room to swing an arm without hitting a person or desk.'), href: ex + 'GAME-SUPER-RELAY/' },
        { eyebrow: 'CORE × 1–2 / ~3 MIN', title: t('うどんふみふみ', 'Udon kneading'), body: t('1人で、靴に付けて足踏みします。Playの1台コースでは練習を含め5分を割り当てています。キーボードやタップでも試せます。', 'One player steps with one or two shoe-mounted COREs. The one-CORE course allows 5 minutes for practice. Keyboard and touch modes are also available.'), href: ex + 'UDON/' },
      ] },
      { type: 'cta', title: t('体験会は、1つの画面から。', 'Run an event from one screen.'), body: t('Playの展示モードは、大きなタイルと「つぎへ」で進めます。対応するCOREゲームでは接続ハブ（HUB）を使えます。HUBを閉じたり再読み込みしたりすると接続は切れます。開始前に選んだコースを一巡してください。', 'Play’s event view uses large tiles and a Next button. Supported CORE games can use the HUB connection page. Closing or reloading HUB disconnects the sensors. Rehearse the whole chosen course before the event.'), actions: [action('展示モードを試す', 'Try event view', ex + 'play/?kiosk=1&course=core-1', 'workshop-kiosk', 'primary'), action('HUBを開く', 'Open HUB', ex + 'HUB/', 'workshop-hub')] },
      { type: 'cards', columns: 3, items: [
        { title: t('motion-basics / 動きの入門', 'motion-basics / Motion lessons'), body: t('静止中の重力、回す軸、回転の速さを比べます。授業では、机に置く・傾ける・ゆっくり回す課題から選びます。', 'Compare gravity at rest, axes of rotation and turning speed. Begin with resting, tilting and slow rotations on a desk.'), href: ex + 'motion-basics/' },
        { title: t('VISUALIZE / 波形を見る', 'VISUALIZE / Sensor dashboard'), body: t('CORE・INSOLEを最大2台表示します。加速度・角速度・姿勢を見比べ、INSOLEでは6か所の圧力も表示します。', 'Display up to two CORE or INSOLE sensors. Compare acceleration, angular velocity and orientation; INSOLE also shows six pressure channels.'), href: ex + 'VISUALIZE/' },
        { title: t('WORKSHOP_07 / 周波数を見る', 'WORKSHOP_07 / Explore frequency'), body: t('COREの加速度を信号として、DFT（波の周波数成分を求める計算）を学ぶp5.js教材です。初めての接続後に使う発展課題です。', 'A p5.js exercise using CORE acceleration to explore DFT, a calculation that separates a signal into frequencies. Use it after the first connection lesson.'), href: ex + 'WORKSHOP_07/' },
      ] },
      { type: 'prose', html: t('過去の<a href="https://orphe-oss.github.io/ORPHE-CORE.js/#workshop">動画ワークショップ</a>と<a href="https://orphe-oss.github.io/ORPHE-CORE.js/tutorial/">チュートリアル</a>も教材選びの参考になります。旧SDKの教材なので、コードはこのサイトの「つくる」とAPIを照らし合わせて使います。', 'The earlier <a href="https://orphe-oss.github.io/ORPHE-CORE.js/#workshop">video workshops</a> and <a href="https://orphe-oss.github.io/ORPHE-CORE.js/tutorial/">tutorials</a> can help you choose a lesson. They use the older SDK: check their code against Build and this SDK’s API before using it.') },
    ] },
    { id: 'prepare', nav: t('準備', 'Preparation'), eyebrow: '03 / REHEARSE FIRST', title: t('当日使う端末で、最後まで試します。', 'Rehearse on the devices you will use.'), lead: t('参加者全員分のセンサーは必須ではありません。班で「動かす・画面を見る・記録する」を交代する進め方もあります。班数と同時に動く人数は、機材と会場に合わせて決めます。', 'You do not need a sensor for every participant. Small groups can rotate between moving, observing and taking notes. Choose the group count and number of active players to fit the room and equipment.'), blocks: [
      { type: 'checklist', id: 'workshop-ready', items: [
        { id: 'workshop-browser', label: t('各端末のOSとブラウザで接続を試します', 'Test the OS and browser on every device'), hint: t('デスクトップ・AndroidはChrome / Edge、iOSはBluefyなど。Safari / Firefoxではセンサーに接続できません。Bluetoothをオンにし、HTTPSのページを開きます。', 'Use Chrome / Edge on desktop or Android, or a Web Bluetooth browser such as Bluefy on iOS. Safari / Firefox cannot connect. Turn on Bluetooth and open the HTTPS page.') },
        { id: 'workshop-power', label: t('充電を済ませ、センサーと班を対応させます', 'Charge the sensors and assign them to groups'), hint: t('選択画面ではCOREにCR-2 / CR-3など、INSOLEにINSで始まる名前が使われます。名前だけで自分の個体を判断せず、1班ずつ接続し、動かして画面の反応を確かめます。', 'CORE devices can appear as CR-2 / CR-3; INSOLE names start with INS. A name alone may not distinguish two units. Connect one group at a time, then move its sensor and check the response.') },
        { id: 'workshop-tab', label: t('同じセンサーを使う別のタブやアプリを閉じます', 'Close other tabs or apps using the same sensor'), hint: t('通常は、1台の接続を1つのタブで扱います。2台対応の教材では同じページの別スロットを使います。HUBの共有は専用の機能です。', 'Normally, keep each sensor connection in one tab. A two-device activity uses separate slots within that page. HUB has a dedicated connection-sharing feature.') },
        { id: 'workshop-fit', label: t('靴・固定具・動く場所を確認します', 'Check shoes, mounts and space'), hint: t('足で遊ぶ場合は装着を確認します。机・ケーブル・人から離れ、待つ人と動く人の場所を分けます。具体的な装着手順は「はじめる」を確認します。', 'Check the fit before foot activities. Keep clear of desks, cables and people, and separate waiting and movement areas. Use Get started for fitting instructions.') },
        { id: 'workshop-av', label: t('音と共有画面を、後ろの席から確認します', 'Check sound and the shared screen from the back'), hint: t('音の合図を使うゲームは音量も確認します。プロジェクターを使う場合は、接続画面と操作説明が読める大きさにします。', 'Check the volume for games with sound cues. If using a projector, make sure device selection and instructions are readable.') },
        { id: 'workshop-network', label: t('会場の回線で教材を開き、代わりの活動を決めます', 'Open materials on the venue network and choose a fallback'), hint: t('LIGHT・VISUALIZE・WORKSHOP_07はCDNのスクリプトを読み込みます。読み込み後も、ページ移動や再読み込みを含むオフライン動作は保証されません。通信が使えない場合は、印刷した進行案と観察・話し合いに切り替えます。', 'LIGHT, VISUALIZE and WORKSHOP_07 load scripts from CDNs. Offline use, including navigation and reloads, is not guaranteed even after a page has loaded. Prepare a printed plan and an observation or discussion activity.') },
      ] },
      { type: 'callout', tone: 'tip', title: t('接続したCOREを、光で確かめます。', 'Identify the connected CORE with light.'), body: t('<a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/LIGHT/">LIGHT</a>にはLEDの点灯パターンを変える操作があります。講師が1台ずつ試し、光る個体と画面を対応させます。明るさの調整はREADMEに動作上の注意があるため、識別の前提にしません。確認後は切断して教材に戻ります。', '<a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/LIGHT/">LIGHT</a> lets you change LED patterns. Test one CORE at a time and match the light to the screen. Its README notes a brightness-control issue, so do not rely on brightness for identification. Disconnect before returning to the lesson.') },
    ] },
    { id: 'timetable', nav: t('進行案', 'Session plans'), eyebrow: '04 / PRINT & RUN', title: t('45分で体験。<br>90分で制作。', 'Try it in 45. Make something in 90.'), lead: t('以下は講師向けの進行案です。時間はすべて目安で、定員や完走を保証するものではありません。Playの1回2〜5分を出発点に、接続と交代の時間を加えました。印刷はブラウザの印刷機能（Ctrl / ⌘ + P）を使います。', 'These are facilitator plans, not capacity or completion guarantees. All timings are estimates, based on Play’s 2–5 minute activities with extra time for setup and turns. Print with your browser’s Print command (Ctrl / ⌘ + P).'), blocks: [
      { type: 'table', caption: t('45分案：体験と観察（班ごとに交代）', '45-minute plan: experience and observe, taking turns in groups'), head: [t('経過', 'Elapsed'), t('やること', 'Activity'), t('講師が確かめること', 'Facilitator check')], rows: [
        ['0–5 min', t('目的・安全・記録の説明', 'Explain purpose, safety and records'), t('見学での参加方法も伝えます。', 'Offer an observation role.')],
        ['5–15 min', t('装着・接続・自分のセンサー確認', 'Fit, connect and identify each sensor'), t('班ごとに動かして反応を確認します。', 'Check each group’s sensor response.')],
        ['15–30 min', t('ゲームを1つ選び、交代して体験', 'Pick one game and rotate players'), t('1回2〜5分を目安に、交代を含めて配分します。', 'Allow 2–5 minutes per play plus changeovers.')],
        ['30–40 min', t('motion-basicsで置く・傾ける・回す', 'Rest, tilt and rotate in motion-basics'), t('動きと表示の違いを言葉にします。', 'Ask people to describe what changed.')],
        ['40–45 min', t('発見を共有・切断・回収', 'Share observations, disconnect and collect'), t('記録の扱いと報告先を案内します。', 'Explain records and where to report problems.')],
      ] },
      { type: 'table', caption: t('90分案：観察から制作へ（編集環境は事前に準備）', '90-minute plan: observe, then build; set up editors beforehand'), head: [t('経過', 'Elapsed'), t('やること', 'Activity'), t('講師が確かめること', 'Facilitator check')], rows: [
        ['0–10 min', t('目的・安全・接続確認', 'Purpose, safety and connection check'), t('各班の端末とセンサーを確認します。', 'Check each group’s computer and sensor.')],
        ['10–25 min', t('motion-basics / VISUALIZEで観察', 'Explore motion-basics / VISUALIZE'), t('加速度と角速度の違いを見ます。', 'Compare acceleration and angular velocity.')],
        ['25–35 min', t('「つくる」の最初のコードを実行', 'Run the first code sample in Build'), t('数値が届くことを全班で確認します。', 'Check that every group receives data.')],
        ['35–65 min', t('色や図形を変える小さな作品', 'Make a small color or shape response'), t('変更は1つから。経験者はWORKSHOP_07へ進めます。', 'Start with one change; experienced groups can try WORKSHOP_07.')],
        ['65–80 min', t('班で見せ合い、1か所直す', 'Share within groups and improve one thing'), t('人数が多い場合は全員の発表を班内で行います。', 'For larger classes, share within groups.')],
        ['80–90 min', t('保存・ふり返り・切断・回収', 'Save, reflect, disconnect and collect'), t('コードと気づきを持ち帰ります。', 'Make sure participants keep their code and notes.')],
      ] },
    ] },
    { id: 'care', nav: t('安全と記録', 'Safety & records'), eyebrow: '05 / PEOPLE FIRST', title: t('動く前に、参加のしかたを共有します。', 'Agree how to take part before moving.'), blocks: [
      { type: 'steps', items: [
        { title: t('小さな動きから始めます', 'Begin with small movements'), body: t('主催者が床と固定具を確認します。走る・跳ぶ動きが必要な活動は、その動きに合う場所で行います。無理に競わせず、痛みや不安があれば止められることを伝えます。', 'The organiser checks the floor and mounts. Running or jumping activities need suitable space. Avoid pressure to compete and make it clear that anyone may stop if uncomfortable.') },
        { title: t('動かない参加方法も用意します', 'Offer a role without movement'), body: t('見学、画面の観察、記録、キーボードでの体験も選べるようにします。撮影や参加者ごとの計測データ保存を行う場合は、目的・保存先・共有範囲を説明して同意を確認します。', 'Offer observation, note-taking or keyboard play. If you film participants or save individual measurements, explain the purpose, storage and sharing, and obtain consent.') },
        { title: t('ブラウザに残る結果と、集計を説明します', 'Explain local results and analytics'), body: t('Playの結果はこのブラウザに保存されます。公式サイトでは利用回数や結果の区間値をGoatCounterへ送ります。氏名・デバイス名・センサーの生データ・入力文は自動送信せず、Cookieや閲覧者IDは使いません。通信先にはIPアドレスなど通常の通信情報が届きます。', 'Play results stay in this browser. On the official site, activity counts and result ranges go to GoatCounter. Names, device names, raw sensor data and typed text are not sent automatically; there are no cookies or visitor IDs. The receiving service still receives ordinary network information such as IP addresses.') },
      ] },
      { type: 'prose', html: t('<a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/privacy/">計測とプライバシー</a>で送信を止められます。停止後も結果は端末に残るため、共用端末は<a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/stats/">このブラウザの記録</a>で確認・削除します。', 'Use <a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/privacy/">Measurement & privacy</a> to opt out. Results still save locally after opting out; review or clear them on a shared device in <a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/stats/">Browser records</a>.') },
    ] },
    { id: 'help', nav: t('困ったとき', 'Help'), eyebrow: '06 / AFTER THE SESSION', title: t('困ったところを、次の準備に残します。', 'Use problems to improve the next session.'), blocks: [
      { type: 'faq', items: [
        { q: t('途中で接続できなくなったら？', 'What if a connection fails?'), a: t('動きを止めて、同じセンサーを使う別のタブやアプリを閉じます。1班ずつ接続を試し、復旧しなければキーボード対応のゲームや観察役に切り替えます。詳しい手順は<a href="start/#help">接続のヘルプ</a>にあります。', 'Pause movement and close other tabs or apps using the sensor. Retry one group at a time. If it still fails, switch to a keyboard-supported game or an observation role. See <a href="start/#help">connection help</a>.') },
        { q: t('不具合や教材への要望は、どこへ送りますか？', 'Where can I report a problem or request a lesson?'), a: t('各ページの「不具合・要望」から報告できます。教材名、再現手順、OSとブラウザ、期待した動きを書きます。参加者の氏名や計測データは書かず、送信前に内容を確認してください。GitHubへの投稿は公開されます。', 'Use Feedback on the relevant page. Include the activity, steps to reproduce, OS, browser and expected behavior. Leave out participant names and measurement data, and review before sending. GitHub issues are public.') },
        { q: t('授業やイベントで使うための利用条件は？', 'What terms apply to teaching or events?'), a: t('教育・ワークショップは、改変を含めて無償利用の対象です。有料サービスや事業として提供するサービスは別途商用契約が必要です。用途が重なる場合は、<a href="LICENSE.md">正式な利用方針</a>を確認し、<a href="https://orphe.io/">ORPHE</a>へ相談してください。', 'Education and workshops are within the free-use scope, including modifications. Paid or business services require a separate commercial agreement. If your activity spans both, read the <a href="LICENSE.md">authoritative usage policy</a> and consult <a href="https://orphe.io/">ORPHE</a>.') },
      ] },
      { type: 'cta', title: t('教材について相談する', 'Discuss the teaching materials'), actions: [action('GitHub Issuesを開く', 'Open GitHub Issues', 'https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/issues', 'workshop-help', 'primary')] },
    ] },
    { id: 'next', nav: t('次の一歩', 'Next steps'), eyebrow: 'NEXT / THREE DOORS', title: t('準備ができたら、実際に試します。', 'Ready to try your session?'), blocks: [{ type: 'doors' }] },
  ],
};
