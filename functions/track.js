/* Pages Function: /track - one small row per thing a visitor did inside the game.
   The visitor counter is the rex-ai worker, which records the country and the referrer
   of each visit. This endpoint adds what happened after that: which mode was opened,
   whether a game was started on the phone, whether a room was opened or joined online
   and in which mode.

   Storage is the project's own D1 database (the LOBBY_DB binding, the same database the
   lobby uses). Nothing personal is kept: no name, no email, no IP address. The device id
   the page sends is stored only as a SHA-256 hash, so one visitor's actions group
   together without the id itself, and the referrer is cut down to its host.

   The page skips a ?t=1 test load and this endpoint skips it again, so the owner's own
   test opens never land in the log. */

import { logInfo, logWarn, logError, recordError, errText } from './_lib/log.js';

const KINDS = { open: 1, mode: 1, start: 1, online: 1 };
const IP_MAX = 60;       // events accepted from one IP per minute
const DEV_MAX = 400;     // events accepted from one device per day
const BODY_MAX = 1200;

function json(o, status) {
  return new Response(JSON.stringify(o), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function clean(s, n, allowSlash) {
  const re = allowSlash ? /[^a-zA-Z0-9._/-]/g : /[^a-zA-Z0-9._-]/g;
  return String(s == null ? '' : s).replace(re, '').slice(0, n);
}

async function hash(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s)));
  return Array.from(new Uint8Array(buf)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('').slice(0, 16);
}

function host(ref) {
  try {
    const u = new URL(String(ref));
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    return u.hostname.replace(/^www\./, '').slice(0, 60);
  } catch (e) { return ''; }
}

/* A tiny fixed-window counter in the edge cache, the same way the lobby rate-limits. */
async function hit(key, ttl) {
  try {
    const c = caches.default;
    const r = await c.match(new Request('https://track.internal/' + key));
    let n = 0;
    if (r) { try { n = (await r.json()).n | 0; } catch (e) {} }
    n += 1;
    await c.put(new Request('https://track.internal/' + key), new Response(JSON.stringify({ n: n }), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + ttl }
    }));
    return n;
  } catch (e) {
    logWarn('track', 'rate_counter_unavailable', { e: errText(e) });
    return 0;
  }
}

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS visit_events (' +
  ' id INTEGER PRIMARY KEY AUTOINCREMENT,' +
  ' ts TEXT NOT NULL,' +
  ' day TEXT NOT NULL,' +
  ' did TEXT NOT NULL,' +
  ' kind TEXT NOT NULL,' +
  ' name TEXT NOT NULL DEFAULT \'\',' +
  ' path TEXT NOT NULL DEFAULT \'\',' +
  ' country TEXT NOT NULL DEFAULT \'\',' +
  ' lang TEXT NOT NULL DEFAULT \'\',' +
  ' ref TEXT NOT NULL DEFAULT \'\',' +
  ' src TEXT NOT NULL DEFAULT \'\')',
  'CREATE INDEX IF NOT EXISTS visit_events_day ON visit_events(day)',
  'CREATE TABLE IF NOT EXISTS fn_errors (' +
  ' id INTEGER PRIMARY KEY AUTOINCREMENT,' +
  ' ts TEXT NOT NULL,' +
  ' fn TEXT NOT NULL,' +
  ' code TEXT NOT NULL,' +
  ' msg TEXT NOT NULL DEFAULT \'\')',
  'CREATE INDEX IF NOT EXISTS fn_errors_ts ON fn_errors(ts)'
];

/* Columns added after the table was first created. CREATE TABLE IF NOT EXISTS never
   changes an existing table, so each one is applied once per instance and a "duplicate
   column" answer just means it is already there. */
const MIGRATIONS = [
  'ALTER TABLE visit_events ADD COLUMN src TEXT NOT NULL DEFAULT \'\''
];
let MIGRATED = 0;
async function migrate(env) {
  if (MIGRATED) return;
  let complete = true;
  for (const sql of MIGRATIONS) {
    try {
      await env.LOBBY_DB.prepare(sql).run();
    } catch (e) {
      if (!/duplicate column/i.test(String((e && e.message) || ''))) {
        complete = false;
        logWarn('track', 'migrate_failed', { e: errText(e) });
      }
    }
  }
  if (complete) MIGRATED = 1;
}

