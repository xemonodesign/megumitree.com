// /en/ で開いたとき（<html lang="en">）は英語の原稿と英語の声を使う
const EN = document.documentElement.lang === 'en';
const { SITE, SECTIONS, REACTIONS, TALK_FACES, CREDITS, HEART_API, UI = {} } = await import(EN ? './content.en.js' : './content.js');
const VOICE = EN ? 'assets/voice/en/' : 'assets/voice/';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const feed = $('#feed');
const toc = $('#toc');
const scriptBody = $('#scriptBody');
const cap = $('#cap');
const siki = $('#siki');
const bubble = $('#sikiBubble');
const heart = $('#heart');
const heartN = $('#heartN');

let started = false;
let silent = false; // 「字幕のみで開始」。声も効果音も鳴らさず、字幕だけ文字数の速さで進める
let active = -1;

/* ---------- 組み立て ---------- */
const linksOnly = (sec) =>
  sec.links.length
    ? `<div class="links">${sec.links
        .map((l) => `<a class="linkbtn" href="${l.href}" target="_blank" rel="noopener">${esc(l.label)}</a>`)
        .join('')}</div>`
    : '';

// 原稿の末尾：ボタンと、その下のクレジット
const linksHtml = (sec) => linksOnly(sec) + (sec.credit ? `<p class="credit">${esc(sec.credit)}</p>` : '');

// '' は段落の区切り。読む行だけを取り出して、区切りの直後かどうかを覚えておく
const spoken = (sec) => {
  const out = [];
  let gap = false;
  for (const t of sec.lines) {
    if (t === '') gap = true;
    else { out.push({ text: t, gap }); gap = false; }
  }
  return out;
};

toc.innerHTML = `<ol>${SECTIONS.map((s, i) => `<li><button type="button" data-i="${i}">${esc(s.toc)}</button></li>`).join('')}</ol>` +
  `<p class="toc-credit">${esc(CREDITS.siki)}<br>${esc(CREDITS.voice)}</p>`;

// 真ん中の動画。音は入れていない（siki の声とぶつかるので）
feed.innerHTML =
  SECTIONS.map((s, i) => `<article class="item" data-i="${i}" id="s-${s.id}" aria-label="${esc(s.title)}">
    <div class="scene"><video muted loop playsinline webkit-playsinline x5-playsinline disablepictureinpicture disableremoteplayback preload="${i < 2 ? 'auto' : 'metadata'}"
      poster="assets/movie/${s.id}.jpg" src="assets/movie/${s.id}.mp4" style="object-position:${s.focus || '50% 50%'}"></video></div>
  </article>`).join('') +
  `<div class="endcap" id="endcap">${esc(UI.end || 'おしまい')}</div>`;

const items = $$('.item', feed);
const videos = items.map((it) => $('video', it));
// アプリ内ブラウザには、playsinline を無視して動画を全画面で開くものがある。開かれたらすぐ戻す
for (const v of videos) {
  v.addEventListener('webkitbeginfullscreen', () => { try { v.webkitExitFullscreen(); } catch {} });
  v.addEventListener('webkitendfullscreen', () => { if (videos[active] === v) v.play().catch(() => {}); });
}

