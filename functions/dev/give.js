/* /dev/give - coins from the owner to a named player.
 *
 * POST { add, uid, handle } records a grant for that account. GET returns the last few
 * grants, so a wrong entry can be found and read back.
 *
 * Two things are checked here, and neither comes from the page:
 *   - who is asking: devAuth verifies the Firebase ID token and the DEV_EMAILS allowlist;
 *   - that the grant is sane: a uid and a handle in the shapes the game itself uses, and
 *     an amount within the same range the owner's own coin button accepts.
 * The uid is the player's Firebase uid, which the page resolves from the username before
 * it asks. A uid that does not exist just means the grant waits for an account that never
 * comes; it cannot touch anyone else.
 */
import { json, devAuth } from '../_lib/firebase-token.js';
import { addGrant, pendingFor, recentGrants } from '../_lib/coin-grants.js';
import { recordError, errText } from '../_lib/log.js';

const UID_RE = /^[A-Za-z0-9_-]{6,128}$/;
const HANDLE_RE = /^[a-z0-9_]{3,16}$/;
const MAX = 100000;

export async function onRequestGet(context) {
  const a = await devAuth(context);
  if (a.err) return a.err;
  try {
    const rows = await recentGrants(context.env, 8);
    return json({
      ok: true,
      grants: rows.map(function (r) {
        return { handle: r.handle || '', amount: Number(r.amount) || 0, at: Number(r.at) || 0, claimed: !!r.claimed_at };
      })
    });
  } catch (e) {
    recordError(context.env, 'dev', 'grants_read_failed', { e: errText(e) });
    return json({ ok: false, err: 'grants-failed' }, 502);
  }
}

export async function onRequestPost(context) {
  const a = await devAuth(context);
  if (a.err) return a.err;

  let body = {};
  try { body = await context.request.json(); } catch (e) { return json({ ok: false, err: 'bad-json' }, 400); }
  const add = Math.trunc(Number(body && body.add));
  const uid = String((body && body.uid) || '').trim();
  const handle = String((body && body.handle) || '').trim().toLowerCase();
  if (!UID_RE.test(uid)) return json({ ok: false, err: 'bad-uid' }, 400);
  if (!HANDLE_RE.test(handle)) return json({ ok: false, err: 'bad-name' }, 400);
  if (!Number.isFinite(add) || add === 0 || Math.abs(add) > MAX) return json({ ok: false, err: 'bad-amount' }, 400);

  try {
    const g = await addGrant(context.env, { uid: uid, handle: handle, amount: add, byEmail: a.claims.email });
    const pend = await pendingFor(context.env, uid);
    let waiting = 0;
    pend.forEach(function (r) { waiting += Number(r.amount) || 0; });
    return json({ ok: true, id: g.id, handle: handle, added: add, waiting: waiting, at: g.at });
  } catch (e) {
    recordError(context.env, 'dev', 'grant_failed', { e: errText(e) });
    return json({ ok: false, err: 'grant-failed', detail: String(e && e.message ? e.message : e).slice(0, 120) }, 502);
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
