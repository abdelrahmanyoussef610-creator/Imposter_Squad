/* Pages Function: /lobby - the public-room directory.
   Rooms live in the project's own D1 database (the LOBBY_DB binding, tables
   lobby_rooms / lobby_opens / lobby_reports), not in an edge-cache list.

   Why: the cache version kept the list of room codes in one cached array and rewrote
   it on every open and close, so two hosts opening a room at the same moment could
   drop one of them, and every listing cost one cache read per room. Each write here is
   a single statement instead: an upsert, an update or a delete. A listing is one query.

   A room dies on its own: the listing only returns rows whose heartbeat is fresh, so a
   host that stops beating disappears without anyone cleaning up. Old rows are pruned
   in the background at most once every few hours.

   Nothing personal is stored: a room code, a preset room name, a player count, the
   game and a heartbeat, plus a report counter per room and reason. The IP rate limit
   keeps one row per address and nothing else. */
import { logWarn, logError, errText } from '../_lib/log.js';

const TTL_MS = 120000;      // a room is listed while its heartbeat is younger than this
const MAX = 60;             // most rooms one listing returns
const NAME_MAX = 28;
const OPEN_PER_MIN = 4;     // room opens allowed from one address per minute

function json(o, status) {
  return new Response(JSON.stringify(o), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }
  });
}
function clean(s, n) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
}
function codeOk(c) { return /^[A-Z0-9]{5}$/.test(c); }

/* drop rows nobody can see any more, at most once every six hours per instance */
let PRUNED = 0;
async function prune(env) {
  if (PRUNED && Date.now() - PRUNED < 6 * 3600 * 1000) return;
  PRUNED = Date.now();
  try {
    const cut = Date.now() - 86400000;
    await env.LOBBY_DB.prepare('DELETE FROM lobby_rooms WHERE beat_at < ?').bind(cut).run();
    await env.LOBBY_DB.prepare('DELETE FROM lobby_opens WHERE at < ?').bind(cut).run();
  } catch (e) {
    PRUNED = 0;
    logError('lobby', 'prune_failed', { e: errText(e) });
  }
}

export async function onRequest(context) {
  const req = context.request;
  const env = context.env;
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '') || '/lobby';

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  }

  if (!env || !env.LOBBY_DB || typeof env.LOBBY_DB.prepare !== 'function') {
    logError('lobby', 'no_db', { path: path });
    return json({ ok: false, err: 'no db' }, 503);
  }

  if (path === '/lobby' && req.method === 'GET') {
    try {
      const q = await env.LOBBY_DB
        .prepare('SELECT code, name, game, count FROM lobby_rooms WHERE beat_at > ? ORDER BY count DESC, name ASC LIMIT ?')
        .bind(Date.now() - TTL_MS, MAX)
        .all();
      const rows = (q && q.results) || [];
      try { context.waitUntil(prune(env)); } catch (e) { logWarn('lobby', 'prune_not_scheduled', { e: errText(e) }); }
      return json({ rooms: rows.map(function (r) {
        return { code: r.code, name: r.name, count: r.count | 0, game: r.game || 'mil' };
      }) });
    } catch (e) {
      if (/no such table/i.test(String((e && e.message) || e))) {
        logWarn('lobby', 'table_missing', { e: errText(e) });
        return json({ rooms: [] });
      }
      logError('lobby', 'list_failed', { e: errText(e) });
      return json({ rooms: [] });
    }
  }

  if (req.method === 'POST') {
    let b = {};
    try { b = await req.json(); } catch (e) { b = {}; }
    const code = clean(b.code, 5).toUpperCase();

    if (path === '/lobby/open') {
      if (!codeOk(code)) return json({ ok: false, err: 'bad code' }, 400);
      const ip = clean(req.headers.get('CF-Connecting-IP') || 'x', 40) || 'x';
      const now = Date.now();
      try {
        /* one statement: count this open, restarting the count when the minute is up */
        const lim = await env.LOBBY_DB
          .prepare('INSERT INTO lobby_opens (ip, n, at) VALUES (?, 1, ?) ' +
                   'ON CONFLICT(ip) DO UPDATE SET n = CASE WHEN lobby_opens.at < ? THEN 1 ELSE lobby_opens.n + 1 END, at = ? ' +
                   'RETURNING n')
          .bind(ip, now, now - 60000, now)
          .first();
        const n = Number(lim && lim.n) || 1;
        if (n > OPEN_PER_MIN) return json({ ok: false, err: 'slow down' }, 429);

        const name = clean(b.name, NAME_MAX) || 'غرفة';
        const count = Math.max(1, Math.min(16, b.count | 0));
        const game = clean(b.game, 8) || 'mil';
        await env.LOBBY_DB
          .prepare('INSERT INTO lobby_rooms (code, name, game, count, beat_at, opened_at) VALUES (?,?,?,?,?,?) ' +
                   'ON CONFLICT(code) DO UPDATE SET name = excluded.name, game = excluded.game, count = excluded.count, beat_at = excluded.beat_at')
          .bind(code, name, game, count, now, now)
          .run();
        return json({ ok: true });
      } catch (e) {
        if (/no such table/i.test(String((e && e.message) || e))) {
          logWarn('lobby', 'table_missing', { e: errText(e) });
          return json({ ok: false, err: 'db' }, 503);
        }
        logError('lobby', 'open_failed', { e: errText(e) });
        return json({ ok: false, err: 'db' }, 503);
      }
    }

    if (path === '/lobby/beat') {
      if (!codeOk(code)) return json({ ok: false }, 400);
      const count = Math.max(1, Math.min(16, b.count | 0));
      try {
        const r = await env.LOBBY_DB
          .prepare('UPDATE lobby_rooms SET count = ?, beat_at = ? WHERE code = ?')
          .bind(count, Date.now(), code)
          .run();
        const changed = (r && r.meta && typeof r.meta.changes === 'number') ? r.meta.changes : 1;
        if (changed === 0) return json({ ok: false, gone: true });
        return json({ ok: true });
      } catch (e) {
        if (/no such table/i.test(String((e && e.message) || e))) return json({ ok: false, gone: true });
        logError('lobby', 'beat_failed', { e: errText(e) });
        return json({ ok: false, err: 'db' }, 503);
      }
    }

    if (path === '/lobby/close') {
      if (!codeOk(code)) return json({ ok: false }, 400);
      try {
        await env.LOBBY_DB.prepare('DELETE FROM lobby_rooms WHERE code = ?').bind(code).run();
        return json({ ok: true });
      } catch (e) {
        if (/no such table/i.test(String((e && e.message) || e))) return json({ ok: true });
        logError('lobby', 'close_failed', { e: errText(e) });
        return json({ ok: false, err: 'db' }, 503);
      }
    }

    if (path === '/lobby/report') {
      if (!codeOk(code)) return json({ ok: false }, 400);
      const reason = clean(b.reason, 24) || 'other';
      try {
        await env.LOBBY_DB
          .prepare('INSERT INTO lobby_reports (code, reason, n, at) VALUES (?,?,1,?) ' +
                   'ON CONFLICT(code, reason) DO UPDATE SET n = lobby_reports.n + 1, at = excluded.at')
          .bind(code, reason, Date.now())
          .run();
      } catch (e) {
        if (!/no such table/i.test(String((e && e.message) || e))) {
          logError('lobby', 'report_failed', { e: errText(e) });
        }
      }
      return json({ ok: true });
    }
  }
  return json({ ok: false, err: 'not found' }, 404);
}