/* ---------- siki の顔 ---------- */
// 口パクはしない（表情ちがいの絵を入れ替えると不自然なので）。
// かわりに、行が変わるたび・長い行の途中でポーズと表情を変え、まばたきは同じポーズの目閉じ差分でやる。
const POSES = ['base', 'hand', 'pc', 'pchand'];
const EXPRS = ['normal', 'smile', 'wry', 'blink', 'blinksmile'];
const FACE_NAMES = POSES.flatMap((p) => EXPRS.map((e) => `${p}-${e}`)).concat(['pc-look', 'pchand-look']);
const sikiFig = $('#sikiFig');
sikiFig.innerHTML = FACE_NAMES.map((n) => `<img data-face="${n}" src="assets/siki/${n}.webp" alt=""${n === 'base-normal' ? ' class="on"' : ''}>`).join('');
const faces = Object.fromEntries($$('img', sikiFig).map((im) => [im.dataset.face, im]));
// 先に全部の絵を展開しておく（入れ替えた瞬間に展開が走って、絵が一瞬抜けるのを防ぐ）
Object.values(faces).forEach((im) => { if (im.decode) im.decode().catch(() => {}); });
let faceNow = 'base-normal';
let faceBase = 'base-normal'; // まばたき・反応のあとに戻る顔
let faceLock = false;         // 反応中は上書きしない
let faceAt = 0;               // 最後に顔を変えた時刻
let glitchTimer = 0;
const GLITCH_RATE = 0; // 表情を変えるとき、グリッチが出る割合（0 = 出さない）
function show(name) {
  if (name === faceNow || !faces[name]) return;
  faces[faceNow].classList.remove('on');
  faces[name].classList.add('on');
  // 絵を入れ替えるときのちらつきを、グリッチでごまかす（まばたきのときは入れない）
  if (!name.includes('blink') && !faceNow.includes('blink') && Math.random() < GLITCH_RATE) {
    sikiFig.classList.remove('glitch'); void sikiFig.offsetWidth; sikiFig.classList.add('glitch');
    clearTimeout(glitchTimer);
    glitchTimer = setTimeout(() => sikiFig.classList.remove('glitch'), 240);
  }
  faceNow = name;
}
function setFace(name) {
  faceBase = name; faceAt = performance.now();
  if (!faceLock) show(name);
}
let talkBag = [];
function nextTalkFace() {
  if (!talkBag.length) talkBag = [...TALK_FACES].reverse();
  let f = talkBag.pop();
  if (f === faceBase && talkBag.length) f = talkBag.pop();
  setFace(f);
}
// まばたき（同じポーズの目閉じ差分へ一瞬だけ）
setInterval(() => {
  if (faceLock || faceNow.includes('blink')) return;
  const [pose, expr] = faceBase.split('-');
  show(`${pose}-${expr === 'smile' ? 'blinksmile' : 'blink'}`);
  setTimeout(() => { if (!faceLock) show(faceBase); }, 130);
}, 2900);
// 1行が長いときは途中でも表情を変える
setInterval(() => {
  if (narr.playing && !reactHold && performance.now() - faceAt > 3800) nextTalkFace();
}, 500);

/* ---------- 読み上げ ---------- */
// 音声ファイルがあればそれに合わせ、なければ文字数から決めた速さで字幕だけ進める
const CHARS_PER_SEC = 8;
const LINE_PAUSE = 5; // 行の間（文字数ぶん）
const narr = {
  audio: new Audio(),
  sec: null, lines: [], cum: [], total: 0,
  t: 0, dur: 0, playing: false, done: false, useAudio: false, token: 0, line: -1,
  pending: false, // 声が鳴りはじめるのを待っているあいだ（字幕を先に進めない）
  cues: null, cue: 0, // 知性の回で「知性」と聞こえる時刻
  pu: 0, // はいロボの回：次に相槌を打つ行の番号
  inTitle: false, // 先に取っておいたタイトルコールを鳴らしているあいだ
};
narr.audio.preload = 'auto';
const noVoice = new Set();
// 行ごとの終わりの時刻（tools/tts_fish.py が書き出す）。あれば字幕を声にぴったり合わせる
let TIMING = {};
fetch(`${VOICE}timing.json`).then((r) => (r.ok ? r.json() : {})).then((j) => { TIMING = j; }).catch(() => {});

// タイトルコールだけ先に取っておく（assets/voice/title-<id>.mp3）。スクロールした瞬間に鳴らすため
const tAudio = new Audio();
const TITLE_URL = {};
for (const s of SECTIONS) {
  fetch(`${VOICE}title-${s.id}.mp3`).then((r) => (r.ok ? r.blob() : null))
    .then((b) => { if (b) TITLE_URL[s.id] = URL.createObjectURL(b); }).catch(() => {});
}

