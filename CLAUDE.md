# Stem Splitter（旧名 Band Stem Mixer）

> **公開終了（2026-12-26）/ Taken down.** 分離に使う htdemucs の学習済みの重みは研究目的に限って提供されており、広告のある ktkwmr.com には置けないため、公開を終了しました。デプロイされるのは `retired/` だけです（お知らせ・転送・Service Worker の削除）。アプリのコードは `public/` に残しています。再公開するときは、商用利用できる重みのモデルに替えてから `wrangler.jsonc` を戻します。

バンドの曲を AI（Demucs htdemucs、ONNX Runtime Web、STFT は dsp.js で demucs-web と同じ計算）でブラウザの中で 4 パート（ボーカル・ドラム・ベース・その他）に分離し、ミュート・ソロ・フェーダーでミックスして練習できる Web アプリ。ドラム以外のキーを ±12 半音変えられる（コードの推定とハモリは Vocal Harmony Maker に移した）。各パートとミックスは MP3 で保存できる。公開 URL: https://ktkwmr.com/bandstemmixer/ （日本語: /bandstemmixer/ja/）
構成・開発・デプロイの詳細は README.md を参照。

## 共通ベースライン
- 独自機能以外の共通項目は ktkwmr/webapp-baseline（非公開）の WEBAPP_BASELINE.md に従う。
  セッションに無ければ add_repo（read。更新するときは push）で追加して読む。
- 各項目の状態は docs/baseline-status.md に記録する。
- どのアプリにも当てはまる新しい作業・設定・落とし穴が出てきたら、作業の最後に
  ベースラインへの追記案を出す（ユーザーが了承したらベースラインのリポジトリに PR）。
- 独自機能（分離・ミキサー・MP3 保存）の変更だけなら追記は不要。

## このアプリの値
- スラッグ: `bandstemmixer` / ドメイン: `ktkwmr.com` / 言語: en（既定）+ ja（`/ja/`）
- 運営者: ktkwmr / 問い合わせ: GitHub Issues
- Cloudflare Web Analytics token: `5c53079cb9a64d819d1ca53e8533ca63`（ほかのアプリと同じサイト）
- ホスティング: Cloudflare Workers 静的アセット。別 Worker に Route `ktkwmr.com/bandstemmixer*` だけを割り当てる（ベースライン §0 の A）。
  ドメイン直下（トップページ、`robots.txt`、ルートの `sitemap.xml`、ルートの 404）は `ktkwmr/ktkwmr.com`（Worker `ktkwmr-home`）にある。このアプリの sitemap は `/bandstemmixer/sitemap.xml`。

