// 原稿はここだけを直す。
// lines: siki が読む行（'' は段落の区切り）。links: 原稿末尾のボタン。
// 真ん中の動画は assets/movie/<id>.mp4。focus は横長の動画を縦に切り抜くときの中心（左右% 上下%）。
// 音声は assets/voice/<id>.mp3 を置くと再生される（なければ字幕だけ進む）。

export const SITE = 'megumitree.com';

// ハートを数える置き場所のURL（counter/ を Cloudflare に出したあとで入れる）。
// 空のあいだは、見ている人のブラウザの中だけで数える。
export const HEART_API = 'https://megumitree-hearts.xemono-inc.workers.dev';

export const SECTIONS = [
  {
    id: 'about',
    toc: 'このサイトは？',
    title: 'このサイトは？',
    lines: [
      'こんにちは、siki sokdo（しきそくど）です',
      'これからこのページを案内しますからね',
      'このページは作者とりいが作ったものの面白がり方を解説するためのものです',
      '真ん中の動画をスクロールして次のページに進んでね',
      '',
      '上の方に印刷ボタンとテキスト版ボタンがあるから、お急ぎの方はそっちを押してくださいね',
    ],
    links: [],
  },
  {
    id: 'wandow',
    credit: '制作・Xemono',
    toc: 'ワンドウ',
    title: 'Wandow ワンドウ',
    lines: [
      'こいつはMacの生態系に適合したかわいい生き物のワンドウです！',
      '矢印で撫でてもらうのが大好き！',
      'めちゃくちゃMacに溶け込んでてウザくないのに、カーソルが乗るたびにすごく嬉しそうにします。かわいいね',
      'こういうペットみたいなのって放置するとかわいそうになりやすいんだけど、こいつはウィンドウに囲まれて快適にしています。',
      'Macユーザーの方はぜひかわいがってあげてください',
    ],
    links: [
      { label: '無料でダウンロード', href: 'https://apps.apple.com/us/app/wandow/id6760296752' },
      { label: 'メディアの紹介', href: 'https://news.denfaminicogamer.jp/news/2603242e' },
    ],
  },
  {
    id: 'newki',
    focus: '0% 50%', // 左のアイコンが切れないよう、右を切る
    credit: '制作・Xemono',
    toc: 'ニュー木',
    title: 'ニュー木',
    lines: [
      'インターネットって基本的に人間しかいなくて嫌じゃないですか？',
      '最近はAIもいるらしいけど、大差ないよね。',
      'こいつはインターネットに接続できる新しい木、ニュー木です',
      'Discordで遊べます',
      '木、と呼ぶと　あ　と返事して、しばらく経ってから夢か、といいます',
      'こいつはどこかで白黒の夢を見ているんだね。',
      '昔の画像生成AIを触っていると、待たされる割にボヤボヤの絵しか出てこなくて、それがいいなあと思ってこういう木になりました。',
      'ニュー木、こいつのいる荒野のことを、人々はたまに思い出すと良い。',
    ],
    links: [
      { label: 'ニュー木を詳しく', href: 'https://kashiko.xemono.life/#robot/newki' },
    ],
  },
  {
    id: 'hibot',
    credit: '制作・Xemono',
    toc: 'はいロボ',
    title: 'はいロボ',
    lines: [
      'はいロボは通話にくるロボです。',
      '人間の話の合間に、プといいます。',
      '相槌を打ってくれるかわいいハトのロボです',
      'ツッコミとか質問って、基本的に話の内容を理解していないとできなくて、相槌だけなら実はタイミングだけあってればそれっぽく聞こえてしまう。',
      'かわいいロボがそれをしてくれるといいなと思って作りました。',
      'ぜひDiscordで遊んでみてください！',
    ],
    links: [
      { label: 'はいロボを詳しく', href: 'https://kashiko.xemono.life/#robot/hibot' },
    ],
  },
  {
    id: 'chisei',
    focus: '0% 50%', // 左のアイコンが切れないよう、右を切る
    credit: '制作・Xemono',
    toc: '知性bot',
    title: '知性bot',
    lines: [
      '知性は人の言葉を学習して真似するトカゲ型のおしゃべりbotです。',
      'Xemono社の経営を救ったポンコツヒーロー。',
      'かわいくて、基本的にランダムな返事を返すだけなのに、不思議と場が優しくなる奇跡みたいな存在です。',
      '身内での遊びサーバーにおすすめ。',
      '雑な話とかもしやすくなります。',
      '無料で結構喋るので、ぜひDiscordで遊んでみてね',
    ],
    links: [
      { label: '知性を詳しく', href: 'https://kashiko.xemono.life/#robot/chisei' },
    ],
  },
  {
    id: 'xemono',
    toc: 'Xemono社',
    title: 'Xemono社',
    lines: [
      '普通の会社が昼型すぎて耐えきれなかったとりいによって作られた小さいデザイン会社です。3~5人ぐらいでやってます。',
      '今まで作ったものは公式サイトとかで見てね。',
      'noteもあります',
    ],
    links: [
      { label: '公式サイト', href: 'https://xemono.life' },
      { label: 'note', href: 'https://note.com/xemono' },
    ],
  },
  {
    id: 'torii',
    focus: '50% 50%', // 石が真ん中
    toc: 'とりいについて',
    title: 'とりいについて',
    lines: [
      'このサイトを作ったのはとりいめぐみです。',
      'とりいはXemono社の代表で、ゲームやUIやまだないもののデザインをしています。',
      'プロトタイプの仕事と与太話が一番好きだと言っている。',
      '',
      '世界におもろい余白をたくさん作りたいらしいです。',
      '',
      '趣味は音楽、散歩、お茶、折紙。',
      '深夜に酔っ払いが叫んでいる街が好きなので、好きな街は下北沢',
      '',
      '履歴書みたいなやつは右上の印刷ボタンから出るから、押してね',
    ],
    links: [
      { label: '本人のブログ', href: 'https://noubrain.hateblo.jp' },
      { label: '本人のSNS', href: 'https://x.com/kinakobooster' },
    ],
    // 読まないけど、印刷とテキスト版には出る
    printOnly: [
      '1991年神奈川県川崎市生。転勤族。',
      '人の願望を聞いて動くものを作るのが得意。',
      '2010年東京大学理科一類入学、2015年文学部宗教学宗教史学卒業。',
      '性格はとてもいい。',
    ],
  },
];

