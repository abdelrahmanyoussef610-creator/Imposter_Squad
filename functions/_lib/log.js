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

export function errText(e) {
  const m = String((e && e.message) || e || '');
  return m.slice(0, 160) || 'unknown';
}
