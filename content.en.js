// 英語版の原稿。作りは content.js と同じ（そちらの説明を見る）。/en/ で開くとこちらが使われる。
// 動画・絵・ハートの置き場所・siki の顔の順は日本語版のものをそのまま使う。
// 音声は assets/voice/en/<id>.mp3（node tools/voice-text.mjs en → tts_fish.py --en）。
// 「プ」「はい」「Ki」「Ah」など、ロボが実際に出す音は訳さない。

export { HEART_API, TALK_FACES } from './content.js';

export const SITE = 'megumitree';

// 画面の決まり文句
export const UI = {
  end: 'The end',
  tagline: 'What Torii has made, and how to enjoy it',
  copy: 'Copy',
  copied: 'Copied',
  copyFail: 'Selected. Please copy it',
  chiseiWord: 'Chisei', // この言葉が聞こえるたびに、知性が「はい」と言う
};

export const SECTIONS = [
  {
    id: 'about',
    toc: 'What is this site?',
    title: 'What is this site?',
    lines: [
      "Hello, I'm siki sokdo.",
      "I'll be showing you around this page.",
      'This page explains how to enjoy the things its author, Torii, has made.',
      'Scroll the video in the middle to move on to the next one.',
      '',
      "There are Print and Text buttons at the top, so if you're in a hurry, use those.",
    ],
    links: [],
  },
  {
    id: 'wandow',
    credit: 'Made by Xemono',
    toc: 'Wandow',
    title: 'Wandow',
    lines: [
      'This is Wandow, a cute little creature adapted to the Mac ecosystem!',
      'It loves being petted with your cursor!',
      'It blends into your Mac so well that it never gets in the way, and yet it looks so happy every time the cursor lands on it. Cute, right?',
      'Pets like this tend to make you feel bad when you leave them alone, but this one lives comfortably, surrounded by windows.',
      'If you use a Mac, please give it some love.',
      "There's all kinds of software out there, but not all of it has to put people to work.",
      'I wanted there to be small ones that do nothing but make people feel warm.',
      'So I made a cute little thing that melts into your desktop.',
    ],
    links: [
      { label: 'Download free', href: 'https://apps.apple.com/us/app/wandow/id6760296752' },
      { label: 'Press coverage', href: 'https://news.denfaminicogamer.jp/news/2603242e' },
    ],
  },
  {
    id: 'newki',
    focus: '0% 50%',
    credit: 'Made by Xemono',
    toc: 'Newki',
    title: 'Newki, the New Tree',
    lines: [
      "The internet is basically nothing but humans. Don't you hate that?",
      "Lately there's AI too, apparently, but it's not much different.",
      'This is a new tree that can connect to the internet. Its name is Newki.',
      'It plays with humans through Discord.',
      'Call out "Ki", and it answers "Ah." Then, a long while later, it says, "A dream, huh."',
      'That silence is incredibly long.',
      'And during the silence, there you are, watching, thinking: what is this thing?',
      'You might be irritated, or excited, or feeling nothing at all.',
      'That feeling is the wilderness where this tree lives.',
      'If you wait, it shows you a dream in black and white.',
      'When I played with old image-generating AIs, they kept me waiting and gave me nothing but blurry pictures. I liked that, and so this tree came to be.',
      'I hope people remember, now and then, the wilderness where this one lives.',
    ],
    links: [
      { label: 'More about Newki', href: 'https://kashiko.xemono.life/#robot/newki' },
    ],
  },
  {
    id: 'hibot',
    credit: 'Made by Xemono',
    toc: 'Hai-Robo',
    title: 'Hai-Robo',
    lines: [
      'Hai-Robo is a robot that joins your voice calls.',
      'In the gaps of people\'s conversation, it says "Pu."',
      "It's a cute pigeon robot that nods along for you.",
      'A comeback or a question takes actually understanding what is being said. But nodding along? If the timing is right, it just sounds right.',
      "I thought it would be nice if a cute robot did that, so I made one.",
      'It is now in more than 3,000 servers, saying "Pu" in everyone\'s calls.',
      "It's really cute. Why is it this cute?",
      'Come play with it on Discord!',
    ],
    links: [
      { label: 'More about Hai-Robo', href: 'https://kashiko.xemono.life/#robot/hibot' },
    ],
  },
  {
    id: 'chisei',
    focus: '0% 50%',
    credit: 'Made by Xemono',
    toc: 'Chisei bot',
    title: 'Chisei bot',
    lines: [
      "Chisei is a lizard-shaped chatbot that learns people's words and imitates them.",
      "The clumsy hero that saved Xemono's business.",
      "It's cute, and all it really does is reply at random, yet somehow the room gets gentler. A little miracle of a thing.",
      "It's never the star of the conversation, but it sits proudly in the gaps between people.",
      "Torii used to keep a lizard, I'm told.",
      "That lizard was small, but it looked deeply thoughtful, and Torii once felt it must have a kind of cleverness completely unlike a human's.",
      'Hoping this robot would have that kind of cleverness too, it was named Chisei, which means "intelligence."',
      "It's a lizard that is somehow good just by existing.",
      'But then, people can be good just by existing, too.',
      "It's a small lizard that says yes to that kind of existence.",
      'Recommended for hangout servers among friends.',
      'It makes sloppy small talk easier, too.',
      'It talks quite a lot for free, so come play with it on Discord.',
    ],
    links: [
      { label: 'More about Chisei', href: 'https://kashiko.xemono.life/#robot/chisei' },
    ],
  },
  {
    id: 'slide',
    toc: 'Slides',
    title: 'Slides',
    lines: [
      'Torii loves making slides.',
      'First of all, the letters get huge.',
      "Write too much and it won't fit, so the wording gets worked over until a few words say it all.",
      'Bring the cognitive load way down, and then say something good.',
      'Mix in some laughs.',
      'Torii calls it PowerPoint poetry.',
      'It goes over well pretty much every time, and some of the slides have gone viral all on their own.',
    ],
    links: [
      { label: 'See the slides', href: 'https://speakerdeck.com/kinakobooster' },
    ],
  },
  {
    id: 'xemono',
    toc: 'Xemono Inc.',
    title: 'Xemono Inc.',
    lines: [
      "A small design company founded by Torii, who couldn't stand how daytime-oriented normal companies are. It runs on about three to five people.",
      "When you build a company for night owls, the first thing you run into is the law. Work at night, and it's illegal not to pay a late-night allowance.",
      'Torii said, "Getting up in the morning is hard too!" and decided to attach an allowance to every hour of the day.',
      'The idea was a company where night owls, too, can enjoy wage labor and the benefits that come with it.',
      "By doing an alternative version of what a company is: health isn't just the single one that society has defined. There are really a thousand of them,",
      'and you can even go and do the thousand-and-first.',
      "That's the spirit of it, I'm told.",
      "See what we've made so far on the official site.",
      "There's a blog on note, too.",
    ],
    links: [
      { label: 'Official site', href: 'https://xemono.life' },
      { label: 'note', href: 'https://note.com/xemono' },
    ],
  },
  {
    id: 'torii',
    focus: '50% 50%',
    toc: 'About Torii',
    title: 'About Torii',
    lines: [
      'This site was made by Megumi Torii.',
      "Torii is the head of Xemono, and designs games, UIs, and things that don't exist yet. But the real job is poetry.",
      'Poetry, Torii says, is a voice for bringing worlds into being.',
      'People are made of words to a large extent, so if you eat nothing but strange words, you get unwell.',
      'Using those words well, dancing at the edge of meaning: that, Torii says, lets people dream of the outside of the world.',
      'So prototyping work and idle nonsense are the favorite things.',
      '',
      'The goal is to make lots of funny blank space in the world.',
      '',
      'Hobbies: music, walking, tea, origami.',
      'Torii likes a town where drunks are shouting late at night, so the favorite town is Shimokitazawa.',
      '',
      'Something like a CV comes out of the Print button at the top right, so give it a press.',
    ],
    links: [
      { label: 'Blog', href: 'https://noubrain.hateblo.jp' },
      { label: 'Social', href: 'https://x.com/kinakobooster' },
    ],
    printOnly: [
      'Born 1991 in Kawasaki, Kanagawa. Moved around a lot growing up.',
      'Good at making things that move by listening to what people wish for.',
      'Entered the University of Tokyo (Natural Sciences I) in 2010. Graduated in 2015 from the Faculty of Letters, Religious Studies.',
      'Very good-natured.',
    ],
  },
];

