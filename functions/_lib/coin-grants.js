/* Coin grants: coins the owner gives a named player from the developer bar.
 *
 * Why a ledger here instead of writing the player's Firestore document: the balance of
 * record is Firestore users/{uid}.coins, and Firestore's rules only let an account write
 * its own document. The owner's token therefore cannot write another player's balance, and
 * loosening that rule would let any signed-in page write anyone's coins. So a grant is
 * recorded in the project's own D1 database, and the player's own device applies it on the
 * next open, while it is signed in, with its own token - the same path their own coins
 * already take. A grant is applied exactly once: claiming marks the row before the client
 * adds the amount.
 *
 * The table is created on first use, so a fresh database needs no manual step.
 */
const TABLE = 'coin_grants';
let READY = false;

export async function ensureSchema(env) {
  if (!env || !env.LOBBY_DB || typeof env.LOBBY_DB.prepare !== 'function') throw new Error('no-db');
  if (READY) return;
  await env.LOBBY_DB.prepare(
    'CREATE TABLE IF NOT EXISTS ' + TABLE + ' (' +
    'id INTEGER PRIMARY KEY AUTOINCREMENT,' +
    'uid TEXT NOT NULL,' +
    'handle TEXT,' +
    'amount INTEGER NOT NULL,' +
    'by_email TEXT,' +
    'at INTEGER NOT NULL,' +
    'claimed_at INTEGER)'
  ).run();
  await env.LOBBY_DB.prepare('CREATE INDEX IF NOT EXISTS coin_grants_uid ON ' + TABLE + ' (uid, claimed_at)').run();
  READY = true;
}

export async function addGrant(env, g) {
  await ensureSchema(env);
  const at = Date.now();
  const r = await env.LOBBY_DB.prepare(
    'INSERT INTO ' + TABLE + ' (uid, handle, amount, by_email, at) VALUES (?, ?, ?, ?, ?)'
  ).bind(g.uid, g.handle || '', g.amount, g.byEmail || '', at).run();
  const id = (r && r.meta && r.meta.last_row_id) || null;
  return { id: id, at: at };
}

export async function pendingFor(env, uid) {
  await ensureSchema(env);
  const q = await env.LOBBY_DB.prepare(
    'SELECT id, amount, at FROM ' + TABLE + ' WHERE uid = ? AND claimed_at IS NULL ORDER BY id'
  ).bind(uid).all();
  return (q && q.results) || [];
}

/* Marks every pending grant for this account as claimed and returns what was claimed.
 * The marker is a per-call number, so two claims running at once cannot pick up each
 * other's rows. */
export async function claimFor(env, uid) {
  await ensureSchema(env);
  const mark = Date.now() * 1000 + Math.floor(Math.random() * 1000);
  await env.LOBBY_DB.prepare(
    'UPDATE ' + TABLE + ' SET claimed_at = ? WHERE uid = ? AND claimed_at IS NULL'
  ).bind(mark, uid).run();
  const q = await env.LOBBY_DB.prepare(
    'SELECT id, amount FROM ' + TABLE + ' WHERE uid = ? AND claimed_at = ?'
  ).bind(uid, mark).all();
  const rows = (q && q.results) || [];
  let total = 0;
  rows.forEach(function (r) { total += Number(r.amount) || 0; });
  return { total: total, count: rows.length, ids: rows.map(function (r) { return r.id; }) };
}

/* The owner's own record of what was given, newest first. */
export async function recentGrants(env, limit) {
  await ensureSchema(env);
  const n = Math.max(1, Math.min(50, Number(limit) || 10));
  const q = await env.LOBBY_DB.prepare(
    'SELECT id, handle, amount, at, claimed_at FROM ' + TABLE + ' ORDER BY id DESC LIMIT ?'
  ).bind(n).all();
  return (q && q.results) || [];
}