function renderScript(i) {
  const sec = SECTIONS[i];
  const lines = spoken(sec);
  scriptBody.innerHTML =
    `<h1><small>${String(i + 1).padStart(2, '0')} / ${String(SECTIONS.length).padStart(2, '0')}</small>${esc(sec.title)}</h1>` +
    lines.map((l, k) => `<p class="ln${l.gap ? ' gap' : ''}" data-k="${k}"><span>${esc(l.text)}</span></p>`).join('') +
    linksHtml(sec);
  scriptBody.scrollTop = 0;
  scriptBody.classList.remove('fadein'); void scriptBody.offsetWidth; scriptBody.classList.add('fadein');
  cap.innerHTML = `<p class="cap-title">${esc(sec.title)}</p><p class="cap-line"></p>${linksHtml(sec)}`;
  if (!started) $$('.ln', scriptBody).forEach((p) => p.classList.add('done'));
  return lines;
}
// k = -1 はタイトルを読んでいるところ
function paintLine(k) {
  if (k === narr.line) return;
  const first = narr.line === -2;
  narr.line = k;
  nextTalkFace();
  if (!first && !narr.useAudio) hibotPu(); // 声がないときは、行の変わり目で、プ（声があるときは tick で、話の切れ目に）
  // 声がないときは、「知性」の入った行に来たところで、はい
  if (!narr.useAudio && k >= 0 && narr.lines[k]?.text.includes(CHISEI_WORD)) chiseiHai();
  $('h1', scriptBody)?.classList.toggle('now', k === -1);
  $('.cap-title', cap)?.classList.toggle('now', k === -1);
  const ps = $$('.ln', scriptBody);
  ps.forEach((p, j) => {
    p.classList.toggle('done', j < k);
    p.classList.toggle('now', j === k);
  });
  const cur = ps[k];
  if (cur) {
    const top = cur.offsetTop - scriptBody.clientHeight * 0.3;
    scriptBody.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    const cl = $('.cap-line', cap);
    cl.textContent = narr.lines[k].text;
    cl.classList.remove('fadein'); void cl.offsetWidth; cl.classList.add('fadein');
  }
}

const PU_AFTER = 0.05; // 行を言い終わってから相槌までの間（秒）。声は止めない
let autoTimer = 0;
let autoMove = false; // 自動で次へ送った切り替えかどうか（その時は siki は騒がない）
function stopNarration() {
  clearTimeout(autoTimer);
  narr.token++;
  narr.audio.pause();
  tAudio.pause();
  narr.playing = false;
  siki.classList.remove('talk');
}

