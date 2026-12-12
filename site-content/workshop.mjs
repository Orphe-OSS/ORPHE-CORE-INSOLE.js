const t = (ja, en) => ({ ja, en });
const ex = '/ORPHE-CORE-INSOLE.js-EXAMPLE/';
const action = (ja, en, href, event, kind = 'ghost') => ({ label: t(ja, en), href, event, kind });

export default {
  id: 'workshop', path: 'workshop/',
  title: t('授業・ワークショップ | ORPHE-CORE-INSOLE.js', 'Classes & workshops | ORPHE-CORE-INSOLE.js'),
  description: t('ORPHE CORE を使った授業や体験会を考えている方へ。内容の選び方、機材と会場の準備、45分・90分の進行案をまとめました。', 'For anyone planning a class or event with ORPHE CORE: choosing the format, preparing equipment and the room, and 45- and 90-minute plans.'),
  hero: {
    eyebrow: 'CLASSES / WORKSHOPS / EVENTS',
    title: t('体を動かして、<br>しくみに気づく。', 'Move your body.<br>Discover how it works.'),
    lead: t('5〜30人ほどの授業や体験会に。手元のセンサーの数と会場に合わせて、「あそぶ」「しくみを知る」「つくる」の時間を組み立てられます。', 'For classes and events of about 5 to 30 people. Shape the session around your sensors and your room: play, find out how it works, or make something.'),
    actions: [action('45分・90分の進行案', 'Session plans', '#timetable', 'workshop-plan', 'primary'), action('準備をする', 'Prepare', '#prepare', 'workshop-prepare')],
    figure: { variant: 'photo', src: 'assets/images/site/photo/feet-circle.jpg', alt: t('光るシューズを履いて輪になった参加者の足元', 'Participants standing in a circle wearing glowing shoes') },
  },
  toc: true,
  sections: [
    { id: 'formats', nav: t('内容を選ぶ', 'Formats'), eyebrow: '01 / PICK A FORMAT', title: t('今日、<br>何を持ち帰るか。', 'What will people<br>take home?'), lead: t('まずは目的をひとつに絞ります。センサーや時間が限られるときは、講師の実演と交代制でも十分に進められます。', 'Start with one goal. If sensors or time are short, a facilitator demo and taking turns work well.'), blocks: [
      { type: 'cards', columns: 3, items: [
        { eyebrow: 'PLAY', title: t('あそんで、動きに気づく', 'Play, and notice the movement'), body: t('体の動きで画面が変わる体験から。「あそぶ」で台数と動きに合うゲームを選び、同じ設定で交代しながら遊びます。', 'Start with the moment your movement changes the screen. Pick a game in Play that fits your sensors and space, and take turns on the same setup.'), href: ex + 'play/', badge: t('45分の体験会に', 'For a 45-minute event') },
        { eyebrow: 'UNDERSTAND', title: t('傾けて、数値を読む', 'Tilt it, read the numbers'), body: t('「はじめてのモーションセンサ」で、置く・傾ける・回すを試します。VISUALIZE では加速度と角速度の波形を見比べられます。', 'Rest, tilt and rotate the sensor in Motion Basics. Compare acceleration and angular velocity traces in VISUALIZE.'), href: ex + 'motion-basics/', badge: t('45分の授業に', 'For a 45-minute class') },
        { eyebrow: 'MAKE', title: t('値を、自分の表現に', 'Turn the data into your own work'), body: t('「つくる」の動くコードから始めます。p5.js で色や形を変える課題から、WORKSHOP_07 で周波数を見る課題へ。', 'Start from the working code in Build. Change colours and shapes with p5.js, then explore frequency in WORKSHOP_07.'), href: 'develop/', badge: t('90分・PC と編集環境が必要', '90 minutes; PCs and editors') },
      ] },
    ] },
    { id: 'activities', nav: t('教材とゲーム', 'Activities'), eyebrow: '02 / CHOOSE THE ACTIVITY', title: t('台数と、<br>動ける広さで選ぶ。', 'Choose by sensors<br>and space.'), lead: t('時間は「あそぶ」に載せている1回あたりの目安で、接続・装着・交代の時間は含みません。必要な広さは会場によって違うので、講師が実際に同じ動きを試してから決めてください。', 'Times are the per-play estimates shown in Play and do not include connecting, fitting or changeovers. The space you need depends on the room, so try each movement there yourself first.'), blocks: [
      { type: 'cards', columns: 3, items: [
        { eyebrow: 'CORE × 1 / ~2 MIN', title: t('号砲リアクション', 'Reaction start'), body: t('1人ずつ、手に持って遊びます。座ったまま手を動かす種目です。腕が周りに当たらない席を用意してください。', 'One player at a time, holding the sensor. It is a seated hand activity; give each player room to move their arm.'), href: ex + 'GAME-SUPER-START/' },
        { eyebrow: 'CORE × 1 / ~3 MIN', title: t('リレーで交代', 'Relay'), body: t('1〜4人で、手に持って腕を振るリレーです。隣の人や机に当たらない間隔をとってください。', 'A relay for 1 to 4 players who swing a handheld sensor. Leave enough space between people and desks.'), href: ex + 'GAME-SUPER-RELAY/' },
        { eyebrow: 'CORE × 1–2 / ~3 MIN', title: t('うどんふみふみ', 'Udon kneading'), body: t('靴につけて、足踏みでうどんをこねます。1台のコースでは練習を含めて5分が目安。キーボードやタップでも遊べます。', 'Knead udon by stepping, with sensors on your shoes. The one-sensor course allows five minutes including practice. Keyboard and touch work too.'), href: ex + 'UDON/' },
      ] },
      { type: 'cta', title: t('体験会は、ひとつの画面から。', 'Run the whole event from one screen.'), body: t('「あそぶ」の展示モードは、大きなタイルと「つぎへ」ボタンで進められます。対応する CORE のゲームは、接続をまとめる HUB を使えます。HUB を閉じたり再読み込みしたりすると接続が切れるので、本番前に選んだコースを一通り試してください。', 'Play’s event view runs on large tiles and a Next button. Supported CORE games can share connections through HUB. Closing or reloading HUB disconnects the sensors, so rehearse your chosen course once before the event.'), actions: [action('展示モードを試す', 'Try event view', ex + 'play/?kiosk=1&course=core-1', 'workshop-kiosk', 'primary'), action('HUB を開く', 'Open HUB', ex + 'HUB/', 'workshop-hub')] },
      { type: 'cards', columns: 3, items: [
        { title: t('motion-basics / はじめてのモーションセンサ', 'motion-basics / Motion basics'), body: t('止まっているときの重力、回転の軸、回る速さを見比べます。机に置く、傾ける、ゆっくり回す、から始めるのがおすすめです。', 'Compare gravity at rest, the axes of rotation and how fast it turns. Start with resting it on a desk, tilting it and turning it slowly.'), href: ex + 'motion-basics/' },
        { title: t('VISUALIZE / 波形を見る', 'VISUALIZE / Watch the waveforms'), body: t('CORE と INSOLE を最大2台まで表示できます。加速度・角速度・姿勢を見比べられ、INSOLE は6点の圧力も表示します。', 'Shows up to two CORE or INSOLE sensors. Compare acceleration, angular velocity and orientation; INSOLE adds six pressure channels.'), href: ex + 'VISUALIZE/' },
        { title: t('WORKSHOP_07 / 周波数を見る', 'WORKSHOP_07 / Explore frequency'), body: t('CORE の加速度を信号として、DFT（波を周波数ごとに分ける計算）を学ぶ p5.js の教材です。最初の接続に慣れてからの発展課題に。', 'A p5.js exercise that treats CORE acceleration as a signal to learn DFT, the calculation that splits a wave into frequencies. A follow-up once people can connect.'), href: ex + 'WORKSHOP_07/' },
      ] },
      { type: 'prose', html: t('これまでの<a href="https://orphe-oss.github.io/ORPHE-CORE.js/#workshop">動画ワークショップ</a>や<a href="https://orphe-oss.github.io/ORPHE-CORE.js/tutorial/">チュートリアル</a>も、教材選びの参考になります。旧 SDK 向けの教材なので、コードは「つくる」と API リファレンスで確かめてからお使いください。', 'The earlier <a href="https://orphe-oss.github.io/ORPHE-CORE.js/#workshop">video workshops</a> and <a href="https://orphe-oss.github.io/ORPHE-CORE.js/tutorial/">tutorials</a> are also good references. They were written for the older SDK, so check their code against Build and the API reference first.') },
    ] },
    { id: 'prepare', nav: t('準備', 'Preparation'), eyebrow: '03 / REHEARSE FIRST', title: t('当日の端末で、<br>最後まで通してみる。', 'Rehearse it end to end<br>on the day’s devices.'), lead: t('参加者全員分のセンサーがなくても大丈夫です。班の中で「動かす」「画面を見る」「記録する」を交代する進め方もあります。班の数と同時に動く人数は、機材と会場に合わせて決めてください。', 'You do not need a sensor for everyone. Groups can rotate between moving, watching the screen and taking notes. Set the number of groups and active players to suit your equipment and room.'), blocks: [
      { type: 'checklist', id: 'workshop-ready', items: [
        { id: 'workshop-browser', label: t('すべての端末で、OS とブラウザごとに接続を試す', 'Test the connection on every device, OS and browser'), hint: t('パソコン・Android は Chrome か Edge、iPhone・iPad は Bluefy など。Safari と Firefox からはセンサーに接続できません。Bluetooth をオンにして、HTTPS のページを開いてください。', 'Chrome or Edge on a computer or Android; a Web Bluetooth browser such as Bluefy on iPhone or iPad. Safari and Firefox cannot connect. Turn on Bluetooth and open the HTTPS page.') },
        { id: 'workshop-power', label: t('充電を済ませ、センサーと班を割り当てる', 'Charge the sensors and assign them to groups'), hint: t('接続先の一覧では、CORE は CR-2 / CR-3 など、INSOLE は INS で始まる名前で表示されます。名前だけでは見分けにくいので、1班ずつ接続し、動かして画面の反応で確かめてください。', 'In the browser’s list, CORE appears as CR-2 / CR-3 and INSOLE starts with INS. Names alone can be hard to tell apart, so connect one group at a time and confirm by moving the sensor.') },
        { id: 'workshop-tab', label: t('同じセンサーを使っている別のタブやアプリを閉じる', 'Close other tabs or apps using the same sensor'), hint: t('ふだんは、1台の接続を1つのタブで扱います。2台で遊ぶ教材は同じページの別の接続欄を使います。接続の共有は HUB の機能です。', 'Normally each sensor connects to one tab. Two-sensor activities use separate slots on the same page. Sharing a connection is what HUB is for.') },
        { id: 'workshop-fit', label: t('靴・固定具・動く場所を確かめる', 'Check shoes, mounts and the space'), hint: t('足で遊ぶ場合は装着を確認します。机やケーブル、人から離れた場所を選び、待つ人と動く人の場所を分けてください。装着のしかたは「はじめる」にあります。', 'For foot activities, check the fit. Stay clear of desks, cables and people, and keep waiting and moving areas apart. Fitting instructions are in Get started.') },
        { id: 'workshop-av', label: t('音と共有画面を、いちばん後ろの席から確かめる', 'Check sound and the shared screen from the back row'), hint: t('音で合図するゲームは音量も確認します。プロジェクターを使うときは、接続画面と説明が読める大きさにしてください。', 'Check the volume for games with sound cues. On a projector, make sure the connection screen and instructions are readable.') },
        { id: 'workshop-network', label: t('会場の回線で教材を開き、予備の活動を決めておく', 'Open the materials on the venue network and plan a fallback'), hint: t('LIGHT・VISUALIZE・WORKSHOP_07 は CDN からスクリプトを読み込みます。一度開いたあとでも、ページの移動や再読み込みを含めたオフラインでの動作は保証できません。回線が使えないときに備えて、印刷した進行案と、観察や話し合いの活動を用意しておくと安心です。', 'LIGHT, VISUALIZE and WORKSHOP_07 load scripts from CDNs. Even after a page has loaded, offline use, including moving between pages and reloading, is not guaranteed. Keep a printed plan and an observation or discussion activity ready in case the network fails.') },
      ] },
      { type: 'callout', tone: 'tip', title: t('どの CORE がつながったかは、光で確かめる。', 'Find the connected CORE by its light.'), body: t('<a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/LIGHT/">LIGHT</a> では LED の光り方を変えられます。講師が1台ずつ試して、光った本体と画面を対応させてください。明るさの調整には README に注意書きがあるため、見分けには使いません。確かめたら切断して、教材に戻ります。', '<a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/LIGHT/">LIGHT</a> changes the LED pattern. Try one CORE at a time and match the glowing sensor to the screen. Its README notes an issue with brightness control, so do not use brightness to tell them apart. Disconnect afterwards and return to the lesson.') },
    ] },
    { id: 'timetable', nav: t('進行案', 'Session plans'), eyebrow: '04 / PRINT & RUN', title: t('45分で体験。<br>90分で制作。', 'Try it in 45.<br>Make something in 90.'), lead: t('講師向けの進行案です。時間はどれも目安で、人数や全員の完走を保証するものではありません。「あそぶ」の1回2〜5分をもとに、接続と交代の時間を足しています。印刷はブラウザの印刷機能（Ctrl / ⌘ + P）からどうぞ。', 'Plans for facilitators. All times are estimates and do not guarantee capacity or that everyone finishes. They start from Play’s 2 to 5 minutes per round and add time for connecting and changeovers. Print with your browser (Ctrl / ⌘ + P).'), blocks: [
      { type: 'table', caption: t('45分：体験と観察（班ごとに交代）', '45 minutes: experience and observe, taking turns in groups'), head: [t('時間', 'Time'), t('やること', 'Activity'), t('講師が見るところ', 'What the facilitator checks')], rows: [
        ['0–5 min', t('目的・安全・記録について説明', 'Purpose, safety and records'), t('見学で参加する方法も伝える。', 'Mention that watching is a way to take part.')],
        ['5–15 min', t('装着・接続・自分のセンサーの確認', 'Fit, connect and identify each sensor'), t('班ごとに動かして、反応を確かめる。', 'Move each group’s sensor and check the response.')],
        ['15–30 min', t('ゲームを1つ選び、交代して体験', 'Pick one game and take turns'), t('1回2〜5分に、交代の時間を足して配分する。', 'Allow 2 to 5 minutes a round plus changeovers.')],
        ['30–40 min', t('motion-basics で、置く・傾ける・回す', 'Rest, tilt and rotate in motion-basics'), t('動きと表示の変化を、言葉にしてもらう。', 'Ask people to put what changed into words.')],
        ['40–45 min', t('気づきの共有・切断・回収', 'Share findings, disconnect and collect'), t('記録の扱いと、不具合の報告先を伝える。', 'Explain how records are kept and where to report problems.')],
      ] },
      { type: 'table', caption: t('90分：観察から制作へ（編集環境は事前に用意）', '90 minutes: observe, then make (set up editors beforehand)'), head: [t('時間', 'Time'), t('やること', 'Activity'), t('講師が見るところ', 'What the facilitator checks')], rows: [
        ['0–10 min', t('目的・安全・接続の確認', 'Purpose, safety and connection check'), t('各班の端末とセンサーを確かめる。', 'Check each group’s computer and sensor.')],
        ['10–25 min', t('motion-basics / VISUALIZE で観察', 'Explore with motion-basics / VISUALIZE'), t('加速度と角速度の違いを見る。', 'Compare acceleration and angular velocity.')],
        ['25–35 min', t('「つくる」の最初のコードを動かす', 'Run the first code in Build'), t('全班で値が届いているかを確かめる。', 'Check that data reaches every group.')],
        ['35–65 min', t('色や形が変わる、小さな作品づくり', 'Make a small piece that changes colour or shape'), t('変えるのはまず1か所から。慣れた班は WORKSHOP_07 へ。', 'Start with one change; groups with experience can move on to WORKSHOP_07.')],
        ['65–80 min', t('班で見せ合い、1か所改善する', 'Show each other and improve one thing'), t('人数が多いときは、班の中で発表する。', 'In large classes, present within groups.')],
        ['80–90 min', t('保存・ふり返り・切断・回収', 'Save, reflect, disconnect and collect'), t('コードと気づきを持ち帰れるようにする。', 'Make sure everyone keeps their code and notes.')],
      ] },
    ] },
    { id: 'care', nav: t('安全と記録', 'Safety & records'), eyebrow: '05 / PEOPLE FIRST', title: t('動く前に、<br>参加のしかたを決める。', 'Before anyone moves,<br>agree how to take part.'), blocks: [
      { type: 'steps', items: [
        { title: t('小さな動きから始める', 'Start with small movements'), body: t('床と固定具は主催者が確認します。走る・跳ぶ動きのある活動は、それに合った場所で行ってください。競争を無理に求めず、痛みや不安があればいつでも止めてよいことを伝えます。', 'The organiser checks the floor and the mounts. Hold running or jumping activities somewhere suited to them. Do not push people to compete, and make it clear anyone can stop if something hurts or feels wrong.') },
        { title: t('動かない参加のしかたも用意する', 'Offer ways to take part without moving'), body: t('見学、画面の観察、記録係、キーボードでの体験も選べるようにします。撮影や、参加者ごとの計測データを保存する場合は、目的・保存先・共有の範囲を説明し、同意を得てください。', 'Let people choose to watch, observe the screen, take notes or play with a keyboard. If you film or save individual measurements, explain the purpose, where it is stored and who sees it, and get consent.') },
        { title: t('結果の保存と集計について伝える', 'Explain how results and statistics are handled'), body: t('「あそぶ」の結果は、そのブラウザの中に保存されます。公式サイトでは、利用回数と結果の大まかな区間を GoatCounter に送ります。氏名・デバイス名・センサーの生データ・入力した文章は自動では送らず、Cookie や閲覧者 ID も使いません。ただし通信の性質上、IP アドレスなどの一般的な情報は送信先に届きます。', 'Play results are stored in that browser. On the official site, usage counts and rough result ranges are sent to GoatCounter. Names, device names, raw sensor data and typed text are never sent automatically, and no cookies or visitor IDs are used. As with any connection, ordinary network information such as IP addresses still reaches the service.') },
      ] },
      { type: 'prose', html: t('送信は<a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/privacy/">計測とプライバシー</a>で止められます。止めたあとも結果は端末に残るので、共用の端末では<a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/stats/">このブラウザの記録</a>から確認・削除してください。', 'You can turn sending off in <a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/privacy/">Measurement & privacy</a>. Results stay on the device even then, so on shared devices review or clear them in <a href="/ORPHE-CORE-INSOLE.js-EXAMPLE/stats/">Browser records</a>.') },
    ] },
    { id: 'help', nav: t('困ったとき', 'Help'), eyebrow: '06 / AFTER THE SESSION', title: t('うまくいかなかったことも、<br>次の準備に。', 'Turn what went wrong<br>into the next plan.'), blocks: [
      { type: 'faq', items: [
        { q: t('途中で接続できなくなったら', 'If a connection fails mid-session'), a: t('いったん動きを止めて、同じセンサーを使っている別のタブやアプリを閉じます。1班ずつ接続し直し、それでも戻らなければ、キーボードで遊べるゲームや観察役に切り替えてください。詳しくは<a href="start/#help">接続のヘルプ</a>をご覧ください。', 'Pause, and close any other tab or app using that sensor. Reconnect one group at a time; if it still fails, switch to a keyboard game or an observer role. See <a href="start/#help">connection help</a> for details.') },
        { q: t('不具合や教材の要望はどこへ？', 'Where do I report a problem or request a lesson?'), a: t('各ページの「不具合・要望」からお送りください。教材の名前、起きたときの手順、OS とブラウザ、本来どう動いてほしかったかを書いていただけると助かります。参加者の氏名や計測データは書かず、送る前に内容をご確認ください。GitHub への投稿は公開されます。', 'Use Feedback on the page in question. It helps to include the activity name, the steps that led to the problem, your OS and browser, and what you expected. Leave out participant names and measurement data and check before sending. Posts to GitHub are public.') },
        { q: t('授業やイベントで使うときの条件は？', 'What terms apply to classes and events?'), a: t('教育やワークショップでの利用は、改変を含めて無償です。有料のサービスや事業として提供するサービスには、別途商用契約が必要です。どちらにあたるか迷う場合は、<a href="LICENSE.md">利用条件の原文</a>をご確認のうえ、<a href="https://orphe.io/">ORPHE</a> へご相談ください。', 'Use in education and workshops is free, including modifications. Paid services or services offered as a business need a separate commercial agreement. If you are not sure which applies, read the <a href="LICENSE.md">full terms</a> and contact <a href="https://orphe.io/">ORPHE</a>.') },
      ] },
      { type: 'cta', title: t('教材について相談する', 'Talk to us about the materials'), actions: [action('GitHub Issues を開く', 'Open GitHub Issues', 'https://github.com/Orphe-OSS/ORPHE-CORE-INSOLE.js/issues', 'workshop-help', 'primary')] },
    ] },
    { id: 'next', nav: t('次の一歩', 'Next steps'), eyebrow: 'NEXT / THREE DOORS', title: t('準備ができたら、<br>まずは試してみる。', 'Ready?<br>Give it a try.'), blocks: [{ type: 'doors' }] },
  ],
};
