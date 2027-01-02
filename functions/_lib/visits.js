/* Shared reader for the game's public visit totals.
   It asks the existing counter endpoint server-side and rebuilds the answer from a
   fixed whitelist, so only aggregate numbers can ever reach a visitor: no names,
   emails, phone numbers, IP addresses, device ids, per-visit rows or visit times.
   It is read fresh on every request (no edge cache), so the stats pages and
   /stats.json always show the counter's current reading. The counter endpoint
   itself is never exposed or changed. */

import { logError } from './log.js';

const UPSTREAM = 'https://rex-ai.abdelrahmanyoussef610-d05.workers.dev/visits-total';

export const COUNTING_SINCE = '2026-12-03';

function count(v) {
  if (typeof v !== 'number' && !(typeof v === 'string' && /^\d+$/.test(v))) return null;
  const n = Number(v);
  return Number.isSafeInteger(n) && n >= 0 ? n : null;
}

export async function getVisits() {
  const res = await fetch(UPSTREAM, {
    headers: { accept: 'application/json' },
    cf: { cacheTtl: 0, cacheEverything: false }
  });
  if (!res.ok) {
    logError('visits', 'counter_status', { status: res.status });
    throw new Error('counter answered ' + res.status);
  }
  const raw = await res.json();

  const countries = [];
  if (raw && Array.isArray(raw.countries)) {
    for (const item of raw.countries) {
      const code = String((item && item.code) || '').toUpperCase();
      const visits = count(item && item.visits);
      if (!/^[A-Z]{2}$/.test(code) || visits === null) continue;
      countries.push({ country_code: code, visits });
    }
  }
  countries.sort((a, b) => b.visits - a.visits || a.country_code.localeCompare(b.country_code));

  const out = {
    ok: true,
    total_visits: count(raw && raw.total),
    visits_today: count(raw && raw.today),
    countries,
    generated_at: raw && typeof raw.generated_at === 'string' ? raw.generated_at : new Date().toISOString()
  };
  if (out.total_visits === null || out.visits_today === null) {
    logError('visits', 'counter_shape_changed', { total: out.total_visits === null, today: out.visits_today === null });
    throw new Error('counter shape changed');
  }

  return out;
}
