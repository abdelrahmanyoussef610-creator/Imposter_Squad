/* /coins/pending - what the owner has sent this player and they have not taken yet.
 *
 * Only the caller's own grants: the uid comes from the verified token, never from the
 * request, so no account can read another's.
 */
import { json, playerAuth } from '../_lib/firebase-token.js';
import { pendingFor } from '../_lib/coin-grants.js';

export async function onRequestGet(context) {
  const a = await playerAuth(context);
  if (a.err) return a.err;
  try {
    const rows = await pendingFor(context.env, a.claims.sub);
    let total = 0;
    rows.forEach(function (r) { total += Number(r.amount) || 0; });
    return json({ ok: true, total: total, count: rows.length });
  } catch (e) {
    return json({ ok: false, err: 'pending-failed' }, 502);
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