## ルール
- **アプリ名は Stem Splitter**（2026-12-12 に Band Stem Mixer から変更。「バンド」で利用者を狭めていたため）。日本語では「Stem Splitter（AI パート分離ミキサー）」と書く。リポジトリ名・URL のスラッグ `bandstemmixer`・`localStorage` のキー・GA4 のイベント名（`bsm_`）は変えない。
- **同じ作者の曲を分離するアプリと、対象を分ける**: 楽器を弾く人（4 パートを分ける、自分のパートを消して一緒に弾く、耳コピ、MP3 で保存）はこのアプリ。一人で歌の練習をする人は Karaoke Trainer（ktkwmr/KaraokeTrainer）、ハモリとコードは Vocal Harmony Maker、区間のループとテンポの変更は Loop Trainer。「ボーカルを消してカラオケ」は Karaoke Trainer へ案内し、このアプリでは主な使い方として書かない。
- 手で編集するのはアプリ本体 `public/bandstemmixer/index.html`・`separator.js`・`dsp.js`・`mixer.js`・`encoder.js`・`keyshift.js`・`sw.js` と `scripts/`（と `public/_redirects`）。生成ファイル（`public/bandstemmixer/ja/index.html`、情報ページ `<slug>/` とその `ja/`、`public/bandstemmixer/sitemap.xml`）は編集せず、`node scripts/build-ja.mjs` と `node scripts/build-pages.mjs` で作り直す（`--check` で確認）。
- 画面の文言は `index.html` の `I18N`（en / ja）に書き、要素には `data-i18n` / `data-i18n-html` / `data-i18n-attr` を付ける。JS で作る文言は `t()` を使う。子要素を持つ要素に `data-i18n` は付けない（`build-ja.mjs` が止まる）。
- **非営利のまま運営する（広告・有料機能を付けない）。** Demucs のコードは MIT だが、学習済みの重みは MIT の対象外で、Meta は科学研究目的に限って提供している（facebookresearch/demucs#327）。収益化するなら、商用利用できる重みの分離モデルに替えるのが先。重みはリポジトリに入れない（ブラウザが Hugging Face から取得する）。
- モデルは 4 分割の `htdemucs`（timcsy/demucs-web-onnx の `htdemucs_embedded.onnx`、約 172 MB）。6 分割（htdemucs_6s、StemSplit 版）は、ユーザーの PC で読み込み中にメモリ不足になったのでやめた。入力は波形とスペクトログラムの 2 つ、出力は時間側と周波数側の 2 つで、STFT・逆 STFT は `dsp.js`。demucs-web の `prepareModelInput`・`standaloneMask`・`standaloneIspec` と同じ値を出すが（FFT は demucs-web の `fft.js` を jsDelivr から読む）、作業用の配列を最初に 1 回だけ確保して使い回す。demucs-web の関数は区間ごとに約 150 MB を確保し、iPhone 17e で曲の途中でタブが落ちたため。`dsp.js` を変えたら、demucs-web の関数と出力を突き合わせて差が 0 であることを確かめる。
- モデルの URL・キャッシュ名（`MODEL_URL`・`MODEL_CACHE`）は `index.html` と `separator.js` の両方に、ONNX Runtime と demucs-web のバージョンは `separator.js` の `ORT_BASE`・`DEMUCS_WEB` と `sw.js` の `CDN` にある。変えるときは全部を同じ PR で直す。モデルのファイルを変えたら `MODEL_CACHE` の `-v2` を上げ、`sw.js` の `KEEP` も直す。
- 保存は MP3 だけ（192 kbps）。`encoder.js`（ワーカー）が lamejs（`@breezystack/lamejs`、LGPL-3.0）で作る。lamejs は改変せず CDN から別ファイルとして読む（LGPL の条件。改変するなら変更を公開する必要がある）。バージョンは `encoder.js` の `LAME_URL` と `sw.js` の `CDN`。
- 大きなダウンロードの前の確認（Wi-Fi でないときのダイアログ）は `index.html` の `connectionRisk()`・`askNetwork()`。モデルがキャッシュ済みなら出さない。ダウンロード量の表示は `MODEL_MB`・`ENGINE_MB`。
- ページはクロスオリジン分離（`public/_headers` の COOP / COEP require-corp）。ONNX Runtime の複数スレッドと、分離結果を `SharedArrayBuffer` でプレーヤーと共有するのに必要。外部から読むファイルは CORS で読む（`<script type="module">`・`fetch`・`import()`）。CORS でない読み込み（`<img>` の外部画像など）を足すと COEP でブロックされる。
- 利用状況の計測（Cloudflare Zaraz → GA4、同意バナーで同意した人だけ。ベースライン §17）: `usage-events.js`（ベースラインの雛形のコピー。タップ `bsm_tap`・設定の変更 `bsm_change`・滞在時間 `bsm_engaged`）と、主な機能の `track()`（`index.html` の `chooseFile()`・`run()`・`attempt()`（Vocal Harmony Maker の `vhm_open`・`vhm_separate` と同じ）・`rebuild()`（キー）・`saveMp3()`）。ファイル名・曲の音は送らない（種類・長さ・数・結果だけ）。イベントを足したら `docs/analytics.md` の表と GA4 のカスタム定義、送る内容を変えたらプライバシーの説明も直す。
- 外部ホストを足したら `public/_headers` の CSP と、プライバシーの説明（`scripts/pages/privacy.mjs`、アプリ内の `privacy.body`、README）を同じ PR で直す。
- **分離ボタンはない**（2026-11-26、ユーザーの希望。Vocal Harmony Maker と同じ）。ファイルを選ぶと `chooseFile()` が読み込んで、そのまま `run()` で分離を始める（Wi-Fi の確認で「やめておく」なら `net.later.note` で選び直しを案内）。音声ファイルと動画（`accept` に `video/*`・`.mp4`・`.mov`・`.mkv` など。`decodeAudioData` で音声を読む）を開ける。
- 再生は ▶／❚❚ の 1 つのボタン（アイコンだけ、`aria-label`・`title` を切り替え）と ■（`stopBtn`、`stopToStart()` で止めて最初に戻る）。Space で再生／一時停止、Home で停止（ベースライン §9-15）。
- **コードの推定とハモリは Vocal Harmony Maker（ktkwmr/VocalHarmonyMaker、同じ作者）に移した**（2026-11-25、機能を別のアプリに分けるため。`harmony.js`・ピアノロール・コードの編集・ハモリの 2 本は削除）。ユーザーがコードやハモリを求めたら、Vocal Harmony Maker へ案内する（アプリの説明・ガイドの `key` の節・FAQ・how-it-works にリンクあり）。古い記事の URL（`/harmony/`・`/chords-and-key/`）は `public/_redirects` で転送する。`keyshift.js`・`mixer.js`・`encoder.js` は Vocal Harmony Maker にもコピーしてあるので、片方で直した不具合はもう片方にも移す案を出す。
- キーチェンジは `keyshift.js`（ワーカー、パートごとに 1 つ並行）。フェーズボコーダー（ピークの位相固定）で時間を伸ばしてから元の長さに戻す。ベースは FFT 4096、ほかは 2048。ドラムは変えない。ページは分離したままのパート（`orig`）を持ち、キーの変化（`semis`）は音にだけかける。FFT（`makeFft`）は `keyshift.js` の中にある。`keyshift.js` を変えたら、テスト曲を ±n 半音ずらして、音程がちょうど n ずれ、音量が変わらないことを確かめる（Vocal Harmony Maker の `scripts/test/quality.mjs` の方法が使える）。
- ミキサーの設定は `localStorage` の `bandstemmixer-state`（各パートの音量・ミュート、全体の音量。`v: 2`。`v: 1`・`v: 2` の保存のハモリの 2 本の設定は捨てる）。分離の設定は端末ごとに順に試す（`index.html` の `MODES`・`LADDER`）。PC は full（WebGPU があれば GPU、CPU は多スレッド）→ cpu。スマホとメモリ 4 GB 以下の端末は gpu（GPU・メモリ節約）→ cpu（2 スレッド）→ cpu1（1 スレッド）。iPhone の Safari では GPU の作業メモリはタブではなく GPU プロセスが持つので、タブの上限（htdemucs は 1 区間で約 1 GB 使う）に触れにくい。エラーなら同じ分離の中で次の設定に移り、タブごと落ちたら（`bandstemmixer-running` の記録が残る）次に開いたときに `bandstemmixer-crashed` に覚えて、その設定を 30 日飛ばす。ソロは保存しない。分離したパートは保存しない。
- 記事は `scripts/pages/<slug>.mjs`（`guide`・`minus-one`・`learn-by-ear`・`key-change`・`how-it-works`・`better-results`・`faq`）。画面写真は `scripts/pages/shots.mjs` の `img()` で入れる。アプリと共通の値（モデルの大きさ・曲の長さの上限・フェーダーの上限・MP3 のビットレート・区間の長さ）は書き写さず、`scripts/pages/app.mjs` がアプリのファイルから読む（見つからなければビルドが止まる）。記事を足したら `build-pages.mjs` の `PAGES` と、`index.html` の `intro.body` のガイド一覧（英日）にも足す。見た目を変えたら `node scripts/render-guide-images.mjs` で画面写真を撮り直す（架空の曲 `scripts/guide-song.mjs` を使い、`separator.js` を仮の処理に差し替えるので AI モデルは不要。日本語のファイル名はパスではなく buffer で渡す）。
- トップページ（https://ktkwmr.com/）のアプリ一覧に載せたら、アプリ名・説明・アイコン・記事を変えたときに `ktkwmr/ktkwmr.com` の `scripts/pages/home.mjs` を直す PR を別に出す（ベースライン §2-16）。
- 記事を追加・変更したら、PR のプレビューで人間が内容を確認してからマージする（ベースライン §10-7）。確認してほしい点を `docs/article-review.md` に書き、PR 本文にも載せる。記事は広告なし（重みのライセンスのため。記事だけに広告を付けるのも不可）。
- 作業はブランチ → PR → Cloudflare のプレビュービルド確認 → squash マージ。
- 本番サイト・Cloudflare 管理画面・外部 CDN・Hugging Face にはこの環境から届かないことが多い。確かめられなかったことは「未確認」と書き、ユーザーに確認手順を伝える。動作確認は、同じ入出力（波形 [1,2,343980] とスペクトログラム [1,4,2048,336] → 時間側 [1,4,2,343980] と周波数側 [1,4,4,2048,336]）の小さな偽モデルと、npm の onnxruntime-web・demucs-web を Playwright の `context.route` で返して行う（ベースライン §12-11）。
