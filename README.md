# megumitree

とりいめぐみの自己紹介サイト。siki sokdo が、作ったものの面白がり方を案内する。
ビルドなしの静的サイトで、このフォルダをそのまま GitHub Pages に置けば動く。

## ローカルで見る

```bash
python3 -m http.server 4174
```

http://localhost:4174 を開く（`file://` で直接開くと動かない）。

## どこを直すか

- `content.js` — 原稿、原稿末尾のボタン、経歴（印刷とテキスト版に出る）、siki の反応の台詞、ハートの置き場所のURL
- `main.js` — スクロール、動画、読み上げ、siki の反応、ハート、印刷、テキスト版
- `style.css` — 3分割とスマホ版、印刷のレイアウト
- `assets/movie/` — 真ん中の動画（`<id>.mp4`）と、印刷のサムネ（`<id>.jpg`）
- `assets/siki/` — siki の表情（元の絵は `siki/`、公開しない）
- `assets/voice/` — 読み上げの mp3
- `assets/chisei/` — 知性の絵（かしこ研サイトのもの）。知性の回だけ siki の横に出て、「知性」と聞こえるたびに「はい」
- `assets/hibot/` — はいロボの絵と相槌の音（かしこ研サイトのもの）。はいロボの回だけ siki の横に出る
- `NOTICE.txt` — Fish Audio のライセンス表示。消さない
- `counter/` — ハートの数を貯める置き場所（まだ出していない）

## 動画を差し替える

元の動画を `movie/<id>.mov` に置いて（公開しない）、音なしの軽い mp4 とサムネにする。

```bash
id=about; ffmpeg -y -i movie/$id.mov -an -vf "scale='if(gt(iw,ih),-2,720)':'if(gt(iw,ih),720,-2)',fps=30" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart assets/movie/$id.mp4 && ffmpeg -y -ss 2 -i assets/movie/$id.mp4 -frames:v 1 -q:v 4 assets/movie/$id.jpg
```

横長の動画は縦長に切り抜いて映す。切り抜く中心は `content.js` の `focus`（左右% 上下%）。

## 音声を作り直す

声は Fish Audio S2 Pro（mlx 版、`~/niseakane` の環境）で、`voice_ref/torii_speech2.m4a`（公開しない）を真似させ、できた声を1.2倍速にしている。
原稿（`content.js`）を直したら、読ませる文を書き出してから合成する。

```bash
node tools/voice-text.mjs
```

```bash
HF_HUB_OFFLINE=1 ~/niseakane/.venv/bin/python tools/tts_fish.py
```

`assets/voice/<名前>.mp3` と、字幕を声に合わせるための `timing.json` ができる。
タイトルコールだけの短い `title-<名前>.mp3` もいっしょにできる（サイトが先に取っておいて、スクロールした瞬間に鳴らす）。
名前を後ろに付けるとその分だけ作り直す（例：`... tts_fish.py about react-heart-0`）。
読みまちがいは `tools/tts_fish.py` の `READ`、真似させる元の声は `REF` と `REF_TEXT`、速さは `TEMPO`、言い方を変えたいときは `SEED` を直す。
サイトに載せるなら「Built with Fish Audio」の表示が要る（Fish Audio Research License）。
GPU（Metal）を使うので、サンドボックスの中からは動かない。

未決のことは `question.md`。

## 検索エンジンと LLM のための文

ページは JS で動くので、JS を動かさない読み手のために同じ原稿を別の形でも置いている。
`content.js` / `content.en.js` を直したら `node tools/static-text.mjs` を打ち直す。

- `text.md`・`en/text.md`：全文
- `llms.txt`：サイトの説明と全文の場所
- `index.html`・`en/index.html` の `<noscript>`：全文（`<!-- static:start -->` の中。手で書かない）
- `sitemap.xml`・`robots.txt`、head の canonical / hreflang / JSON-LD
