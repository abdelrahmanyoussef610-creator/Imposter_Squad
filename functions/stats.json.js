/* Pages Function: /stats.json
   The machine-readable copy of the visitor numbers, for search engines and AI
   assistants. Aggregate figures only. Built here from the whitelist in
   ./_lib/visits.js, so no field of the counter other than totals and country
   counts can appear. */
import { getVisits, COUNTING_SINCE } from './_lib/visits.js';
import { recordError, errText } from './_lib/log.js';

const SITE_URL = 'https://impostersquad.pages.dev';

function countryName(code) {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code;
  } catch (e) {
    return code;
  }
}

export async function onRequest(context) {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'public, max-age=300, stale-while-revalidate=600',
    'access-control-allow-origin': '*',
    'x-content-type-options': 'nosniff'
  };

  try {
    const data = await getVisits();
    const body = {
      ok: true,
      site: 'Imposter Squad',
      site_url: SITE_URL + '/',
      page: SITE_URL + '/stats',
      about: 'How many times the game Imposter Squad was opened, counted by the site\'s own server-side counter. Aggregate figures only.',
      counting_since: COUNTING_SINCE,
      generated_at: data.generated_at,
      total_visits: data.total_visits,
      visits_today: data.visits_today,
      countries: data.countries.map(function (c) {
        return { country_code: c.country_code, country: countryName(c.country_code), visits: c.visits };
      }),
      note: 'A visit is one page load counted by the server, not one person. The totals include load tests and repeat visits and may include bots or crawlers. They do not measure unique people or organic traffic.',
      privacy: 'No names, emails, phone numbers, IP addresses, device ids, per-visitor rows or individual visit times are published here or anywhere on this site.'
    };
    return new Response(JSON.stringify(body, null, 2), { status: 200, headers });
  } catch (e) {
    recordError(context.env, 'stats.json', 'render_failed', { e: errText(e) });
    return new Response(
      JSON.stringify(
        {
          ok: false,
          site: 'Imposter Squad',
          page: SITE_URL + '/stats',
          error: 'The visitor numbers are temporarily unavailable. Try again in a few minutes.',
          generated_at: new Date().toISOString()
        },
        null,
        2
      ),
      { status: 503, headers: Object.assign({}, headers, { 'cache-control': 'no-store' }) }
    );
  }
}
