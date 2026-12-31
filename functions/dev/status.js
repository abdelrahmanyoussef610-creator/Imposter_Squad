/* Developer-only status for the owner's account.
 *
 * The gate is here, on the server, not in the page. The page sends the Firebase ID token
 * it already has after sign-in; this function verifies that token against Google's own
 * signing certificates and then checks the verified email against an allowlist held in
 * the environment (DEV_EMAILS). Nothing about the owner's address or uid appears in any
 * file a visitor can download.
 *
 * Anything that is not a valid, unexpired token for this Firebase project signed by
 * Google gets 401. A valid token for any other account gets 403 with no data.
 */

import { logWarn, logError, recordError, errText } from '../_lib/log.js';
import { getVisits } from '../_lib/visits.js';

import { json, devAuth, PROJECT } from '../_lib/firebase-token.js';

async function online(env) {
  try {
    if (env && env.LOBBY_DB && typeof env.LOBBY_DB.prepare === 'function') {
      const rooms = await env.LOBBY_DB.prepare('SELECT COUNT(*) AS rooms, COALESCE(SUM(count),0) AS players FROM lobby_rooms').first();
      return { rooms: Number(rooms && rooms.rooms) || 0, players: Number(rooms && rooms.players) || 0, source: 'db' };
    }
  } catch (e) {
    logWarn('dev', 'lobby_db_unavailable', { e: errText(e) });
  }
  try {
    const r = await fetch('https://impostersquad.pages.dev/lobby', { headers: { accept: 'application/json' } });
    if (r.ok) {
      const j = await r.json();
      const list = Array.isArray(j) ? j : (j && j.rooms) || [];
      let players = 0;
      list.forEach(function (x) { players += Number(x && x.count) || 0; });
      return { rooms: list.length, players: players, source: 'lobby' };
    }
  } catch (e) {
    logWarn('dev', 'lobby_http_unavailable', { e: errText(e) });
  }
  return { rooms: null, players: null, source: 'unavailable' };
}

/* the last few rows the Functions wrote when something failed; the page decides how
   to show them, and nothing here is personal: a function name, a short code and a
   truncated error message. */
async function recentErrors(env) {
  try {
    if (!env || !env.LOBBY_DB || typeof env.LOBBY_DB.prepare !== 'function') return { last24h: null, recent: [] };
    const cut = new Date(Date.now() - 86400000).toISOString();
    const c = await env.LOBBY_DB.prepare('SELECT COUNT(*) AS n FROM fn_errors WHERE ts >= ?').bind(cut).first();
    const q = await env.LOBBY_DB.prepare('SELECT ts, fn, code, msg FROM fn_errors ORDER BY ts DESC LIMIT 20').all();
    return { last24h: Number(c && c.n) || 0, recent: (q && q.results) || [] };
  } catch (e) {
    if (/no such table/i.test(String((e && e.message) || e))) return { last24h: 0, recent: [] };
    logWarn('dev', 'errors_unavailable', { e: errText(e) });
    return { last24h: null, recent: [] };
  }
}

/* The panel and the public /stats page read the same thing: the counter's own aggregate
   answer, total visits and today's visits, cached for five minutes. The panel used to
   count rows in a 500-row listing of visits, so both of its numbers stopped at 500 and
   its "today" started at 22:00 UTC instead of matching the stats page. */
async function visits() {
  try {
    const v = await getVisits();
    return { today: v.visits_today, total: v.total_visits, source: 'worker' };
  } catch (e) {
    logWarn('dev', 'visits_counter_unavailable', { e: errText(e) });
    return { today: null, total: null, source: 'unavailable' };
  }
}

export async function onRequestGet(context) {
  const { env } = context;
  const a = await devAuth(context);
  if (a.err) return a.err;
  const claims = a.claims;

  const [on, vi, er] = await Promise.all([online(env), visits(), recentErrors(env)]);
  return json({
    ok: true,
    who: { email_ok: true, name: claims.name || '' },
    online: on,
    visits: vi,
    errors: er,
    at: new Date().toISOString()
  });
}

/* ---- coins ----------------------------------------------------------------
 * The balance of record is Firestore users/{uid}.coins, which the game already reads on
 * sign-in. This writes it with HIS OWN token, so Firestore's rules apply as him and no
 * admin credential lives in this function. It also answers with the new total, and the
 * page adopts that number immediately, so the browser that asked is never behind the
 * server. */

const FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/users/';

function intOf(v) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

async function readCoins(uid, token) {
  const r = await fetch(FS + encodeURIComponent(uid), { headers: { authorization: 'Bearer ' + token } });
  if (r.status === 404) return 0;
  if (!r.ok) throw new Error('read ' + r.status);
  const j = await r.json();
  const f = j && j.fields && j.fields.coins;
  if (!f) return 0;
  if (f.integerValue != null) return intOf(f.integerValue);
  if (f.doubleValue != null) return intOf(f.doubleValue);
  return 0;
}

async function writeCoins(uid, token, n) {
  const url = FS + encodeURIComponent(uid) + '?updateMask.fieldPaths=coins';
  const r = await fetch(url, {
    method: 'PATCH',
    headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
    body: JSON.stringify({ fields: { coins: { integerValue: String(n) } } })
  });
  if (!r.ok) throw new Error('write ' + r.status);
  return n;
}

export async function onRequestPost(context) {
  const a = await devAuth(context);
  if (a.err) return a.err;

  let body = {};
  try { body = await context.request.json(); } catch (e) { return json({ ok: false, err: 'bad-json' }, 400); }
  const add = Math.trunc(Number(body && body.add));
  if (!Number.isFinite(add) || add === 0 || Math.abs(add) > 100000) return json({ ok: false, err: 'bad-amount' }, 400);

  try {
    const now = await readCoins(a.claims.sub, a.token);
    const next = Math.max(0, Math.min(9999999, now + add));
    await writeCoins(a.claims.sub, a.token, next);
    return json({ ok: true, before: now, coins: next, added: next - now });
  } catch (e) {
    recordError(env, 'dev', 'coins_failed', { e: errText(e) });
    return json({ ok: false, err: 'coins-failed', detail: String(e && e.message ? e.message : e).slice(0, 120) }, 502);
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'access-control-allow-origin': 'https://impostersquad.pages.dev',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-allow-methods': 'GET,POST,OPTIONS'
    }
  });
}
