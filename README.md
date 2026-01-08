# W4D0 SAAS KIT

Cloudflare Workers向けSaaSスターターキット ⚡

**安価で本格的なインフラ**をすぐに使える。DB・ストレージ・エッジサーバーがCloudflareの無料枠で揃う。有料枠でも月5ドル～始められる！圧倒的に安い！

## 🛠 技術スタック

| | |
|---|---|
| ⚡ Cloudflare Workers | エッジで動くサーバーレス |
| 🚀 React Router v7 | SSR対応フルスタック |
| 🎨 HeroUI + Tailwind v4 | モダンUI |
| 🗄️ D1 + Drizzle | SQLiteデータベース |
| 📦 R2 | オブジェクトストレージ |

## 🚀 クイックスタート

```bash
npm install                 # 一度だけでOK
npm run db:migrate:local    # 一度だけでOK ローカルDBを生成
npm run db:seed             # テストデータ投入（任意）
npm run dev
```

http://localhost:5173 で起動。

DBのスキーマを変えたい場合

```bash
npm run db:generate       # スキーマ変更後にマイグレーション生成
npm run db:migrate:local  # ローカルD1に適用
```

スキーマは `app/infra/database/schema.ts` で定義。  
ローカルDBは `.wrangler/state/v3/d1/*.sqlite` に生成（VSCode拡張「SQLite Viewer」で確認可能）。

## ☁️ 本番環境セットアップ

### 1. wrangler.jsonc を設定

`wrangler.jsonc` を参照してCloudflareリソースを設定。

### 2. GitHubにプッシュ

このプロジェクトをGitHubにプッシュ。

### 3. Cloudflare DashboardでGitHub連携

Workers & Pages → GitHubリポジトリを接続

## 🚀 デプロイ

GitHubへのプッシュで自動デプロイ。

DBの本番適用は以下のコマンドでできる

```bash
npm run db:generate       # スキーマからマイグレーション生成
npm run db:migrate:remote # 本番D1に適用
```

スキーマは `app/infra/database/schema.ts` で定義。

## 🎨 スタイルガイド

`app/app.css` でCSS変数を定義。ダークモードは `prefers-color-scheme` のみで自動切替。

```css
--background   /* 背景 */
--foreground   /* テキスト */
--muted        /* 薄い背景（ボーダーなど） */
--muted-foreground  /* 薄いテキスト */
--primary      /* 強調（見出し） */
--accent       /* アクセント色 */
```

### ユーティリティ

Tailwind v4 + HeroUI。よく使うクラス：

```
text-primary        # 見出し
text-muted-foreground  # 補足テキスト
border-muted        # 薄いボーダー
bg-background       # 背景色
```
