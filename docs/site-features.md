# サイト機能 / Site features

ORPHE-CORE-INSOLE.js **v0.6.0** の toolkit には、ページの利用回数、ゲーム結果の保存、不具合・要望の報告画面が含まれます。**自分のサイトでは初期状態で無効です。** 無効時は通信、localStorage、イベント登録、画面追加を行いません。`localhost`、`file:`、別アカウントの `<someone>.github.io` も同じです。

自動で有効になるのは `orphe-oss.github.io` の `/ORPHE-CORE-INSOLE.js/` と `/ORPHE-CORE-INSOLE.js-EXAMPLE/` 配下だけです。公式サイトの既定値は [constants.ts](../src/toolkit/site/constants.ts) にまとめています。

## 読み込みと設定

toolkit を読み込むページは、追加のスクリプトが不要です。toolkit を使わないページは standalone を読み込みます。下記の相対パスは、ページの位置に合わせて変更してください。両方を読み込んでも先に読み込んだインスタンスだけが動きます。

```html
<!-- SDK 本体への依存がない、単独の classic script -->
<script src="./dist/browser/orphe-core-insole-site.js"
        data-page="GAME-PINGPONG" data-lang="ja"></script>
<script>
configureOrpheSite({
  enabled: true,
  site: 'my-project',
  analytics: { endpoint: 'https://metrics.example/count' },
  feedback: { repo: 'Owner/project', button: 'hidden' },
  privacyUrl: 'https://example.com/privacy/'
});
</script>
```

`metrics.example`、`Owner/project`、プライバシーページを自分の宛先に置き換えます。`enabled: true` だけでは公式の送信先を引き継ぎません。宛先を省略すると該当の通信を行いません。analytics の宛先は query・fragment・認証情報のない HTTPS `/count` URL を指定します。`analytics: false` は集計通信を、`results: false` は結果の保存・送信を、`feedback: false` は報告 UI を停止します。`enabled: false` は全体を停止し、登録済みリスナーと報告 UI を取り除きます。既に開始した通信は取り消せません。

設定は後からマージできますが、初回表示を含めて設定する場合は、読み込み前のキューを使います。`defer` のスクリプト直後の inline script から、まだ存在しない `configureOrpheSite` を呼ばないでください。

```html
<script>
window.OrpheSite = window.OrpheSite || { q: [], push(...args) { this.q.push(args); } };
OrpheSite.push('configure', {
  enabled: true,
  analytics: { endpoint: 'https://metrics.example/count' },
  feedback: { repo: 'Owner/project', button: 'hidden' }
});
// 必要なら OrpheSite.push('optOut', true); も初回の通信前に適用できます。
</script>
<script src="./dist/browser/orphe-core-insole-site.js" data-page="GAME-PINGPONG" defer></script>
```

タグは `data-page`、`data-site`、`data-lang`、`data-feedback-button="hidden"` に対応します。タグだけでは公式サイト以外で有効になりません。公式のページ ID は URL のサイトルートからの相対パスです。先頭の `en/ja` と `index.html` を除き、SDK には `sdk-` を付けます。CDN の配信元は判定に使いません。独自サイトでは `page` を明示すると分かりやすくなります。

## 結果と報告ボタン

```js
// 読み込み後、ゲームの終了処理から1回だけ呼びます。
window.OrpheSite && OrpheSite.result({
  game: 'GAME-PINGPONG',
  outcome: 'finish', // finish / win / lose / quit / timeout
  metrics: { score: 12, durationS: 63.2 },
  mode: '2p'
});
OrpheSite.track('tutorial-step', { step: 3 });
const recent = OrpheSite.history('GAME-PINGPONG'); // このブラウザーの新しい記録から
```

`metrics` は有限数のみ、最大12項目です。名前、デバイス番号、生のセンサー値は渡さないでください。独自のゲーム名・数値項目・区間はローカル履歴に残せますが、通信は固定語彙に制限します。未知のゲーム名は `other`、未知の操作名は `custom` になります。操作名の固定語彙は、ゲーム用の `tutorial-step` / `ready` / `start` / `restart` / `pause` / `resume` と、SDK サイト・examples サイトの操作ラベルです（一覧は `src/toolkit/site/constants.ts` の `EVENT_NAMES`）。通信する数値項目の名前も固定です（同じファイルの `METRIC_NAMES`。大文字・小文字は区別しません）。数値は固定区間にまとめ、正確な値や `mode` は送信しません。`buckets` の独自区間はローカル専用です。