function startNarration(i, { first = false } = {}) {
  stopNarration();
  const sec = SECTIONS[i];
  const token = narr.token;
  narr.sec = sec;
  narr.lines = spoken(sec);
  narr.cum = [];
  let c = 0;
  for (const l of narr.lines) { c += l.text.length + LINE_PAUSE; narr.cum.push(c); }
  narr.total = c;
  narr.dur = c / CHARS_PER_SEC;
  narr.t = 0; narr.done = false; narr.line = -2; narr.useAudio = false;
  narr.pending = false; narr.cues = null; narr.cue = 0;
  narr.pu = 0; narr.inTitle = false;
  $$('.ln', scriptBody).forEach((p) => p.classList.remove('done', 'now'));
  $$('.links').forEach((l) => l.classList.remove('ready'));
  narr.playing = true;
  siki.classList.add('talk');
  // 声にタイトルが入っているときは、タイトルから
  paintLine(!silent && !noVoice.has(sec.id) && TIMING[sec.id]?.length === narr.lines.length + 1 ? -1 : 0);

  if (silent || noVoice.has(sec.id)) return;
  const a = narr.audio;
  a.src = `${VOICE}${sec.id}.mp3`;
  a.onloadedmetadata = () => { if (token === narr.token && isFinite(a.duration)) narr.dur = a.duration; };
  a.onerror = () => { noVoice.add(sec.id); if (token === narr.token) narr.pending = false; };
  // タイトルコールが取ってあれば、それをすぐ鳴らし、そのあいだに本体を読みこんで続きから鳴らす
  // （最初の1回は、押した瞬間に本体を鳴らさないとスマホで鳴らなくなるので、本体を頭から）
  const ends = TIMING[sec.id];
  if (!first && TITLE_URL[sec.id] && ends?.length === narr.lines.length + 1) {
    narr.inTitle = true;
    narr.useAudio = true;
    a.preload = 'auto';
    a.addEventListener('loadedmetadata', () => { if (token === narr.token && a.currentTime < ends[0] - 0.05) a.currentTime = ends[0]; }, { once: true });
    a.load();
    tAudio.src = TITLE_URL[sec.id];
    const body = () => {
      if (token !== narr.token || !narr.inTitle) return;
      narr.inTitle = false;
      try { a.currentTime = ends[0]; } catch {}
      if (!reactHold) a.play().catch(() => {});
    };
    tAudio.onended = body;
    tAudio.play().catch(body);
    return;
  }
  // 鳴りはじめるまで字幕は待つ（先に1行めが点いて、タイトルで消えて、また点くのを防ぐ）
  narr.pending = true;
  a.play().then(
    () => { if (token === narr.token) { narr.useAudio = true; narr.pending = false; } else a.pause(); },
    () => { if (token === narr.token) narr.pending = false; } // ファイルなし・自動再生不可のときは字幕だけ進む
  );
}

function finishNarration(natural = false) {
  narr.playing = false; narr.done = true;
  siki.classList.remove('talk');
  setFace('base-smile');
  setTimeout(() => { if (!narr.playing && faceBase === 'base-smile') setFace('base-normal'); }, 1600);
  $('h1', scriptBody)?.classList.remove('now');
  $('.cap-title', cap)?.classList.remove('now');
  if (natural) setTimeout(hibotPu, PU_AFTER * 1000);
  // 喋り終わったら自動で次へ。最後の回のあとは一番下へ
  clearTimeout(autoTimer);
  if (natural) autoTimer = setTimeout(autoNext, 1300);
  $$('.ln', scriptBody).forEach((p) => { p.classList.remove('now'); p.classList.add('done'); });
  $$('.links').forEach((l) => l.classList.add('ready'));
}

// リンクのボタンにマウスを乗せているあいだは送らない（押そうとした瞬間に次へ行ってしまうので）。
// タッチの画面では、押したあと :hover が残ることがあるので見ない
const canHover = matchMedia('(hover: hover)').matches;
function autoNext() {
  if ($('#textDlg').open || toc.classList.contains('open') || (canHover && $('.linkbtn:hover'))) { autoTimer = setTimeout(autoNext, 1500); return; }
  if (active < SECTIONS.length - 1) { autoMove = true; goTo(active + 1); }
  else feed.scrollTo({ top: feed.scrollHeight, behavior: 'smooth' });
}

