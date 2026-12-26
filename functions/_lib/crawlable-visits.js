/* Add the current aggregate data to the actual HTTP body, not through JS on the
   visitor's device. Keep the static copy safe if functions are bypassed: it has
   links to the source but never contains a stale or guessed number. */
import { getVisits, COUNTING_SINCE } from './visits.js';
import { logWarn, errText } from './log.js';

const SLOT = /<!-- visit-stats:start -->[\s\S]*?<!-- visit-stats:end -->/;
const en = new Intl.NumberFormat('en-US');
const tr = new Intl.NumberFormat('tr-TR');
const EN = {
  label: 'recorded visits, all time', since: 'Counting since', asOf: 'Counter as of',
  countries: 'Visits by country', thCountry: 'Country', thVisits: 'Visits',
  empty: 'No country breakdown is available for this reading.'
};
const TR = {
  label: 'toplam ziyaret', since: 'Sayım başlangıcı', asOf: 'Sayaç zamanı',
  countries: 'Ülkeye göre ziyaretler', thCountry: 'Ülke', thVisits: 'Ziyaretler',
  empty: 'Bu ölçüm için ülke dağılımı bulunmuyor.'
};

function timestamp(data) {
  const millis = Date.parse(data.generated_at);
  // Re-serialize a date, never insert upstream strings into markup.
  return Number.isFinite(millis) ? new Date(millis).toISOString() : null;
}

function htmlStats(data, turkish) {
  const t = turkish ? TR : EN;
  const n = turkish ? tr : en;
  const ts = timestamp(data);
  const rows = data.countries.map(c => `<tr><td>${c.country_code}</td><td>${n.format(c.visits)}</td></tr>`).join('\n');
  const table = rows
    ? `<table aria-labelledby="country-heading"><thead><tr><th scope="col">${t.thCountry}</th><th scope="col">${t.thVisits}</th></tr></thead><tbody>${rows}</tbody></table>`
    : `<p>${t.empty}</p>`;
  return `<div class="card"><b id="total">${n.format(data.total_visits)}</b><span>${t.label}</span></div>
  <p class="muted">${t.since}: <time datetime="${COUNTING_SINCE}">${COUNTING_SINCE}</time>${ts ? ` · ${t.asOf}: <time datetime="${ts}">${ts.slice(0, 16).replace('T', ' ')} UTC</time>` : ''}</p>
  <section class="breakdown" aria-labelledby="country-heading"><h2 id="country-heading">${t.countries}</h2>${table}</section>`;
}

function textStats(data, markdown) {
  const ts = timestamp(data);
  const prefix = markdown ? '- ' : '';
  const rows = data.countries.map(c => `- ${c.country_code}: ${en.format(c.visits)} visits`).join('\n');
  return `\n${prefix}Total recorded visits since ${COUNTING_SINCE}: ${en.format(data.total_visits)}\n${ts ? `${prefix}Counter as of: ${ts}\n` : ''}${rows ? `\nVisits by country:\n${rows}\n` : ''}`;
}

export async function crawlableVisits(context, format) {
  const {request} = context;
  if (request.method !== 'GET' && request.method !== 'HEAD') return context.next();
  const inputHeaders = new Headers(request.headers);
  for (const key of ['if-none-match', 'if-modified-since', 'if-match', 'if-unmodified-since', 'if-range', 'range']) inputHeaders.delete(key);
  const asset = await context.next(new Request(request.url, { headers: inputHeaders, method: 'GET' }));
  if (asset.status !== 200) return asset;
  const page = format === 'en' || format === 'tr';
  const base = await asset.text();
  let body = base;
  let status = 200;
  const headers = new Headers(asset.headers);
  for (const key of ['content-length', 'content-encoding', 'etag', 'last-modified', 'accept-ranges']) headers.delete(key);
  headers.set('content-type', `${page ? 'text/html' : 'text/plain'}; charset=utf-8`);
  try {
    if (page && !SLOT.test(base)) throw new Error('visit stats template slot missing');
    const data = await getVisits();
    body = page ? base.replace(SLOT, () => htmlStats(data, format === 'tr')) : base + textStats(data, format === 'llms');
    headers.set('cache-control', 'public, max-age=60');
  } catch (error) {
    logWarn('crawlable-visits', 'temporarily_unavailable', { format, e: errText(error) });
    // Keep these pages and their non-stat content readable; do not show old figures or zero.
    headers.set('cache-control', 'no-store');
    status = page ? 503 : 200;
    if (page) headers.set('retry-after', '60');
    else body += '\nCurrent visit totals are temporarily unavailable.\n';
  }
  return new Response(request.method === 'HEAD' ? null : body, { status, headers });
}
