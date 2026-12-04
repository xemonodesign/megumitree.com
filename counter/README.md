# ハートの数の置き場所

GitHub Pages だけでは「みんなが押した数」を貯められないので、数だけを Cloudflare Workers（無料枠）に置く。
2026-11-30 に Cloudflare の「xemono inc」アカウントへ出した： https://megumitree-hearts.xemono-inc.workers.dev
この URL を `content.js` の `HEART_API` に入れてある。空にすると、見ている人のブラウザの中だけで数える形に戻る。

## 出し直し方（`worker.js` を直したとき。KV はもう作ってあるので `wrangler deploy` だけでよい）

```bash
cd counter
```

```bash
npx wrangler login
```

```bash
npx wrangler kv namespace create HEARTS
```

出てきた `id` を `wrangler.toml` に入れてから:

```bash
npx wrangler deploy
```

出てきた URL（`https://megumitree-hearts.<アカウント>.workers.dev`）を、`content.js` の `HEART_API` に入れる。

## 見た人の数

- `https://megumitree-hearts.xemono-inc.workers.dev/stats` をブラウザで開くと、数が出る
    - `open`：ページを開いた回数、`start`：再生ボタンを押した回数、`end`：一番下まで見た回数
    - それぞれ `total`（合計）と `days`（日本時間の日ごと）
- Cloudflare の画面なら、Workers & Pages → KV → HEARTS → `stats` の中身が同じもの
- 数えるのは回数だけ。同じ人が2回開けば2。だれが見たかは貯めていない

## 知っておくこと

- 押せるのは `worker.js` の `ORIGINS` に書いたサイトからだけ。公開先の URL が変わったらここを直す。
- 連打の制限は入れていない（「押せば押すほどいい」ので）。荒らされたら Cloudflare 側でレート制限をかける。