let last = performance.now();
function tick(now) {
  const dt = (now - last) / 1000; last = now;
  if (narr.playing && !reactHold && !narr.pending) {
    if (narr.useAudio) narr.t = narr.inTitle ? Math.min(tAudio.currentTime, (TIMING[narr.sec.id]?.[0] || 0)) : narr.audio.currentTime;
    else narr.t += Math.min(dt, 0.1);
    const p = narr.dur ? narr.t / narr.dur : 1;
    if (!narr.inTitle && (p >= 1 || (narr.useAudio && narr.audio.ended))) finishNarration(true);
    else {
      const ends = narr.useAudio && TIMING[narr.sec.id];
      if (ends && ends.length === narr.lines.length + 1) {
        // ends の1つめはタイトルの終わり
        const k = ends.findIndex((e) => narr.t < e + 0.15);
        paintLine((k < 0 ? ends.length - 1 : k) - 1);
        // はいロボは、行を言い終わって少ししたところで、プ（声は待たせない）
        if (narr.sec.id === 'hibot' && narr.pu < ends.length - 1 && narr.t >= ends[narr.pu] + PU_AFTER) {
          narr.pu++;
          hibotPu();
        }
        if (narr.sec.id === 'chisei') {
          if (!narr.cues) narr.cues = chiseiCues(narr.sec, ends);
          while (narr.cue < narr.cues.length && narr.t >= narr.cues[narr.cue]) { narr.cue++; chiseiHai(); }
        }
      } else {
        const pos = p * narr.total;
        paintLine(Math.max(0, narr.cum.findIndex((c) => c > pos)));
      }
    }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* ---------- siki の反応 ---------- */
const rAudio = new Audio();
const noReactVoice = new Set();
let reactHold = false; // 反応のあいだ、読み上げを待たせる
let reactTimer = 0;
const lastReact = {};
// 同じ台詞が続かないよう、台詞を混ぜた束から1つずつ引く。束が尽きたら混ぜ直す
const bags = {};
const lastPick = {};
function pick(key) {
  const n = REACTIONS[key].texts.length;
  if (!bags[key] || !bags[key].length) {
    const b = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    if (n > 1 && b[b.length - 1] === lastPick[key]) b.unshift(b.pop()); // 束の継ぎ目でも続けて同じにしない
    bags[key] = b;
  }
  return (lastPick[key] = bags[key].pop());
}

function react(key, { hold = true } = {}) {
  if (!started) return;
  const r = REACTIONS[key];
  const now = performance.now();
  if (now - (lastReact[key] || 0) < 1200) return;
  lastReact[key] = now;
  const n = pick(key);

  bubble.textContent = r.texts[n];
  bubble.classList.add('on');
  siki.classList.remove('react'); void siki.offsetWidth; siki.classList.add('react');
  faceLock = true; show(r.faces[Math.floor(Math.random() * r.faces.length)]);

  const voiced = !silent && r.voice !== false;
  if (voiced && hold && narr.playing) { reactHold = true; if (narr.useAudio) { narr.audio.pause(); tAudio.pause(); } }
  const file = `react-${key}-${n}`;
  if (voiced && !noReactVoice.has(file)) {
    rAudio.src = `${VOICE}${file}.mp3`;
    rAudio.onerror = () => noReactVoice.add(file);
    rAudio.play().catch(() => {});
  }
  clearTimeout(reactTimer);
  reactTimer = setTimeout(endReact, 1900);
}
function endReact() {
  bubble.classList.remove('on');
  siki.classList.remove('react');
  faceLock = false; show(faceBase);
  if (reactHold) { reactHold = false; if (narr.playing && narr.useAudio) (narr.inTitle ? tAudio : narr.audio).play().catch(() => {}); }
}
// siki をクリックするとクレジット（声は出さない）
sikiFig.addEventListener('click', () => {
  if (!started) return;
  lastReact.siki = performance.now();
  bubble.textContent = CREDITS.siki;
  bubble.classList.add('on');
  clearTimeout(reactTimer);
  reactTimer = setTimeout(endReact, 3600);
});

/* ---------- はいロボ ---------- */
// はいロボの回だけ siki の横に出てきて、行の合間に相槌を打つ。音はかしこ研のサイトに上がっているもの
const hibot = $('#hibot');
const PIU = ['piu_100', 'piu_105', 'piu_108', 'piu_116', 'piu_131'];
const piuAudio = new Audio();
piuAudio.volume = 0.8;
let piuLast = -1;
function hibotPu(force = false) {
  if (!started || SECTIONS[active]?.id !== 'hibot' || (reactHold && !force)) return;
  let n = Math.floor(Math.random() * PIU.length);
  if (n === piuLast) n = (n + 1) % PIU.length;
  piuLast = n;
  if (!silent) {
    piuAudio.src = `assets/hibot/${PIU[n]}.mp3`;
    piuAudio.play().catch(() => {});
  }
  hibot.classList.remove('pu'); void hibot.offsetWidth; hibot.classList.add('pu');
}
hibot.addEventListener('click', () => hibotPu(true));

/* ---------- 知性 ---------- */
// 知性の回だけ siki の横に出てきて、「知性」と聞こえるたびに、はい（吹き出しだけ。声はない）
const chisei = $('#chisei');
const CHISEI_WORD = UI.chiseiWord || '知性';
function chiseiHai(force = false) {
  if (!started || SECTIONS[active]?.id !== 'chisei' || (reactHold && !force)) return;
  chisei.classList.remove('pu'); void chisei.offsetWidth; chisei.classList.add('pu');
}
chisei.addEventListener('click', () => chiseiHai(true));
// 「知性」と言い終わる時刻。行の中の位置を、その行の長さの割合で見積もる（ends の1つめはタイトルの終わり）
function chiseiCues(sec, ends) {
  const texts = [sec.title, ...spoken(sec).map((l) => l.text)];
  const out = [];
  texts.forEach((t, j) => {
    const from = j ? ends[j - 1] : 0;
    for (let at = t.indexOf(CHISEI_WORD); at >= 0; at = t.indexOf(CHISEI_WORD, at + 1)) {
      out.push(from + (ends[j] - from) * ((at + CHISEI_WORD.length) / t.length));
    }
  });
  return out;
}

/* ---------- いま見ているショート ---------- */
let startTimer = 0;
let lastChange = 0;
let rapid = 0;

function setActive(i) {
  if (i === active) return;
  const prev = active;
  active = i;
  $$('button', toc).forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
  $('#app').dataset.sec = SECTIONS[i].id;
  items.forEach((it, j) => {
    it.classList.toggle('on', j === i);
    const v = videos[j];
    if (j === i && started) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
  });
  renderScript(i);
  updateHeart();
  if (!started) return;

  const now = performance.now();
  rapid = now - lastChange < 900 ? rapid + 1 : 0;
  lastChange = now;
  stopNarration();
  reactHold = false;
  // スクロールしたら待たせずに読みはじめる（反応は吹き出しだけなので、声はぶつからない）
  const auto = autoMove; autoMove = false;
  if (!auto && prev >= 0) react(rapid >= 1 ? 'fast' : 'scroll', { hold: false });
  $('.cap-line', cap).textContent = '';
  clearTimeout(startTimer);
  startTimer = setTimeout(() => startNarration(i), auto ? 300 : 0);
}

const io = new IntersectionObserver(
  (es) => es.forEach((e) => { if (e.isIntersecting) setActive(+e.target.dataset.i); }),
  { root: feed, threshold: 0.6 }
);
items.forEach((it) => io.observe(it));

new IntersectionObserver(
  (es) => es.forEach((e) => { if (e.isIntersecting && started) { stopNarration(); clearTimeout(startTimer); finishNarration(); react('end', { hold: false }); track('end'); } }),
  { root: feed, threshold: 0.9 }
).observe($('#endcap'));

function goTo(i) {
  i = Math.max(0, Math.min(SECTIONS.length - 1, i));
  feed.scrollTo({ top: items[i].offsetTop, behavior: 'smooth' });
}
toc.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]');
  if (!b) return;
  goTo(+b.dataset.i);
  toc.classList.remove('open');
  $('#btnToc').setAttribute('aria-expanded', 'false');
});
document.addEventListener('keydown', (e) => {
  if (!started || $('#textDlg').open || e.target.closest('button, a, input, textarea')) return;
  if (['ArrowDown', 'j', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); goTo(active + 1); }
  if (['ArrowUp', 'k', 'PageUp'].includes(e.key)) { e.preventDefault(); goTo(active - 1); }
});
// 目次や原稿の上でホイールを回しても、真ん中のショートが進む
$$('.toc, .script').forEach((el) =>
  el.addEventListener('wheel', (e) => {
    const sc = e.target.closest('.script-body');
    if (sc && sc.scrollHeight > sc.clientHeight + 2) return; // 原稿が長いときは原稿を読ませる
    feed.scrollBy({ top: e.deltaY });
  }, { passive: true })
);

