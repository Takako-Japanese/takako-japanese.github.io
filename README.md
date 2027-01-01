# 日本語レッスン

韓国語話者のための日本語学習教材サイトです。初級・中級・上級の文法、会話、コラム、ビジネス日本語、旅行会話、語彙帳、オノマトペ、漢字の音読み・訓読み、五十音表の音声などを、レベル別・シーン別にまとめています。

- 公開URL: https://takako-japanese.github.io/
- 構成: ビルド不要の素の HTML + CSS + JavaScript + JSON + MP3（GitHub Pages でそのまま配信）
- 全16ページ（トップ／レベル別4／シーン別6／辞書・ツール4／JLPT 1）

## ページ構成

| ページ | 内容 |
| --- | --- |
| `index.html` | トップ（サイト内検索・はじめての方へのクイック入口・目的別カード4つ・件数サマリー21項目） |
| `levels/index.html` | レベル別の入口（初級・中級・上級のカード）＋ 📖 毎朝のコラムアーカイブ（中級・上級、`data/daily-readings.json`） |
| `levels/beginner.html` | 初級：五十音表（104音・音声再生・発音コーチング10）／数字・助数詞／位置表現17語／複合動詞28語／文法32／比較表12（⑤相対敬語・⑥使い分けペア8組を含む）／会話6／助詞一覧20 |
| `levels/intermediate.html` | 中級：文法・表現35（表現・文法15＋文法ノート20）／会話8／コラム8／🗣️ ディスカッション60テーマ（6カテゴリ）／💬 ネイティブ表現12レッスン（`?sub=native`）／40分コラム5本（`?sub=reading40`、`data/weekly-readings.json`） |
| `levels/advanced.html` | 上級：文法5／会話4／🗣️ ディスカッション180テーマ（9カテゴリ・年次タブ）／コラム4 |
| `scenes/index.html` | シーン別の入口 |
| `scenes/travel.html` | 旅行：3泊4日のシーン別会話11／リアル表現11テーマ（79表現）／旅行用語集72語／ネット予約表現70語 |
| `scenes/business.html` | ビジネス：会話4／敬語ガイド／記事4／✉️メール（2026年実務テンプレ8種）／💬チャット（2026年実務テンプレ8種）／ミーティング（オンライン会議の表現つき）／プレゼンテーション／グラフ説明6 |
| `scenes/drama.html` | ドラマ・映画：作品別会話教材15＋すぐ使える日常セリフ54（初級19・中級21・上級14・6カテゴリ） |
| `scenes/news.html` | ニュース記事：📰 毎朝のニュース15本（`data/daily-news.json`）＋ 📖 雑学記事6本（要約・語彙・質問・元記事リンク） |
| `scenes/graph30.html` | 上級グラフ説明・口頭練習30選（6分野×5テーマ、`data/graph30.json`） |
| `tools/index.html` | 辞書・ツールの入口（クイック入口＋語彙帳・い形容詞・な形容詞・オノマトペ82語・漢字音訓入門・敬語早見表・助詞・数字・旅行用語集・五十音表のカード） |
| `tools/vocab.html` | 語彙帳：200語（初級24・中級64・上級32・ビジネス32・ニュース48、レベル別・ジャンル別・検索・テスト）＋ 🎨 い形容詞・な形容詞（`?sub=adj`、97語＝い形容詞57・な形容詞40・い終わり6） |
| `tools/onomatopoeia.html` | 🔊 オノマトペ82語（5カテゴリ：4カテゴリ×10語＋📱 ウェブトゥーン・漫画42語・強弱ペア9組・検索・「覚えた」保存 `onomatopoeia:done:v1`） |
| `tools/kanji-reading.html` | 🈴 漢字の音読み・訓読み入門（3分ルール・同字異読12字・ミニクイズ6問） |
| `jlpt/index.html` | JLPT：N3〜N1 2027年 予想試験問題1・2・3・4・5・6（全900問・6回分：予想試験問題1・2・3・4・5・6とも各レベル50問）／全体問題（模擬セット・まとめて採点／1問ずつ即解説）・カテゴリー別（文字・語彙・文法・読解・間違えた問題だけ）／韓国語解説つき |

各ページのサブ表示は URL の `?sub=` で直接開けます（例：`levels/beginner.html?sub=joshi`、`levels/beginner.html?sub=position`、`levels/beginner.html?sub=compound`、`levels/beginner.html?sub=compare`、`levels/intermediate.html?sub=discussion`、`levels/intermediate.html?sub=native`、`levels/advanced.html?sub=discussion`、`scenes/business.html?sub=graph`、`scenes/business.html?sub=email`、`scenes/business.html?sub=chat`、`scenes/travel.html?sub=terms`、`scenes/travel.html?sub=real`、`tools/vocab.html?sub=adj`）。

