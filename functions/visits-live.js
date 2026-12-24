/* Pages Function: /visits-live - the reader for the activity log written by /track.
   It answers the question the visitor counter cannot: of the people who came in, who
   opened which mode, who started a game, and who played online.

   Nothing that identifies anyone leaves here. There is no device id in the answer (a
   visitor is just a number for this response), no name, no email, no IP address, and a
   referrer is cut down to its host by /track before it is ever stored.

   Query: ?hours=24 (1..72, default 24) or ?since=<ISO time> for everything after a
   moment the reader already saw; ?limit=400 (1..800) caps the rows read. */

import { logWarn, logError, recordError, errText } from './_lib/log.js';

const HOURS_MAX = 72;
const ROWS_MAX = 800;
const CACHE_TTL = 15;

function json(o, status) {
  return new Response(JSON.stringify(o), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function int(v, def, lo, hi) {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n)) return def;
  return Math.max(lo, Math.min(hi, n));
}

function bump(map, key) {
  if (!key) return;
  map[key] = (map[key] || 0) + 1;
}

export async function onRequestGet(context) {
  const { request, env } = context;

  if (!env || !env.LOBBY_DB || typeof env.LOBBY_DB.prepare !== 'function') {
    return json({ ok: false, err: 'no db' }, 503);
  }

  const url = new URL(request.url);

  /* a short edge cache keeps a polling reader from hitting D1 on every tick */
  let cache = null;
  let cacheKey = null;
  try {
    cache = caches.default;
    cacheKey = new Request('https://track.internal/feed-' + url.search);
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  } catch (e) {
    logWarn('visits-live', 'cache_read_failed', { e: errText(e) });
    cache = null;
  }

  const hours = int(url.searchParams.get('hours'), 24, 1, HOURS_MAX);
  const limit = int(url.searchParams.get('limit'), 400, 1, ROWS_MAX);
  const sinceRaw = url.searchParams.get('since') || '';
  const since = sinceRaw && !isNaN(Date.parse(sinceRaw)) ? new Date(sinceRaw) : null;
  const from = since || new Date(Date.now() - hours * 3600 * 1000);
  const day = from.toISOString().slice(0, 10);

  let rows = [];
  try {
    const q = await env.LOBBY_DB
      .prepare('SELECT ts, did, kind, name, path, country, lang, ref FROM visit_events WHERE day >= ? AND ts > ? ORDER BY ts DESC LIMIT ?')
      .bind(day, from.toISOString(), limit)
      .all();
    rows = (q && q.results) || [];
  } catch (e) {
    if (/no such table/i.test(String((e && e.message) || e))) {
      logWarn('visits-live', 'table_missing', { e: errText(e) });
      return json({ ok: true, generated_at: new Date().toISOString(), window_hours: since ? null : hours, since: since ? since.toISOString() : null, latest: null, counts: { visitors: 0, events: 0, opened: {}, started: {}, online: {} }, visitors: [] });
    }
    recordError(env, 'visits-live', 'query_failed', { e: errText(e) });
    return json({ ok: false, err: 'db' }, 500);
  }

  const byDevice = {};
  const counts = { visitors: 0, events: rows.length, opened: {}, started: {}, online: {} };
  let latest = null;

  rows.forEach(function (r) {
    const ts = String(r.ts || '');
    if (!latest || ts > latest) latest = ts;
    const tag = String(r.did || '');
    let v = byDevice[tag];
    if (!v) {
      v = byDevice[tag] = {
        first: ts,
        last: ts,
        country: String(r.country || ''),
        src: String(r.ref || ''),
        lang: String(r.lang || ''),
        path: String(r.path || ''),
        actions: [],
        played: false,
        online: false
      };
    }
    if (ts < v.first) v.first = ts;
    if (ts > v.last) v.last = ts;
    if (!v.country && r.country) v.country = String(r.country);
    if (!v.src && r.ref) v.src = String(r.ref);
    const kind = String(r.kind || '');
    const name = String(r.name || '');
    const label = name ? kind + ':' + name : kind;
    if (v.actions.indexOf(label) < 0) v.actions.push(label);
    if (kind === 'mode') v.opened = true;
    if (kind === 'start') v.played = true;
    if (kind === 'online') v.online = true;
  });

  const visitors = Object.keys(byDevice).map(function (k) { return byDevice[k]; });
  visitors.sort(function (a, b) { return a.first < b.first ? 1 : a.first > b.first ? -1 : 0; });
  counts.visitors = visitors.length;
  visitors.forEach(function (v, i) {
    v.n = i + 1;
    v.actions.forEach(function (a) {
      const parts = a.split(':');
      const kind = parts[0];
      const name = parts.slice(1).join(':');
      if (kind === 'mode') bump(counts.opened, name);
      if (kind === 'start') bump(counts.started, name);
      if (kind === 'online') bump(counts.online, name);
    });
  });

  const out = {
    ok: true,
    generated_at: new Date().toISOString(),
    window_hours: since ? null : hours,
    since: since ? since.toISOString() : null,
    latest: latest,
    counts: counts,
    visitors: visitors
  };

  if (cache && cacheKey) {
    try {
      await cache.put(cacheKey, new Response(JSON.stringify(out), {
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'max-age=' + CACHE_TTL }
      }));
    } catch (e) {
      logWarn('visits-live', 'cache_write_failed', { e: errText(e) });
    }
  }
  return json(out);
}

export async function onRequest() {
  return json({ ok: false, err: 'get only' }, 405);
}
