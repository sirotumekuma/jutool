# ju!tools

学校生活向けの静的Webツール集です。ビルドツールを使わず、ブラウザで直接公開できます。

## 構成

- `index.html` / `jucount.html` / `memo.html` / `ju-reminder.html` - 公開ページ
- `ju-tools.html` - 追加ツールを `app` パラメータで切り替えるページ
- `ju-japanese.html` - 国語ツール。対義語変換を収録
- `privacy.html` / `terms.html` - 利用規約ページ
- `assets/css/` - スタイルシート
- `assets/js/` - 共有・ページ別スクリプト
- `assets/images/` - アイコンと画像
- `vendor/` - 外部ライブラリ
- `ju-tools-sw.js` - PWAのサービスワーカー（サイトルートに配置）
- `ju-tools.webmanifest` - PWAマニフェスト（サイトルートに配置）

## 互換ページ

- `jutool.html`
- `jutools.html`

これらは旧ページ名として残しており、現在は `index.html` にリダイレクトします。
