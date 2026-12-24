/* Shared logging for the Pages Functions.
   One JSON object per line, so Cloudflare's Workers Logs can filter on it:
     {"ev":"fn","level":"error","fn":"track","code":"insert_failed","e":"...","at":"..."}
   Never put a person in a line. No IP address, no device id, no email, no name,
   no room code, no request body. Only what failed, where, and a short code for why.
   A logging call must never be the reason a request fails, so each one is guarded. */

function line(level, fn, code, extra) {
  const o = { ev: 'fn', level: level, fn: fn, code: code, at: new Date().toISOString() };
  if (extra) {
    for (const k in extra) {
      const v = extra[k];
      if (v === undefined || v === null) continue;
      o[k] = typeof v === 'number' || typeof v === 'boolean' ? v : String(v).slice(0, 160);
    }
  }
  return JSON.stringify(o);
}

function emit(fn, code, extra, write) {
  try { write(line(fn.level, fn.name, code, extra)); } catch (e) { /* logging must never throw */ }
}

export function logInfo(name, code, extra) { emit({ name: name, level: 'info' }, code, extra, console.log); }
export function logWarn(name, code, extra) { emit({ name: name, level: 'warn' }, code, extra, console.warn); }
export function logError(name, code, extra) { emit({ name: name, level: 'error' }, code, extra, console.error); }

/* Errors also go into D1, because Cloudflare's log datasets do not pick up Pages
   Functions: a line printed there is only visible while someone streams the deployment.
   A row here survives, and the developer status endpoint can read it back.
   Keeps seven days; the delete runs on the first error of a new hour. */
let LAST_PRUNE = 0;
export function recordError(env, fn, code, extra) {
  const at = new Date().toISOString();
  const msg = String((extra && (extra.e || extra.detail)) || '').slice(0, 200);
  try {
    console.error(line('error', fn, code, extra));
  } catch (e) { /* logging must never throw */ }
  try {
    if (!env || !env.LOBBY_DB || typeof env.LOBBY_DB.prepare !== 'function') return;
    const db = env.LOBBY_DB;
    const done = db.prepare('INSERT INTO fn_errors (ts, fn, code, msg) VALUES (?,?,?,?)').bind(at, fn, code, msg).run();
    if (done && typeof done.catch === 'function') done.catch(function () {});
    if (!LAST_PRUNE || Date.now() - LAST_PRUNE > 3600 * 1000) {
      LAST_PRUNE = Date.now();
      const cut = new Date(Date.now() - 7 * 86400000).toISOString();
      const pr = db.prepare('DELETE FROM fn_errors WHERE ts < ?').bind(cut).run();
      if (pr && typeof pr.catch === 'function') pr.catch(function () {});
    }
  } catch (e) { /* the sink must never break the request it is reporting on */ }
}

export function errText(e) {
  const m = String((e && e.message) || e || '');
  return m.slice(0, 160) || 'unknown';
}
