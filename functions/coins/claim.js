/* /coins/claim - the player takes the coins the owner sent, once.
 *
 * The claim is marked in the database before the amount comes back, so a player on two
 * devices cannot collect the same grant twice. The page then adds the amount to its own
 * balance and writes it to its own Firestore document, which is the balance of record.
 */
import { json, playerAuth } from '../_lib/firebase-token.js';
import { claimFor } from '../_lib/coin-grants.js';
import { recordError, errText } from '../_lib/log.js';

export async function onRequestPost(context) {
  const a = await playerAuth(context);
  if (a.err) return a.err;
  try {
    const c = await claimFor(context.env, a.claims.sub);
    return json({ ok: true, total: c.total, count: c.count });
  } catch (e) {
    recordError(context.env, 'coins', 'claim_failed', { e: errText(e) });
    return json({ ok: false, err: 'claim-failed' }, 502);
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
