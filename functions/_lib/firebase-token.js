/* Firebase ID tokens, verified on the server.
 *
 * Every gated route needs the same thing: take the ID token the page already holds after
 * sign-in, check it against Google's own signing keys, and hand back the verified claims.
 * The claims' `sub` is the account's uid and `email` is the address the token was issued
 * for; nothing in a request body is ever trusted for either.
 *
 * Anything that is not a valid, unexpired token for this Firebase project signed by Google
 * gets an error, and the caller answers 401. A valid token for an account that is not on
 * the owner allowlist (DEV_EMAILS) gets 403 with no data.
 */

import { logWarn, errText } from './log.js';

export const PROJECT = 'imposter-squad-7f29a';
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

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

export async function verifyIdToken(token) {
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

/* The owner gate. Returns {claims, token} or {err: Response}. */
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

/* A signed-in player's own identity, for routes that act on the caller's own account. */
export async function playerAuth(context) {
  const m = /^Bearer\s+(.+)$/i.exec(context.request.headers.get('authorization') || '');
  if (!m) return { err: json({ ok: false, err: 'no-token' }, 401) };
  try {
    const claims = await verifyIdToken(m[1]);
    return { claims: claims, token: m[1] };
  } catch (e) {
    logWarn('coins', 'player_token_rejected', { e: errText(e) });
    return { err: json({ ok: false, err: 'bad-token' }, 401) };
  }
}