// クレジット。siki は siki をクリックすると出る。voice は目次の下・テキスト版・印刷に出る
export const CREDITS = {
  siki: 'キャラクターデザイン・@saetsukura',
  voice: '音声・Fish Audio S2 Pro（Built with Fish Audio）',
};

// siki の絵は assets/siki/<ポーズ>-<表情>.png。
//   ポーズ：base（通常）/ hand（指さし）/ pc（PC）/ pchand（PCと指さし）
//   表情：normal / smile / wry（苦笑）/ look（PCを見る。pc と pchand だけ）/ blink / blinksmile（目閉じ）
// 喋っているあいだ、行が変わるたびにここから順ぐりに選ぶ
export const TALK_FACES = [
  'hand-smile', 'base-normal', 'pc-look', 'pchand-smile', 'base-smile', 'hand-normal',
  'pc-normal', 'pchand-normal', 'pc-smile', 'hand-wry', 'pchand-look', 'base-wry',
];

// siki の反応。同じ台詞が続かないよう、texts から毎回ちがうものを選ぶ。faces も毎回どれか。
// 音声は assets/voice/react-<key>-<番号>.mp3（番号は texts の並び順、0から。足すときは末尾に）。
// voice: false のものは吹き出しだけで、声は出さない（マウスオンの反応）。
export const REACTIONS = {
  // スクロールして次へ行ったとき
  scroll: {
    faces: ['base-wry', 'hand-wry', 'pc-wry', 'pchand-wry', 'base-blink', 'pc-blink'],
    texts: ['おおっ', 'おっと', 'おお', '次ね', 'はいはい、次', 'あ、行くのね', '切り替え早いね', '次いこ、次', 'ほい', 'そっちね',
      'あわわ', 'あわわわ', 'わわっ', 'おっとっと、待って'],
  },
  // 高速スクロール
  fast: {
    faces: ['hand-wry', 'pchand-wry', 'base-blink'],
    texts: ['おお！ざっと見るねー', '速い速い', '飛ばすねー', 'ざっとね、ざっと', '目が回るよー', 'あわわわわ'],
  },
  heart: {
    voice: false,
    faces: ['hand-smile', 'pchand-smile', 'hand-blinksmile'],
    texts: ['それ！押せば押すほどいい', 'いいね、もっと押して', '連打していいよ', 'それそれ！', '押し得だよ'],
  },
  print: {
    voice: false,
    faces: ['hand-normal', 'hand-smile', 'pchand-normal'],
    texts: ['偉い人に見せるの？', '紙にするの？', '印刷するんだ、渋いね', '会議に持ってく？'],
  },
  text: {
    voice: false,
    faces: ['pchand-smile', 'pc-smile', 'hand-smile'],
    texts: ['AIにも見せやすい！', 'コピペしやすいよ', '文字だけ派？', 'AIに読ませるの？'],
  },
  end: {
    faces: ['base-blinksmile', 'hand-blinksmile', 'pc-blinksmile'],
    texts: ['終わり終わり！', 'おしまい！', '以上です！', '見てくれてありがとね'],
  },
  siki: {
    voice: false,
    faces: ['base-wry', 'pc-wry', 'base-blink', 'hand-wry'],
    texts: ['おっとっと', 'おっと', 'わっ', 'なになに？', 'くすぐったい', '触った？'],
  },
};