トップ最上段の検索バーはサイト内検索です（`assets/js/home-search.js`）。語彙帳・い形容詞・な形容詞・五十音・数字・位置表現・複合動詞・助詞・初級／中級／上級の文法とコラム・中級ネイティブ表現・ドラマ・ニュース・ビジネス・旅行・オノマトペ82語・漢字音訓12字（ルール・法則・例外・クイズ含む）の各データを横断して検索し、結果から各ページの該当タブへ移動します。`?q=` で検索語を引き継げるページ：`levels/beginner.html?sub=grammar&q=…`、`levels/intermediate.html?sub=grammar&q=…`、`levels/intermediate.html?sub=readings&q=…`、`levels/intermediate.html?sub=native&q=…`、`levels/advanced.html?sub=readings&q=…`、`scenes/travel.html?sub=terms&q=…`、`tools/vocab.html?q=…`、`tools/vocab.html?sub=adj&q=…`、`tools/onomatopoeia.html?q=…`、`tools/kanji-reading.html?q=…`。

件数表示は `assets/js/home.js` が `data/*.json` から計算して `[data-count]` に反映します（静的値はフォールバック）。韓国語／日本語切替は全ページ右上（`assets/js/i18n.js`、`localStorage` `site:lang`、`?lang=ko`）。

色別チップ（`.hp-chip` / `.hp-c-*`）は低彩度・マットなパステル／くすみカラー（ライト・ダーク両対応、アイコンは淡い同系ティント＋やわらかい文字色）。トップ「目的から探す」・レベル別ハブ・シーン別ハブ・辞書・ツールハブの各カードから、`?sub=` / `?level=` / `#hash` 付きの直リンクチップで主要ページ・タブへ1クリックで移動できます（`.hp-chip-s` は密集用の小さめチップ）。

全ページ共通のフローティング復帰ボタン（`assets/js/core.js`・`.site-float-nav`）：トップ以外では画面右下に「← 戻る」を常時表示、240px以上スクロールすると「↑ 上へ」がふわっと表示されます（同じサイト内から来たなら `history.back()`、直リンク時は安全な親ハブへ）。

## フォルダ構成

