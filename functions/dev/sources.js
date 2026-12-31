/* Owner-only referral source report. Uses the developer bar's existing Firebase ID-token gate. */
import { devAuth, json } from '../_lib/firebase-token.js';

const DAYS_MAX = 120;

export async function onRequestGet(context) {
  const { request, env } = context;
  const auth = await devAuth(context);
  if (auth.err) return auth.err;
  if (!env || !env.LOBBY_DB || typeof env.LOBBY_DB.prepare !== 'function') {
    return json({ ok: false, err: 'no db' }, 503);
  }

  const url = new URL(request.url);
  const raw = parseInt(url.searchParams.get('days'), 10);
  const days = Number.isFinite(raw) ? Math.max(1, Math.min(DAYS_MAX, raw)) : 30;
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);

  try {
    const result = await env.LOBBY_DB.prepare(
      "SELECT src, COUNT(*) AS visits, COUNT(DISTINCT did) AS devices, MIN(day) AS first_day, MAX(day) AS last_day " +
      "FROM visit_events WHERE kind = 'open' AND src <> '' AND day >= ? GROUP BY src ORDER BY visits DESC"
    ).bind(since).all();
    const sources = ((result && result.results) || []).map(function (row) {
      return {
        source: String(row.src || '').slice(0, 24),
        visits: Number(row.visits) || 0,
        devices: Number(row.devices) || 0,
        first_day: String(row.first_day || ''),
        last_day: String(row.last_day || '')
      };
    });
    return json({
      ok: true,
      window_days: days,
      since: since,
      tagged_visits: sources.reduce(function (sum, row) { return sum + row.visits; }, 0),
      sources: sources,
      note: 'One page load counts as one visit, not one person. Visits without a ?ref= tag are not listed here. The totals include repeat visits and may include bots.'
    });
  } catch (e) {
    const message = String((e && e.message) || '');
    if (/no such table/i.test(message)) {
      return json({ ok: true, window_days: days, since: since, tagged_visits: 0, sources: [], note: 'No tagged visits recorded in this window.' });
    }
    if (/no such column/i.test(message)) {
      return json({ ok: false, err: 'source-column-not-ready' }, 503);
    }
    return json({ ok: false, err: 'db' }, 500);
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'access-control-allow-origin': 'https://impostersquad.pages.dev',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-allow-methods': 'GET,OPTIONS',
      'cache-control': 'no-store',
      'vary': 'Origin'
    }
  });
}

export async function onRequestPost() {
  return json({ ok: false, err: 'get only' }, 405);
}

export async function onRequestPut() {
  return json({ ok: false, err: 'get only' }, 405);
}

export async function onRequestDelete() {
  return json({ ok: false, err: 'get only' }, 405);
}

export async function onRequestPatch() {
  return json({ ok: false, err: 'get only' }, 405);
}

export async function onRequestHead() {
  return new Response(null, { status: 405 });
}

export async function onRequest() {
  return json({ ok: false, err: 'get only' }, 405);
}
