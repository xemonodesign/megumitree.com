// 検索エンジンと LLM のための、JS を動かさなくても読める文を作る。
//   node tools/static-text.mjs
// content.js / content.en.js を直したら、これを打ち直す。出すもの：
//   text.md, en/text.md     全文（テキスト版と同じ中身）
//   llms.txt                このサイトが何で、全文がどこにあるか
//   sitemap.xml
//   index.html, en/index.html の <!-- static:start --> 〜 <!-- static:end --> の中（<noscript> の全文）
import { readFileSync, writeFileSync } from 'node:fs';

const ORIGIN = 'https://torii.xemono.life';
const root = new URL('../', import.meta.url);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const blocks = (C) => (C.full || `${C.siki}\n${C.voice}`).split(/\n\s*---\s*\n/).map((b) => b.trim()).filter(Boolean).concat(C.contact || []);

const LANGS = [
  { file: 'content.js', dir: '', title: 'とりいについて', tagline: 'とりいが作ったものと面白がり方の解説', other: '[English](en/text.md)' },
  { file: 'content.en.js', dir: 'en/', title: 'About Torii', tagline: 'What Torii has made, and how to enjoy it', other: '[日本語](../text.md)' },
];

for (const L of LANGS) {
  const { SECTIONS, CREDITS } = await import(new URL(L.file, root));

  // 全文の Markdown
  const md = [`# ${L.title}`, '', L.tagline, '', `${ORIGIN}/${L.dir}`, '', L.other, ''];
  for (const s of SECTIONS) {
    md.push(`## ${s.title}`, '');
    for (const t of s.lines) md.push(t ? `${t}  ` : '');
    if (s.printOnly?.length) md.push('', ...s.printOnly.map((t) => `${t}  `));
    if (s.links.length) md.push('', ...s.links.map((l) => `- [${l.label}](${l.href})`));
    if (s.credit) md.push('', s.credit);
    md.push('');
  }
  for (const b of blocks(CREDITS)) md.push('---', '', ...b.split('\n').map((t) => (t ? `${t}  ` : '')), '');
  writeFileSync(new URL(`${L.dir}text.md`, root), md.join('\n').replace(/ +$/gm, (m) => (m.length >= 2 ? '  ' : '')).replace(/\n{3,}/g, '\n\n').trimEnd() + '\n');

  // HTML に埋める全文（JS が動かないときに見える）
  const html = ['<noscript>', '<style>.hd,.app,.loader{display:none!important}.static{max-width:40em;margin:0 auto;padding:24px 16px;line-height:1.8}.static a{color:inherit}</style>', '<article class="static">', `<h1>${esc(L.title)}</h1>`, `<p>${esc(L.tagline)}</p>`];
  for (const s of SECTIONS) {
    html.push(`<section id="t-${s.id}">`, `<h2>${esc(s.title)}</h2>`);
    for (const t of [...s.lines, ...(s.printOnly || [])]) if (t) html.push(`<p>${esc(t)}</p>`);
    if (s.links.length) html.push(`<ul>${s.links.map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join('')}</ul>`);
    if (s.credit) html.push(`<p>${esc(s.credit)}</p>`);
    html.push('</section>');
  }
  html.push(`<footer>${blocks(CREDITS).map((b) => `<p>${esc(b).replace(/\n/g, '<br>')}</p>`).join('')}</footer>`, '</article>', '</noscript>');
  const page = new URL(`${L.dir}index.html`, root);
  const src = readFileSync(page, 'utf8');
  const re = /(<!-- static:start -->)[\s\S]*?(<!-- static:end -->)/;
  if (!re.test(src)) throw new Error(`${L.dir}index.html に <!-- static:start --> がない`);
  writeFileSync(page, src.replace(re, (_, a, b) => `${a}\n${html.join('\n')}\n${b}`));
}

writeFileSync(new URL('llms.txt', root), `# とりいについて / About Torii

> とりいめぐみ（Megumi Torii、@kinakobooster）が作ったものと、その面白がり方の解説。合成音声のキャラクター siki sokdo が、ショート動画と字幕で順に案内する。
> A guide to the things Megumi Torii has made and how to enjoy them, narrated by siki sokdo, a synthesized-voice character.

ページ本体は JavaScript で動画と声を出す作りなので、文だけ読みたいときは下の全文を使ってください。
The page itself is video and voice driven by JavaScript. For the words alone, use the full text below.

## 全文 / Full text

- [日本語の全文](${ORIGIN}/text.md): サイトの原稿ぜんぶ（Wandow、ニュー木、はいロボ、知性bot、スライド、株式会社Xemono、とりいについて、クレジット）
- [Full text in English](${ORIGIN}/en/text.md): the same script in English

## ページ / Pages

- [とりいについて](${ORIGIN}/): 日本語版
- [About Torii](${ORIGIN}/en/): English version
`);

writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map((L) => `  <url>
    <loc>${ORIGIN}/${L.dir}</loc>
    <xhtml:link rel="alternate" hreflang="ja" href="${ORIGIN}/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/en/"/>
  </url>`).join('\n')}
</urlset>
`);
console.log('text.md, en/text.md, llms.txt, sitemap.xml, index.html, en/index.html');