/* The privacy page promises 120 days, the same as the visit records, so old rows are
   dropped from the log. This runs at most once every six hours per instance. */
let PRUNED = 0;
async function prune(env) {
  if (PRUNED && Date.now() - PRUNED < 6 * 3600 * 1000) return;
  PRUNED = Date.now();
  try {
    const cut = new Date(Date.now() - 120 * 86400000).toISOString().slice(0, 10);
    await env.LOBBY_DB.prepare('DELETE FROM visit_events WHERE day < ?').bind(cut).run();
  } catch (e) {
    PRUNED = 0;
    recordError(env, 'track', 'prune_failed', { e: errText(e) });
  }
}

async function ensure(env) {
  for (const sql of SCHEMA) await env.LOBBY_DB.prepare(sql).run();
}

function insert(env, row) {
  return env.LOBBY_DB
    .prepare('INSERT INTO visit_events (ts, day, did, kind, name, path, country, lang, ref, src) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .bind(row.ts, row.day, row.did, row.kind, row.name, row.path, row.country, row.lang, row.ref, row.src)
    .run();
}

export async function onRequestPost(context) {
  const { request, env } = context;

  if (!env || !env.LOBBY_DB || typeof env.LOBBY_DB.prepare !== 'function') {
    return json({ ok: false, err: 'no db' }, 503);
  }

  const text = await request.text();
  if (text.length > BODY_MAX) return json({ ok: false, err: 'big' }, 413);

  let b = {};
  try { b = JSON.parse(text); } catch (e) {
    logInfo('track', 'bad_body', { n: text.length });
    return json({ ok: false, err: 'json' }, 400);
  }
  if (!b || typeof b !== 'object') return json({ ok: false, err: 'json' }, 400);

  /* the owner's test mode: the page already refuses to send these, and a hand-made
     call that says so is refused here too, so a test never looks like a visitor */
  if (b.t === 1 || b.t === '1') return json({ ok: true, skipped: 1 });

  const kind = String(b.k || '');
  if (!KINDS[kind]) return json({ ok: false, err: 'kind' }, 400);

  const did = String(b.d || '');
  if (did.length < 4 || did.length > 64) return json({ ok: false, err: 'id' }, 400);

  const name = clean(b.n, 24);
  const path = clean(b.p, 60, true) || '/';
  const lang = clean(b.l, 10);
  const ref = host(b.r);
  const src = clean(b.s, 24);

  const ip = clean(request.headers.get('CF-Connecting-IP') || 'x', 40) || 'x';
  if (await hit('ip-' + ip, 60) > IP_MAX) return json({ ok: false, err: 'slow' }, 429);

  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const tag = await hash(did);
  if (await hit('dev-' + tag + '-' + day, 86400) > DEV_MAX) return json({ ok: true, skipped: 1 });

  const row = {
    ts: now.toISOString(),
    day: day,
    did: tag,
    kind: kind,
    name: name,
    path: path,
    country: String((request.cf && request.cf.country) || '').toUpperCase().slice(0, 2),
    lang: lang,
    ref: ref,
    src: src
  };

  try {
    await migrate(env);
  } catch (e) { logWarn('track', 'migrate_skipped', { e: errText(e) }); }

  try {
    await insert(env, row);
  } catch (e) {
    if (!/no such table/i.test(String((e && e.message) || e))) {
      recordError(env, 'track', 'insert_failed', { e: errText(e) });
      return json({ ok: false, err: 'db' }, 500);
    }
    logWarn('track', 'table_missing_creating', { e: errText(e) });
    await ensure(env);
    try {
      await insert(env, row);
    } catch (e2) {
      recordError(env, 'track', 'insert_failed_after_create', { e: errText(e2) });
      return json({ ok: false, err: 'db' }, 500);
    }
  }

  try { context.waitUntil(prune(env)); } catch (e) { logWarn('track', 'prune_not_scheduled', { e: errText(e) }); }
  return json({ ok: true });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': 'https://impostersquad.pages.dev', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
}

export async function onRequest() {
  return json({ ok: false, err: 'post only' }, 405);
}