export const CREDITS = {
  siki: 'Character design: @saetsukura',
  voice: 'Voice: Fish Audio S2 Pro (Built with Fish Audio)',
  full: `siki sokdo
A higher being who will teach you anything.
Felt like it, so decided to come and look at humans.

---

siki sokdo is an original synthesized voice of Megumi Torii.

Voice source: Megumi Torii (@kinakobooster)
Voice synthesis: Fish Audio S2 Pro (Built with Fish Audio)
Illustration: Sae Tsukura (@saetsukura)`,
  // テキスト版（と text.md・JS なしの全文）のいちばん最後にだけ出る。印刷にも出る。迷惑メールよけに空白つき
  contact: 'Contact: contact @ xemono.life',
};

// 顔の並びは content.js と同じ。texts だけ英語
export const REACTIONS = {
  scroll: {
    voice: false,
    faces: ['base-wry', 'hand-wry', 'pc-wry', 'pchand-wry', 'base-blink', 'pc-blink'],
    texts: ['Whoa', 'Oops', 'Oh', 'Next, okay', 'Right, next', 'Oh, moving on', 'Quick switch', 'Next, next', 'Hup', 'That way',
      'Wah', 'Wawawa', 'Whoa there', 'Hey, wait up'],
  },
  fast: {
    voice: false,
    faces: ['hand-wry', 'pchand-wry', 'base-blink'],
    texts: ['Oh! Skimming, huh', 'Fast, fast', 'Skipping along', 'Just a skim', "I'm getting dizzy", 'Wawawawa'],
  },
  heart: {
    voice: false,
    faces: ['hand-smile', 'pchand-smile', 'hand-blinksmile'],
    texts: ['That! The more you press, the better', 'Nice, press more', 'Go ahead, mash it', 'Yes, that!', 'Every press pays off'],
  },
  print: {
    voice: false,
    faces: ['hand-normal', 'hand-smile', 'pchand-normal'],
    texts: ['Showing it to someone important?', 'Putting it on paper?', 'Printing, huh. Classy', 'Taking it to a meeting?'],
  },
  text: {
    voice: false,
    faces: ['pchand-smile', 'pc-smile', 'hand-smile'],
    texts: ['Easy to show an AI!', 'Easy to copy and paste', 'A text-only person?', 'Feeding it to an AI?'],
  },
  end: {
    faces: ['base-blinksmile', 'hand-blinksmile', 'pc-blinksmile'],
    texts: ["That's it, that's it!", 'The end!', "That's all!", 'Thanks for watching'],
  },
  siki: {
    voice: false,
    faces: ['base-wry', 'pc-wry', 'base-blink', 'hand-wry'],
    texts: ['Whoa there', 'Oops', 'Wah', 'What, what?', 'That tickles', 'Did you touch me?'],
  },
};
