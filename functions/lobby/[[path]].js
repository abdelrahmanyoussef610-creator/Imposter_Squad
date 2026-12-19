/* Pages Function: /lobby - the public-room directory for the preview.
   Deployed with the site itself (no separate worker, no dashboard step).
   Storage is the edge cache: entries carry their own max-age, so a listing dies on
   its own if the host stops beating. It holds a room code, a preset room name, a
   player count and a heartbeat, plus a report counter per room and reason. Nothing else. */
const TTL = 60;
const MAX = 60;
const NAME_MAX = 28;

function json(o, status) {
  return new Response(JSON.stringify(o), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }
  });
}
function clean(s, n) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
}
function codeOk(c) { return /^[A-Z0-9]{5}$/.test(c); }

async function get(key) {
  const c = caches.default;
  const r = await c.match(new Request('https://lobby.internal/' + key));
  if (!r) return null;
  try { return await r.json(); } catch (e) { return null; }
}
async function put(key, obj, ttl) {
  const c = caches.default;
  await c.put(new Request('https://lobby.internal/' + key), new Response(JSON.stringify(obj), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + ttl }
  }));
}

export async function onRequest(context) {
  const req = context.request;
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '') || '/lobby';

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  }

  if (path === '/lobby' && req.method === 'GET') {
    const idx = (await get('idx')) || [];
    const out = [];
    for (const code of idx.slice(0, MAX)) {
      const r = await get('room-' + code);
      if (!r) continue;
      if (Date.now() - r.at > TTL * 1000) continue;
      out.push({ code: r.code, name: r.name, count: r.count | 0, game: r.game || 'mil' });
    }
    out.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    return json({ rooms: out });
  }

  if (req.method === 'POST') {
    let b = {};
    try { b = await req.json(); } catch (e) {}
    const code = clean(b.code, 5).toUpperCase();

    if (path === '/lobby/open') {
      if (!codeOk(code)) return json({ ok: false, err: 'bad code' }, 400);
      const ip = clean(req.headers.get('CF-Connecting-IP') || 'x', 40) || 'x';
      const seen = (await get('op-' + ip)) || { n: 0 };
      if (seen.n >= 4) return json({ ok: false, err: 'slow down' }, 429);
      await put('op-' + ip, { n: seen.n + 1 }, 60);
      const name = clean(b.name, NAME_MAX) || 'غرفة';
      const count = Math.max(1, Math.min(16, b.count | 0));
      const game = clean(b.game, 8) || 'mil';
      await put('room-' + code, { code, name, count, game, at: Date.now() }, 120);
      const idx = (await get('idx')) || [];
      if (idx.indexOf(code) < 0) {
        idx.unshift(code);
        await put('idx', idx.slice(0, MAX), 300);
      }
      return json({ ok: true });
    }

    if (path === '/lobby/beat') {
      if (!codeOk(code)) return json({ ok: false }, 400);
      const r = await get('room-' + code);
      if (!r) return json({ ok: false, gone: true });
      r.count = Math.max(1, Math.min(16, b.count | 0)) || r.count;
      r.at = Date.now();
      await put('room-' + code, r, 120);
      return json({ ok: true });
    }

    if (path === '/lobby/close') {
      if (!codeOk(code)) return json({ ok: false }, 400);
      await put('room-' + code, { code, name: '', count: 0, at: 0 }, 1);
      const idx = (await get('idx')) || [];
      if (idx.indexOf(code) >= 0) await put('idx', idx.filter((c) => c !== code), 300);
      return json({ ok: true });
    }

    if (path === '/lobby/report') {
      const reason = clean(b.reason, 24) || 'other';
      const key = 'rep-' + code + '-' + reason;
      const cur = (await get(key)) || { n: 0 };
      await put(key, { n: cur.n + 1 }, 60 * 60 * 24 * 30);
      return json({ ok: true });
    }
  }
  return json({ ok: false, err: 'not found' }, 404);
}