```
.
├── index.html
├── favicon.svg
├── .nojekyll
├── levels/       … レベル別ハブ・初級・中級・上級
├── scenes/       … 旅行・ビジネス・ドラマ・映画・ニュース記事・グラフ説明30選
├── tools/        … 辞書・ツールハブ・語彙帳・オノマトペ・漢字音訓入門
├── jlpt/         … JLPT 予想試験問題（N3・N2・N1）
├── data/
│   ├── portal-data.json     … 教材データ（コラム・文法・会話・ビジネス・ドラマ・ニュース・初級文法・比較表・中級表現など）
│   ├── gojuon.json          … 五十音表（104音）と発音コーチング10
│   ├── joshi.json           … 助詞一覧20＋使い分け4組
│   ├── numbers.json         … 数字・助数詞・カレンダー
│   ├── position.json        … 位置表現（17語・部屋の地図・文型・使い分け）
│   ├── compound.json        … 複合動詞（後項動詞28個・4カテゴリ）
│   ├── business-2026.json   … ビジネス2026年実務表現（メール・チャット・オンライン会議）
│   ├── travel.json          … 旅行会話11シーン・リアル表現11テーマ（79表現）と旅行用語72語
│   ├── travel-booking.json  … 旅行ネット予約70表現（6カテゴリ）＋予約前チェックリスト
│   ├── adjectives.json      … い形容詞・な形容詞の語彙リスト（い形容詞57語・な形容詞40語・い終わりのな形容詞6語・活用早見表）
│   ├── mid-native.json      … 中級 ネイティブ表現12レッスン（4カテゴリ）
│   ├── mid-discussions.json … 中級ディスカッション60テーマ（6カテゴリ×10）＋言い換えガイド
│   ├── discussions.json     … 上級ディスカッション180テーマ（9カテゴリ・年次・意見フレーズ20）
│   ├── daily-readings.json  … 毎朝のコラムアーカイブ（中級・上級）
│   ├── weekly-readings.json … 中級 40分コラム5本
│   ├── daily-news.json      … 毎朝のニュース15本（7ジャンル）
│   ├── drama-daily.json     … すぐ使える日常セリフ54（初級19・中級21・上級14・6カテゴリ）
│   ├── onomatopoeia.json    … オノマトペ82語（5カテゴリ：4カテゴリ×10語＋ウェブトゥーン・漫画42語・強弱ペア9組）
│   ├── kanji-reading.json   … 漢字の音読み・訓読み入門（ルール3・法則3・注意2・同字異読12字・クイズ6問）
│   ├── graph30.json         … 上級グラフ説明30選（6分野×5テーマ）
│   └── jlpt-practice.json   … JLPT 予想試験問題（exams[] の回次構造。exam-2027-01＝2027年 予想試験問題1、N3・N2・N1 各50問・計150問／exam-2027-02＝2027年 予想試験問題2、各50問・計150問／exam-2027-03＝2027年 予想試験問題3、各50問・計150問／exam-2027-04＝2027年 予想試験問題4、各50問・計150問／exam-2027-05＝2027年 予想試験問題5、各50問・計150問／exam-2027-06＝2027年 予想試験問題6、各50問・計150問。累計900問・6回分。日本語＋韓国語解説）
├── audio/        … 五十音表の音声（MP3・104ファイル、001_a.mp3〜104_pyo.mp3）
└── assets/
    ├── css/site.css           … 共通スタイル（アイボリー×ミント・ティール）
    ├── css/jlpt.css           … JLPT 予想試験問題ページのスタイル
    ├── css/mid-native.css     … 中級ネイティブ表現のスタイル
    ├── css/onomatopoeia.css   … オノマトペページのスタイル
    ├── css/kanji-reading.css  … 漢字音訓入門ページのスタイル
    ├── css/weekly-readings.css… 40分コラムのスタイル
    └── js/
        ├── site-config.js     … サイト名・説明などの共通設定
        ├── core.js            … データ読み込み・共通ナビ・文字サイズ切替・進捗保存・「前のページへ戻る」・フローティング復帰ボタン（← 戻る／↑ 上へ）
        ├── i18n.js            … 한국어 / 日本語 表示切替（UI文言・ジャンル名の翻訳辞書）
        ├── common-ui.js       … 共通の描画パーツ（比較表・文法解説・会話本文・語彙カード）
        ├── home.js            … トップ／入口ページの件数表示（data-count）
        ├── home-search.js     … トップページのサイト内検索（全教材の横断インデックス）
        ├── beginner.js        … 初級ページ
        ├── level-pages.js     … 中級・上級ページ
        ├── mid-native.js      … 中級「💬 ネイティブ表現」タブ
        ├── mid-discussions.js … 中級「🗣️ ディスカッション」タブ
        ├── daily-readings.js  … レベル別ハブの毎朝のコラムアーカイブ
        ├── weekly-readings.js … 中級 40分コラム
        ├── travel.js          … 旅行ページ
        ├── business.js        … ビジネスページ
        ├── drama.js           … ドラマ・映画ページ
        ├── news.js            … ニュース記事ページ
        ├── graph30.js         … 上級グラフ説明30選ページ
        ├── vocab.js           … 語彙帳ページ（200語＋タブ切替）
        ├── adjectives.js      … 語彙帳「い形容詞・な形容詞」タブ
        ├── onomatopoeia.js    … オノマトペ82語ページ
        ├── kanji-reading.js   … 漢字の音読み・訓読み入門ページ
        └── jlpt.js            … JLPT 予想試験問題ページ（全体問題／カテゴリー別・即解説／まとめて採点・成績保存 jlpt:practice:v1）
```

## 編集のメモ

- サイト名・キャッチコピーは `assets/js/site-config.js` にまとめています。各ページの `<title>` も変える場合は HTML を直接書き換えてください。
- 教材データは `data/*.json` を編集します（ページは `fetch` で読み込みます）。
- 件数は `data-count` 属性で自動反映されます。静的値も最新の実データ件数に合わせておくと、読み込み前の表示が崩れません。
- 学習の進み具合（「授業済」「覚える」「覚えた」）は、各訪問者のブラウザの `localStorage` に保存されます。サーバーには送信しません。
- 画像・外部ライブラリは使っていません（グラフはインラインSVG、アイコンは絵文字、faviconはSVG）。
- コラム・ニュース記事は著作権に配慮し、本文の転載ではなく、要約・語彙・質問と元記事リンクで紹介しています。ドラマ・映画はオリジナル会話です。
- 更新手順：対象ファイルだけを明示して `git add` → `commit` → `git pull --rebase --autostash origin main` → `git push origin main` → GitHub Pages のビルド完了（`status: built`）と HTTP 200 を確認。