/* ---------- 数える（開いた・再生を押した・一番下まで見た） ---------- */
// 1回開くごとに、それぞれ1度だけ。だれが見たかは送らない。数は HEART_API の /stats で見られる
const tracked = new Set();
function track(name) {
  if (!HEART_API || tracked.has(name)) return;
  tracked.add(name);
  fetch(`${HEART_API}/ev?name=${name}`, { method: 'POST', keepalive: true }).catch(() => {});
}
track('open');

/* ---------- ハート ---------- */
// HEART_API（content.js）が空のあいだは、見ている人のブラウザの中だけでショートごとに数える。
// 入れると、みんなが押した数をそこから読み、押すたびにそこへ足す（counter/ を参照）。
const HKEY = 'megumitree.hearts';
const mine = (() => { try { return JSON.parse(localStorage.getItem(HKEY)) || {}; } catch { return {}; } })();
let everyone = null;
if (HEART_API) {
  fetch(`${HEART_API}/counts`).then((r) => r.json()).then((j) => { everyone = j; updateHeart(); }).catch(() => {});
}
function updateHeart() {
  const id = SECTIONS[active]?.id;
  heartN.textContent = (everyone ? everyone[id] : mine[id]) || 0;
  heart.classList.toggle('liked', (mine[id] || 0) > 0);
}
heart.addEventListener('click', () => {
  const id = SECTIONS[active].id;
  mine[id] = (mine[id] || 0) + 1;
  try { localStorage.setItem(HKEY, JSON.stringify(mine)); } catch {}
  if (everyone) {
    everyone[id] = (everyone[id] || 0) + 1;
    fetch(`${HEART_API}/hit?id=${id}`, { method: 'POST' }).catch(() => {});
  }
  updateHeart();
  heart.classList.remove('pop'); void heart.offsetWidth; heart.classList.add('pop');
  const f = document.createElement('span');
  f.className = 'fly'; f.textContent = '♥';
  f.style.right = getComputedStyle(heart).right;
  f.style.bottom = `calc(${getComputedStyle(heart).bottom} + 40px)`;
  f.style.setProperty('--dx', `${Math.random() * 80 - 60}px`);
  f.style.setProperty('--rot', `${Math.random() * 60 - 30}deg`);
  heart.parentElement.append(f);
  setTimeout(() => f.remove(), 1000);
});

