/* Pages Function: /prune - the scheduled housekeeping the site cannot do on its own.
   Cloudflare Pages Functions have no cron, so a nightly GitHub Action calls this
   endpoint (see .github/workflows/nightly-prune.yml) and it drops the rows past their
   promised retention:
     lobby_rooms / lobby_opens  older than a day, so nobody can see them any more
     visit_events               older than 120 days, the privacy page's promise
     fn_errors                  older than 7 days
   It does nothing unless PRUNE_KEY is set in the project's environment and the caller
   sends the same value, so a stranger cannot make the site delete rows. */
import { logInfo, recordError, errText } from './_lib/log.js';

const DAY = 86400000;

function json(o, status) {
  return new Response(JSON.stringify(o), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const want = String((env && env.PRUNE_KEY) || '');
  const got = String(request.headers.get('x-prune-key') || '');
  if (!want) return json({ ok: false, err: 'not configured' }, 503);
  if (got !== want) return json({ ok: false, err: 'forbidden' }, 403);
  if (!env || !env.LOBBY_DB || typeof env.LOBBY_DB.prepare !== 'function') return json({ ok: false, err: 'no db' }, 503);

  const now = Date.now();
  const jobs = [
    ['lobby_rooms', 'DELETE FROM lobby_rooms WHERE beat_at < ?', now - DAY],
    ['lobby_opens', 'DELETE FROM lobby_opens WHERE at < ?', now - DAY],
    ['visit_events', 'DELETE FROM visit_events WHERE day < ?', new Date(now - 120 * DAY).toISOString().slice(0, 10)],
    ['fn_errors', 'DELETE FROM fn_errors WHERE ts < ?', new Date(now - 7 * DAY).toISOString()]
  ];
  const deleted = {};
  for (const job of jobs) {
    try {
      const r = await env.LOBBY_DB.prepare(job[1]).bind(job[2]).run();
      deleted[job[0]] = (r && r.meta && r.meta.changes) || 0;
    } catch (e) {
      if (/no such table/i.test(String((e && e.message) || e))) { deleted[job[0]] = 'no-table'; continue; }
      deleted[job[0]] = 'error';
      recordError(env, 'prune', job[0] + '_failed', { e: errText(e) });
    }
  }
  logInfo('prune', 'done', deleted);
  return json({ ok: true, at: new Date(now).toISOString(), deleted: deleted });
}

export async function onRequest() {
  return json({ ok: false, err: 'post only' }, 405);
}