```html
<button id="feedback" type="button">不具合・要望</button>
<script>
document.getElementById('feedback').addEventListener('click', () => {
  window.OrpheSite && OrpheSite.feedback.open({ kind: 'bug' });
});
</script>
```

ページ側のボタンがある場合は `feedback: { button: 'hidden' }` または `data-feedback-button="hidden"` を指定します。toolkit のヘッダーボタンと浮動ボタンの両方を抑制し、`open()` は利用できます。浮動ボタンは初期非表示です。安全なメニュー・結果画面で `feedback.show()`、プレイ中は `feedback.hide()` を呼びます。fullscreen、pointer lock、canvas/iframe と重なる場所、Bootstrap の modal 上では表示しません。ダイアログは Shadow DOM 内の native dialog です。キーボードは入力部品で処理後に伝播を止めますが、ゲーム側の window capture ハンドラーはゲーム側で制御してください。

内部接続コードは `site.ble('attempt'|'ok'|'cancel'|'fail'|'unsupported', { error })` を使います。`navigator.bluetooth` の参照・書き換えや Promise の監視は行いません。standalone は Bluetooth 接続の成否を自動検出しません。

## 何を保存・送信するか

- 自動集計：表示、入口リンク、外部リンクの分類、固定の操作名、接続結果、JS エラー件数、区間化したゲーム結果です。1ロード最大60件です。同じ操作の1秒以内の繰り返しを抑えますが、結果・接続は発生ごとに数えます。
- 送信しないもの：Cookie、氏名、デバイス名・ID・MAC、実 URL の query/hash、ページタイトル、referrer、エラー本文・stack、入力文、正確なスコアです。数値/boolean の `track` props は debug のメモリ内だけに残します。
- GoatCounter 互換 GET：`p,t,e,ns,r,rnd` のみです。`t=p`、`ns=true`、`r=`。`credentials: omit`、`referrerPolicy: no-referrer`、`redirect: error`、`mode: no-cors`。通常の IP アドレス等の通信情報は受信側に届きます。opaque 応答のため到達・保存成功は確認できません。
- 報告：ユーザーが編集・確認して GitHub の入力画面を開きます。投稿はユーザーが確定します。コピーは送信ではありません。任意の `feedback.formUrl` / `feedback.endpoint` は明示操作のみで利用し、opt-out/GPC に従います。POST は JSON `{kind, report}`、`text/plain;charset=UTF-8`、成功応答は `{ok:true}` です。
- 報告の診断欄：固定のページ・イベント・エラー分類に加えて SDK 版、toolkit 種類、プロファイル・モード、接続状態です。toolkit が取得済みの接続中 FW 名から版・日付の数値部分だけを取り出します。自由形式の build ID は除きます。新しい FW 形式を推測しません。

| localStorage キー | 内容 |
|---|---|
| `orphe.site.results.v1` | 結果、モード、日時。1ゲーム50件、全体500件 |
| `orphe.site.activity.v1` | 日時のない利用回数。最大500種類 |
| `orphe.site.optout` | 送信停止の boolean |
| `orphe.site.debug` | `1` で debug 有効 |

旧 site-kit の履歴をそのまま読めます。同じ origin で両サイトが共有します。保存不可・容量不足時はメモリへ退避します。複数タブの同時書き込みは競合し得ます。履歴は保持中の結果であり、全期間の統計ではありません。既存 stats/privacy ページ向けに `stats()`、`clearHistory()`、`optOut()` の戻り値、`page`、`site`、`version`、`push()` も維持しています。

`?sitekit-debug=1` で `OrpheSite.debug.hits` を確認できます。`sent` は送信を試したという意味です。debug は機能を有効にするスイッチではありません。

## 利用者が停止するには

公式サイトでは報告画面のプライバシーリンクから停止できます。自分のサイトには、例えば次の操作を用意します。

```js
OrpheSite.optOut(true);  // 以後の自動送信と利用カウンターを停止
OrpheSite.optOut(false); // 再開。GPC が有効な場合は送信停止を継続
```

保存済みの opt-out、旧 `skipgc=t`、Global Privacy Control は初回表示より先に適用します。明示的なゲーム結果は opt-out 中も端末へ保存します。`OrpheSite.clearHistory()` でローカル結果と利用回数を消せます。無効状態の API は保存も消去も行いません。

## English