/* ---------- マウスオンの反応 ---------- */
heart.addEventListener('pointerenter', () => react('heart'));
$('#btnPrint').addEventListener('pointerenter', () => react('print'));
$('#btnText').addEventListener('pointerenter', () => react('text'));
$('#sikiFig').addEventListener('pointerenter', () => react('siki'));

/* ---------- 印刷 ---------- */
const bioOf = (s) => s.printOnly || [];
// 最後のクレジット。CREDITS.full を '---' の行で分けたかたまり
const creditBlocks = () =>
  (CREDITS.full || `${CREDITS.siki}\n${CREDITS.voice}`).split(/\n\s*---\s*\n/).map((b) => b.trim()).filter(Boolean);
function buildPrint() {
  const rows = SECTIONS.map((s) => {
    const body = spoken(s).map((l) => `<p${l.gap ? ' class="gap"' : ''}>${esc(l.text)}</p>`).join('');
    const links = s.links.length
      ? `<div class="pr-links">${s.links.map((l) => `<span><b>${esc(l.label)}</b>${esc(l.href)}</span>`).join('')}</div>` : '';
    const credit = s.credit ? `<p class="pr-credit">${esc(s.credit)}</p>` : '';
    const bio = bioOf(s).length ? `<div class="pr-bio">${bioOf(s).map((t) => `<p>${esc(t)}</p>`).join('')}</div>` : '';
    return `<tr><td class="pr-thumb"><img src="assets/movie/${s.id}.jpg" alt="" style="object-position:${s.focus || '50% 50%'}"></td><td><h2>${esc(s.title)}</h2>${body}${links}${credit}${bio}</td></tr>`;
  }).join('');
  $('#print').innerHTML = `<div class="pr-hd"><h1>${SITE}</h1><p>${esc(UI.tagline || 'とりいめぐみが作ったものの面白がり方')}</p></div><table class="pr-table"><tbody>${rows}</tbody></table>${creditBlocks().concat(CREDITS.contact || []).map((b) => `<p class="pr-foot">${esc(b)}</p>`).join('')}`;
}
buildPrint();
$('#btnPrint').addEventListener('click', () => window.print());

