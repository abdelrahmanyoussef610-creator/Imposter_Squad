/* isq-lobby - the public-room directory for Imposter Squad (preview only).
   Small, self-contained Cloudflare Worker. It never sees a word of game content:
   it stores a room code, a preset room name, a player count and a heartbeat, and it
   expires a listing on its own if the host stops beating. Reports are appended as
   coarse counts only (room code, reason, no names, no chat).

   KV binding: LOBBY
   Routes:
     GET  /lobby                 -> { rooms: [{ code, name, count, at }] }
     POST /lobby/open  {code,name,count}   (TTL 60s, refreshed by beat)
     POST /lobby/beat  {code,count}
     POST /lobby/close {code}
     POST /lobby/report{code,reason}
*/
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400'
};
const TTL = 60;                 // a listing with no heartbeat for 60s is gone
const MAX_ROOMS = 60;
const NAME_MAX = 28;

function json(o, status) {
  return new Response(JSON.stringify(o), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, CORS)
  });
}
function clean(s, n) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
}
function codeOk(c) { return /^[A-Z0-9]{5}$/.test(c); }

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    try {
      if (path === '/lobby' && req.method === 'GET') {
        const idx = (await env.LOBBY.get('idx', 'json')) || [];
        const out = [];
        for (const code of idx.slice(0, MAX_ROOMS)) {
          const r = await env.LOBBY.get('room:' + code, 'json');
          if (!r) continue;
          if (Date.now() - r.at > TTL * 1000) { await env.LOBBY.delete('room:' + code); continue; }
          out.push({ code: r.code, name: r.name, count: r.count | 0, at: r.at });
        }
        out.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
        return json({ rooms: out, now: Date.now() });
      }

      if (req.method === 'POST') {
        let b = {};
        try { b = await req.json(); } catch (e) {}
        const code = clean(b.code, 5).toUpperCase();

        if (path === '/lobby/open') {
          if (!codeOk(code)) return json({ ok: false, err: 'bad code' }, 400);
          // crude per-IP cap so one device cannot fill the list: 4 opens a minute
          const ip = clean(req.headers.get('CF-Connecting-IP') || 'x', 40) || 'x';
          const ok = 'op:' + ip;
          const seen = parseInt((await env.LOBBY.get(ok)) || '0', 10);
          if (seen >= 4) return json({ ok: false, err: 'slow down' }, 429);
          await env.LOBBY.put(ok, String(seen + 1), { expirationTtl: 60 });
          const name = clean(b.name, NAME_MAX) || 'غرفة';
          const count = Math.max(1, Math.min(16, b.count | 0));
          await env.LOBBY.put('room:' + code, JSON.stringify({ code, name, count, at: Date.now() }), { expirationTtl: 120 });
          const idx = (await env.LOBBY.get('idx', 'json')) || [];
          if (idx.indexOf(code) < 0) {
            idx.unshift(code);
            await env.LOBBY.put('idx', JSON.stringify(idx.slice(0, MAX_ROOMS)));
          }
          return json({ ok: true });
        }

        if (path === '/lobby/beat') {
          if (!codeOk(code)) return json({ ok: false }, 400);
          const r = await env.LOBBY.get('room:' + code, 'json');
          if (!r) return json({ ok: false, gone: true });
          r.count = Math.max(1, Math.min(16, b.count | 0)) || r.count;
          r.at = Date.now();
          await env.LOBBY.put('room:' + code, JSON.stringify(r), { expirationTtl: 120 });
          return json({ ok: true });
        }

        if (path === '/lobby/close') {
          if (!codeOk(code)) return json({ ok: false }, 400);
          await env.LOBBY.delete('room:' + code);
          const idx = (await env.LOBBY.get('idx', 'json')) || [];
          await env.LOBBY.put('idx', JSON.stringify(idx.filter((c) => c !== code)));
          return json({ ok: true });
        }

        if (path === '/lobby/report') {
          const reason = clean(b.reason, 24) || 'other';
          const day = new Date().toISOString().slice(0, 10);
          const key = 'rep:' + day + ':' + code + ':' + reason;
          const n = parseInt((await env.LOBBY.get(key)) || '0', 10) + 1;
          await env.LOBBY.put(key, String(n), { expirationTtl: 60 * 60 * 24 * 30 });
          return json({ ok: true });
        }
      }
      return json({ ok: false, err: 'not found' }, 404);
    } catch (e) {
      return json({ ok: false, err: 'server' }, 500);
    }
  }
};
