# 日本語レッスン

韓国語話者のための日本語学習教材サイトです。初級・中級・上級の文法、会話、読み物、ビジネス日本語、旅行会話、語彙帳、五十音表の音声などを、レベル別・シーン別にまとめています。

- 公開URL: https://takako-japanese.github.io/
- 構成: ビルド不要の素の HTML + CSS + JavaScript + JSON + MP3（GitHub Pages でそのまま配信）

## ページ構成

| ページ | 内容 |
| --- | --- |
| `index.html` | トップ（サイト内検索・目的別カード・件数サマリー） |
| `levels/index.html` | レベル別の入口 |
| `levels/beginner.html` | 初級：五十音表（音声再生・発音コーチング）／数字・助数詞／位置表現（イラスト付きSVG）／複合動詞／文法30／会話6／比較表10／助詞一覧 |
| `levels/intermediate.html` | 中級：文法・表現35（表現・文法15＋文法ノート20）／会話6／読み物8 |
| `levels/advanced.html` | 上級：文法5／会話3＋ディスカッション4／読み物4 |
| `scenes/index.html` | シーン別の入口 |
| `scenes/travel.html` | 旅行：3泊4日のシーン別会話11／リアル表現11テーマ（79表現）／旅行用語集72語 |
| `scenes/business.html` | ビジネス：会話4／敬語ガイド／記事4／✉️メール（2026年実務テンプレ8種）／💬チャット（2026年実務テンプレ8種）／ミーティング（オンライン会議の表現つき）／プレゼンテーション／グラフ説明6 |
| `scenes/drama.html` | ドラマ・映画：12教材 |
| `scenes/news.html` | ニュース記事：雑学記事5本（要約・語彙・質問・元記事リンク） |
| `tools/index.html` | 辞書・ツールの入口（語彙帳・い形容詞・な形容詞・敬語早見表・助詞・数字・旅行用語集・五十音表） |
| `tools/vocab.html` | 語彙帳：192語（レベル別・ジャンル別・検索・テスト）＋ 🎨 い形容詞・な形容詞（`?sub=adj`、テーマ別・活用早見表・検索・テスト） |
| `jlpt/index.html` | JLPT：N3〜N1 2027年 予想試験問題1・2・3（全210問・3回分：予想試験問題1は各レベル50問、予想試験問題2・3は各レベル10問）／全体問題（模擬セット・まとめて採点／1問ずつ即解説）・カテゴリー別（文字・語彙・文法・読解・間違えた問題だけ）／韓国語解説つき |

各ページのサブ表示は URL の `?sub=` で直接開けます（例：`levels/beginner.html?sub=joshi`、`levels/beginner.html?sub=position`、`levels/beginner.html?sub=compound`、`scenes/business.html?sub=graph`、`scenes/business.html?sub=email`、`scenes/business.html?sub=chat`、`scenes/travel.html?sub=terms`、`scenes/travel.html?sub=real`、`tools/vocab.html?sub=adj`）。

トップ最上段の検索バーはサイト内検索です（`assets/js/home-search.js`）。語彙帳・い形容詞・な形容詞・五十音・数字・位置表現・複合動詞・助詞・初級／中級／上級の文法と読み物・ドラマ・ニュース・ビジネス・旅行の各データを横断して検索し、結果から各ページの該当タブへ移動します。`?q=` で検索語を引き継げるページ：`levels/beginner.html?sub=grammar&q=…`、`levels/intermediate.html?sub=grammar&q=…`、`levels/intermediate.html?sub=readings&q=…`、`levels/advanced.html?sub=readings&q=…`、`scenes/travel.html?sub=terms&q=…`、`tools/vocab.html?q=…`、`tools/vocab.html?sub=adj&q=…`。

## フォルダ構成

```
.
├── index.html
├── favicon.svg
├── .nojekyll
├── levels/       … 初級・中級・上級
├── scenes/       … 旅行・ビジネス・ドラマ・映画・ニュース記事
├── tools/        … 語彙帳・辞書ツール
├── jlpt/         … JLPT 予想試験問題（N3・N2・N1）
├── data/
│   ├── portal-data.json   … 教材データ（読み物・文法・会話・ビジネス・ドラマ・ニュースなど）
│   ├── gojuon.json        … 五十音表（104音）と発音コーチング
│   ├── joshi.json         … 助詞一覧
│   ├── numbers.json       … 数字・助数詞・カレンダー
│   ├── position.json      … 位置表現（17語・部屋の地図・文型・使い分け）
│   ├── compound.json      … 複合動詞（後項動詞28個・4カテゴリ）
│   ├── business-2026.json … ビジネス2026年実務表現（メール・チャット・オンライン会議）
│   ├── travel.json        … 旅行会話11シーン・リアル表現11テーマ（79表現）と旅行用語72語
│   ├── adjectives.json    … い形容詞・な形容詞の語彙リスト（い形容詞57語・な形容詞40語・い終わりのな形容詞6語・活用早見表）
│   └── jlpt-practice.json … JLPT 予想試験問題（exams[] の回次構造。exam-2027-01＝2027年 予想試験問題1、N3・N2・N1 各50問・計150問／exam-2027-02＝2027年 予想試験問題2、各10問・計30問／exam-2027-03＝2027年 予想試験問題3、各10問・計30問。累計210問・3回分。日本語＋韓国語解説）
├── audio/        … 五十音表の音声（MP3・74ファイル）
└── assets/
    ├── css/site.css      … 共通スタイル（アイボリー×ミント・ティール）
    ├── css/jlpt.css      … JLPT 予想試験問題ページのスタイル
    └── js/
        ├── site-config.js  … サイト名・説明などの共通設定
        ├── core.js         … データ読み込み・共通ナビ・文字サイズ切替・進捗保存
        ├── common-ui.js    … 共通の描画パーツ（比較表・文法解説・会話本文・語彙カード）
        ├── home.js         … トップ／入口ページの件数表示
        ├── home-search.js  … トップページのサイト内検索
        ├── beginner.js     … 初級ページ
        ├── level-pages.js  … 中級・上級ページ
        ├── travel.js       … 旅行ページ
        ├── business.js     … ビジネスページ
        ├── drama.js        … ドラマ・映画ページ
        ├── news.js         … ニュース記事ページ
        ├── vocab.js        … 語彙帳ページ（192語＋タブ切替）
        ├── adjectives.js   … 語彙帳「い形容詞・な形容詞」タブ
        └── jlpt.js         … JLPT 予想試験問題ページ（全体問題／カテゴリー別・即解説／まとめて採点・成績保存 jlpt:practice:v1）
```

## 編集のメモ

- サイト名・キャッチコピーは `assets/js/site-config.js` にまとめています。各ページの `<title>` も変える場合は HTML を直接書き換えてください。
- 教材データは `data/*.json` を編集します（ページは `fetch` で読み込みます）。
- 学習の進み具合（「授業済」「覚える」）は、各訪問者のブラウザの `localStorage` に保存されます。サーバーには送信しません。
- 画像・外部ライブラリは使っていません（グラフはインラインSVG、アイコンは絵文字、faviconはSVG）。
- 読み物・ニュース記事は著作権に配慮し、本文の転載ではなく、要約・語彙・質問と元記事リンクで紹介しています。ドラマ・映画はオリジナル会話です。