/* ---------- テキスト版 ---------- */
function plainText() {
  return [SITE, ''].concat(
    SECTIONS.map((s) => {
      const out = [`# ${s.title}`];
      for (const t of s.lines) out.push(t);
      if (bioOf(s).length) out.push('', ...bioOf(s));
      if (s.links.length) { out.push(''); s.links.forEach((l) => out.push(l.label, l.href, '')); }
      if (s.credit) out.push('', s.credit);
      return out.join('\n').trimEnd() + '\n';
    }),
    creditBlocks().concat(CREDITS.contact || []).map((b) => `---\n\n${b}\n`).join('\n')
  ).join('\n');
}
const dlg = $('#textDlg');
$('#textPre').textContent = plainText();
$('#btnText').addEventListener('click', () => dlg.showModal());
$('#btnTextClose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
$('#btnCopy').addEventListener('click', async (e) => {
  const text = $('#textPre').textContent;
  let ok = true;
  try { await navigator.clipboard.writeText(text); }
  catch {
    const r = document.createRange(); r.selectNodeContents($('#textPre'));
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    try { ok = document.execCommand('copy'); } catch { ok = false; }
  }
  e.currentTarget.textContent = ok ? (UI.copied || 'コピーしました') : (UI.copyFail || '選択したのでコピーしてね');
  setTimeout(() => { $('#btnCopy').textContent = UI.copy || 'コピー'; }, 1800);
});

/* ---------- スマホの目次 ---------- */
$('#btnToc').addEventListener('click', (e) => {
  const open = toc.classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', String(open));
});

/* ---------- 開始 ---------- */
const SILENCE = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'; // 無音 0.05秒
setActive(0);
function start(mute) {
  silent = mute;
  started = true;
  track('start');
  document.body.classList.remove('is-loading');
  if (silent) { videos[active].play().catch(() => {}); startNarration(active, { first: true }); feed.focus({ preventScroll: true }); return; }
  // スマホのSafariは、押した瞬間に鳴らした音声要素しかあとで鳴らせないので、ここで一度さわっておく
  // 鳴らすのは無音。前は「おおっ」の声で、消音が間に合わず聞こえることがあった
  rAudio.muted = true; rAudio.src = SILENCE;
  rAudio.play().catch(() => {}).finally(() => { rAudio.pause(); rAudio.muted = false; });
  tAudio.muted = true; tAudio.src = SILENCE;
  tAudio.play().catch(() => {}).finally(() => { tAudio.pause(); tAudio.muted = false; });
  piuAudio.muted = true; piuAudio.src = SILENCE;
  piuAudio.play().catch(() => {}).finally(() => { piuAudio.pause(); piuAudio.muted = false; });
  videos[active].play().catch(() => {});
  startNarration(active, { first: true });
  feed.focus({ preventScroll: true });
}
$('#btnStart').addEventListener('click', () => start(false));
$('#btnStartMute').addEventListener('click', () => start(true));
// 開始前の画面からテキスト版を開く（再生は始めない）
$('#btnTextOpen').addEventListener('click', () => dlg.showModal());
