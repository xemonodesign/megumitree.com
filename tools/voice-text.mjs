// content.js から、fish speech に読ませる文を assets/voice/txt/ に書き出す。
//   node tools/voice-text.mjs
// できた <名前>.txt を読ませて、同じ名前の <名前>.mp3 を assets/voice/ に置く。
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { SECTIONS, REACTIONS } from '../content.js';

const dir = new URL('../assets/voice/txt/', import.meta.url);
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const list = [];
for (const s of SECTIONS) {
  // 1行めはタイトル（これも読む）
  writeFileSync(new URL(`${s.id}.txt`, dir), [s.title, '', ...s.lines].join('\n') + '\n');
  list.push(`${s.id}.mp3\t${s.title}`);
}
for (const [key, r] of Object.entries(REACTIONS)) {
  r.texts.forEach((text, i) => {
    writeFileSync(new URL(`react-${key}-${i}.txt`, dir), text + '\n');
    list.push(`react-${key}-${i}.mp3\t${text}`);
  });
}
writeFileSync(new URL('../list.tsv', dir), list.join('\n') + '\n');
console.log(list.join('\n'));