Site features are **off by default on your own site**, localhost, file URLs, and GitHub Pages forks. Disabled means no requests, storage access, listeners, or UI. Automatic activation is limited to the two official ORPHE paths on `orphe-oss.github.io`.

Load either the toolkit or `orphe-core-insole-site(.min).js`; the standalone needs no SDK. Both orders share one instance. Use the examples above with **your own** HTTPS GoatCounter endpoint, GitHub repository, and privacy URL. `enabled: true` does not inherit ORPHE destinations elsewhere. Configure before loading through the queue when the very first view must use your settings. Later `configureOrpheSite()` calls merge settings.

Record one `result()` per completed play. The browser retains exact numeric results; network events use fixed names and buckets. Unknown game IDs become `other`. Do not pass identifiers or raw sensor samples. Use your own feedback button with `button: 'hidden'`; `open()` remains available. Floating feedback starts hidden and must be explicitly shown in a safe menu. Hide it during play.

There are no cookies. URL parameters, titles, referrers, raw errors, device identifiers and typed text are not collected automatically. Reports contain only reviewed diagnostic categories; the user can edit them and explicitly choose GitHub or Copy. FW diagnostics include only the numeric version/date suffix from an already-connected device, excluding its free-form build ID. Copying does not send a report. A GitHub-free contact destination is not configured on the official sites yet.

`optOut(true)` stops automatic analytics and activity counters; explicit results still save locally. Stored opt-out, legacy `skipgc=t`, and GPC apply before the first view. GPC overrides opt-in. `clearHistory()` clears retained results/activity. Existing requests cannot be recalled. Debug does not enable the feature or prove delivery.

## 検証・移植の範囲

```sh
npm run typecheck
npm run build:browser
node --experimental-strip-types --no-warnings=ExperimentalWarning --test 'tests/toolkit/site/*.test.ts' 'tests/bundle/*.test.ts'
```

配布コードには、公式サイト判定を切り替える override、query スイッチ、test フラグを設けていません。テストはすべての fetch を捕捉し、実際の集計先へは送りません。

移植元は examples の `assets/js/site-kit.js`、`docs/SITE-KIT-REVIEW.md`、`docs/SITE-KIT.md` と各テストです。logic の10件、runtime の非ラップ機能、集計関数のテストを移植し、既定無効・独自宛先・単一インスタンス・診断情報・UI の試験を追加しました。Bluetooth ラップの8件は「Bluetooth を一度も読まない」試験と明示通知の試験に置換しました。HTML タグ置換1件、vendor1件、stats の CSV/日付フィルター2件、CLI のページ送り・エラー・Markdown・日付4件は、その実装が examples 側に残るため SDK へ複製していません。stats/CLI は従来どおり有限のイベントパスと保存キーを使えます。

## examples サイトの移行担当へ

1. v0.6.0 が公開された後、SDK 本体・toolkit の jsDelivr pin を同じ `@v0.6.0` にします。toolkit タグへ `data-page`、必要なら `data-site="examples"` / `data-lang` を移します。既存 `site-kit.js` / `site-analytics.js` のタグは除きます。
2. toolkit を持たないページ（gallery、Play、stats、privacy など）は `dist/browser/orphe-core-insole-site.min.js` を読み込みます。ページフレームが報告ボタンを持つ場合は、新しい bundle タグに `data-feedback-button="hidden"` を付けます。既存の guarded `window.OrpheSite` 呼び出しと58本の結果フックは維持できます。
3. `stats/page.js`、`stats/data.js`、`stats/site.css`、`privacy/` は引き続き必要です。SDK はこれらのページを配布・設置しません。旧 localStorage キーは変更しません。
4. `scripts/check-site-kit.mjs` の旧タグ検査、apply/vendor コマンド、旧実装を require するテストを新しい配布方法へ変更します。特に **`scripts/analytics-report.mjs` は旧 `assets/js/site-kit.js` の `aggregate` を require しています**。CLI の純粋な集計関数の依存を移すまでは、旧ファイルを削除できません。旧 shim は全タグ置換後に削除可能です。旧ブラウザー実装と新 bundle の混在は移行方法として扱いません。
5. localhost では標準で無効になったため、開発時の検証には自分の宛先への明示 opt-in と通信モックを使います。debug query だけでは有効化しません。

`TODO(owner)`: GitHub アカウントがない利用者向けのフォームまたは受信 endpoint は未設定です。公式の収集先の保持期間・運用設定も運営者側で確認してください。
