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

const PROJECT = 'imposter-squad-7f29a';
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const VISITS = 'https://rex-ai.abdelrahmanyoussef610-d05.workers.dev/visits?limit=500';

let CERT_CACHE = { at: 0, map: null };

export function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': 'https://impostersquad.pages.dev'
    }
  });
}

function b64urlToBytes(s) {
  s = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64urlToJson(s) {
  try { return JSON.parse(new TextDecoder().decode(b64urlToBytes(s))); } catch (e) { return null; }
}
/* Google publishes these signing keys as a JWK set, which is what Web Crypto wants: the
 * x509 endpoint hands back whole certificates and importing one of those as 'spki' throws.
 * The map is keyed by kid and cached for six hours. */
async function certs(now) {
  if (CERT_CACHE.map && now - CERT_CACHE.at < 6 * 3600 * 1000) return CERT_CACHE.map;
  const r = await fetch(JWKS_URL);
  if (!r.ok) throw new Error('jwks ' + r.status);
  const doc = await r.json();
  const map = {};
  (doc && doc.keys ? doc.keys : []).forEach(function (k) { if (k && k.kid) map[k.kid] = k; });
  if (!Object.keys(map).length) throw new Error('jwks empty');
  CERT_CACHE = { at: now, map };
  return map;
}

async function verifyIdToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('malformed');
  const head = b64urlToJson(parts[0]);
  const body = b64urlToJson(parts[1]);
  if (!head || !body) throw new Error('malformed');
  if (head.alg !== 'RS256' || !head.kid) throw new Error('alg');
  const now = Date.now();
  if (!(typeof body.exp === 'number' && body.exp * 1000 > now)) throw new Error('expired');
  if (body.aud !== PROJECT) throw new Error('aud');
  if (body.iss !== 'https://securetoken.google.com/' + PROJECT) throw new Error('iss');
  if (!body.sub) throw new Error('sub');

  const map = await certs(now);
  const jwk = map[head.kid];
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk',
    { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const data = new TextEncoder().encode(parts[0] + '.' + parts[1]);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(parts[2]), data);
  if (!ok) throw new Error('signature');
  return body;
}

function allowed(env, email) {
  const list = String((env && env.DEV_EMAILS) || '').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean);
  return !!email && list.indexOf(String(email).toLowerCase()) >= 0;
}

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

async function visits() {
  try {
    const r = await fetch(VISITS, { headers: { accept: 'application/json' } });
    if (!r.ok) {
      logWarn('dev', 'visits_counter_status', { status: r.status });
      return { today: null, total: null, source: 'unavailable' };
    }
    const j = await r.json();
    const rows = Array.isArray(j) ? j : (j && (j.rows || j.visits)) || [];
    const start = new Date(); start.setUTCHours(22, 0, 0, 0);
    if (start.getTime() > Date.now()) start.setUTCDate(start.getUTCDate() - 1);
    let today = 0;
    rows.forEach(function (x) {
      const t = Date.parse((x && (x.ts || x.time || x.at)) || '');
      if (t && t >= start.getTime()) today++;
    });
    return { today: today, total: rows.length, source: 'worker' };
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

export async function devAuth(context) {
  const { request, env } = context;
  const m = /^Bearer\s+(.+)$/i.exec(request.headers.get('authorization') || '');
  if (!m) return { err: json({ ok: false, err: 'no-token' }, 401) };
  let claims;
  try { claims = await verifyIdToken(m[1]); }
  catch (e) {
    logWarn('dev', 'token_rejected', { e: errText(e) });
    return { err: json({ ok: false, err: 'bad-token' }, 401) };
  }
  if (!allowed(env, claims.email)) return { err: json({ ok: false, err: 'not-owner' }, 403) };
  return { claims: claims, token: m[1] };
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
