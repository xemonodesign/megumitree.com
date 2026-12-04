// ハートの数を貯める小さな置き場所（Cloudflare Workers + KV）。
//   GET  /counts      → { about: 3, wandow: 10, ... }
//   POST /hit?id=about → その回を1つ足して、足したあとの数を返す
//   POST /ev?name=open → できごとを1つ数える（open＝開いた、start＝再生を押した、end＝一番下まで見た）
//   GET  /stats       → { open: { total: 12, days: { '2026-12-05': 3 } }, start: {...}, end: {...} }
// 出し方は counter/README.md。

const IDS = ['about', 'wandow', 'newki', 'hibot', 'chisei', 'slide', 'xemono', 'torii'];
const EVENTS = ['open', 'start', 'end'];
// 押せるのはこのサイトからだけ
const ORIGINS = ['https://megumitree.com', 'https://www.megumitree.com', 'https://torii.xemono.life', 'https://xemonodesign.github.io', 'http://localhost:4174'];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      Vary: 'Origin',
    };
    const json = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });

    const url = new URL(req.url);
    const counts = (await env.HEARTS.get('counts', 'json')) || {};

    if (req.method === 'GET' && url.pathname === '/counts') return json(counts);

    if (req.method === 'POST' && url.pathname === '/hit') {
      const id = url.searchParams.get('id');
      if (!IDS.includes(id)) return json({ error: 'unknown id' }, 400);
      if (!ORIGINS.includes(origin)) return json({ error: 'forbidden' }, 403);
      // 同時に押されると1つ2つ数え落とすことがある（ハートなので気にしない）
      counts[id] = (counts[id] || 0) + 1;
      await env.HEARTS.put('counts', JSON.stringify(counts));
      return json({ id, count: counts[id] });
    }
    if (req.method === 'GET' && url.pathname === '/stats') return json((await env.HEARTS.get('stats', 'json')) || {});

    if (req.method === 'POST' && url.pathname === '/ev') {
      const name = url.searchParams.get('name');
      if (!EVENTS.includes(name)) return json({ error: 'unknown event' }, 400);
      if (!ORIGINS.includes(origin)) return json({ error: 'forbidden' }, 403);
      const stats = (await env.HEARTS.get('stats', 'json')) || {};
      const day = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); // 日本時間の日付
      const s = (stats[name] ||= { total: 0, days: {} });
      s.total += 1;
      s.days[day] = (s.days[day] || 0) + 1;
      await env.HEARTS.put('stats', JSON.stringify(stats));
      return json({ ok: true });
    }
    return json({ error: 'not found' }, 404);
  },
};
