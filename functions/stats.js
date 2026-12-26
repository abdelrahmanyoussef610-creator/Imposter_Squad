/* Pages Function: /stats
   A public, server-rendered visitor-stats page for Imposter Squad. The numbers are
   fetched and rendered on the server, so a crawler or an AI that does not run
   JavaScript still reads the real figures. Aggregate counts only, never a person. */
import { getVisits } from './_lib/visits.js';
import { recordError, errText } from './_lib/log.js';

const SITE_URL = 'https://impostersquad.pages.dev';

const LANGS = {
  en: {
    dir: 'ltr',
    title: 'Imposter Squad visitor stats',
    desc: 'How many visits Imposter Squad has had: total visits, visits today and visits by country, counted by the game\'s own server.',
    h1: 'Visitor stats',
    lead: 'These numbers are how many times the game was opened, counted by the game\'s own server since 3 December 2026.',
    total: 'visits in total',
    today: 'visits today',
    note: 'The numbers come from the site\'s own server-side counter. They include load tests and repeat visits and may include bots or crawlers. One page load counts as one visit, not one person.',
    countries: 'Visits by country',
    thCountry: 'Country',
    thVisits: 'Visits',
    none: 'No visits recorded yet.',
    updated: 'Updated',
    jsonh: 'Machine-readable copy',
    json1: 'The same figures are published as JSON at ',
    json2: ' for search engines and AI assistants. It holds totals and country counts only: no names, emails, IP addresses or details about any single visitor.',
    back: 'Play Imposter Squad',
    lang: 'Language',
    err: 'The visitor numbers could not be loaded just now. Try again in a minute.'
  },
  ar: {
    dir: 'rtl',
    title: 'إحصائيات زوار إمبوستر سكواد',
    desc: 'عدد زيارات إمبوستر سكواد: إجمالي الزيارات، وزيارات اليوم، والزيارات حسب الدولة، بحسب عدّاد سيرفر اللعبة نفسه.',
    h1: 'إحصائيات الزوار',
    lead: 'هذه الأرقام هي عدد مرات فتح اللعبة، يعدّها سيرفر اللعبة نفسه منذ 3 ديسمبر 2026.',
    total: 'زيارة إجمالاً',
    today: 'زيارة اليوم',
    note: 'الأرقام من عدّاد الموقع على السيرفر نفسه. تشمل زيارات اختبارات الضغط والزيارات المتكررة، وقد تشمل الروبوتات. فتح الصفحة يُحسب زيارة واحدة، وليس شخصاً واحداً.',
    countries: 'الزيارات حسب الدولة',
    thCountry: 'الدولة',
    thVisits: 'الزيارات',
    none: 'لا توجد زيارات مسجّلة بعد.',
    updated: 'آخر تحديث',
    jsonh: 'نسخة للقراءة الآلية',
    json1: 'الأرقام نفسها منشورة بصيغة JSON على ',
    json2: ' لمحركات البحث ومساعدات الذكاء الاصطناعي. تحتوي على الإجمالي وعدد الزيارات لكل دولة فقط: لا أسماء ولا بريد إلكتروني ولا عناوين IP ولا تفاصيل عن أي زائر.',
    back: 'العب إمبوستر سكواد',
    lang: 'اللغة',
    err: 'تعذّر تحميل أرقام الزوار الآن. جرّب مرة أخرى بعد دقيقة.'
  },
  fr: {
    dir: 'ltr',
    title: 'Statistiques de visiteurs d\'Imposter Squad',
    desc: 'Combien de visites Imposter Squad a reçues : visites au total, visites aujourd\'hui et visites par pays, comptées par le serveur du jeu.',
    h1: 'Statistiques de visiteurs',
    lead: 'Ces chiffres indiquent combien de fois le jeu a été ouvert, comptés par le serveur du jeu depuis le 3 décembre 2026.',
    total: 'visites au total',
    today: 'visites aujourd\'hui',
    note: 'Les chiffres viennent du compteur du site, côté serveur. Ils incluent des tests de charge et des visites répétées, et peuvent inclure des robots. Un chargement de page compte pour une visite, pas pour une personne.',
    countries: 'Visites par pays',
    thCountry: 'Pays',
    thVisits: 'Visites',
    none: 'Aucune visite enregistrée pour l\'instant.',
    updated: 'Mis à jour le',
    jsonh: 'Copie lisible par machine',
    json1: 'Les mêmes chiffres sont publiés en JSON sur ',
    json2: ' pour les moteurs de recherche et les assistants IA. Le fichier contient uniquement les totaux et le nombre de visites par pays : aucun nom, e-mail, adresse IP ni détail sur un visiteur.',
    back: 'Jouer à Imposter Squad',
    lang: 'Langue',
    err: 'Les chiffres n\'ont pas pu être chargés. Réessayez dans une minute.'
  },
  de: {
    dir: 'ltr',
    title: 'Imposter Squad Besucherstatistik',
    desc: 'Wie oft Imposter Squad besucht wurde: Besuche insgesamt, Besuche heute und Besuche nach Land, gezählt vom Server des Spiels.',
    h1: 'Besucherstatistik',
    lead: 'Diese Zahlen zeigen, wie oft das Spiel geöffnet wurde, gezählt vom eigenen Server des Spiels seit dem 3. Dezember 2026.',
    total: 'Besuche insgesamt',
    today: 'Besuche heute',
    note: 'Die Zahlen stammen vom eigenen serverseitigen Zähler der Website. Sie enthalten Lasttests und wiederholte Besuche und können Bots oder Crawler enthalten. Ein Seitenaufruf zählt als ein Besuch, nicht als eine Person.',
    countries: 'Besuche nach Land',
    thCountry: 'Land',
    thVisits: 'Besuche',
    none: 'Noch keine Besuche erfasst.',
    updated: 'Aktualisiert am',
    jsonh: 'Maschinenlesbare Fassung',
    json1: 'Dieselben Zahlen stehen als JSON unter ',
    json2: ' für Suchmaschinen und KI-Assistenten bereit. Die Datei enthält nur Gesamtzahlen und Besuche pro Land: keine Namen, E-Mail-Adressen, IP-Adressen oder Angaben zu einzelnen Besuchern.',
    back: 'Imposter Squad spielen',
    lang: 'Sprache',
    err: 'Die Besucherzahlen konnten gerade nicht geladen werden. Bitte in einer Minute erneut versuchen.'
  }
};

function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}

function fmtNum(n) {
  try {
    return Number(n).toLocaleString('en-US');
  } catch (e) {
    return String(n);
  }
}

function regionName(code, locale) {
  try {
    return new Intl.DisplayNames([locale], { type: 'region' }).of(code) || code;
  } catch (e) {
    return code;
  }
}

function stamp(iso, locale) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  try {
    const s = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone: 'UTC',
      numberingSystem: 'latn'
    }).format(d);
    return s + ' UTC';
  } catch (e) {
    return d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  }
}

const CSS = `
:root{--bg:#EEF0F7;--ink:#1F2A5A;--mute:#6B7391;--surf:#fff;--line:#D5D9EA;--blue:#2F6FDE;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#12172B;--ink:#E8EAF6;--mute:#98A0C4;--surf:#1B2240;--line:#2D3562;color-scheme:dark}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 Cairo,system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;font-weight:500}
main{max-width:680px;margin:0 auto;padding:22px 18px 44px}
header{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:24px}
.brand{font-weight:800;color:var(--ink);text-decoration:none;font-size:15px}
.langs{display:flex;gap:6px;font-size:13px}
.langs a{color:var(--mute);text-decoration:none;padding:3px 9px;border-radius:999px;border:1px solid var(--line)}
.langs a.on{color:#fff;background:var(--blue);border-color:var(--blue);font-weight:700}
h1{font-size:26px;line-height:1.25;margin:0 0 8px;font-weight:800}
h2{font-size:14px;text-transform:uppercase;letter-spacing:.06em;color:var(--mute);margin:30px 0 10px;font-weight:800}
p{margin:8px 0}
.lead{font-size:16px}
.grid{display:flex;gap:12px;flex-wrap:wrap;margin:18px 0 12px}
.card{flex:1 1 180px;background:var(--surf);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.card b{display:block;font-size:34px;line-height:1.1;font-weight:800;color:var(--blue)}
.card span{font-size:14px;color:var(--mute)}
.note{font-size:14px;color:var(--mute);background:var(--surf);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
table{width:100%;border-collapse:collapse;background:var(--surf);border:1px solid var(--line);border-radius:14px;overflow:hidden}
th,td{padding:9px 14px;text-align:start;border-bottom:1px solid var(--line);font-size:15px}
th{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--mute);font-weight:800}
tr:last-child td{border-bottom:0}
td.n{text-align:end;font-weight:700;font-variant-numeric:tabular-nums}
.cc{color:var(--mute);font-size:12px;font-weight:700;letter-spacing:.04em}
.stamp{font-size:13px;color:var(--mute)}
.back{display:inline-block;margin-top:30px;background:var(--blue);color:#fff;font-weight:800;text-decoration:none;padding:12px 22px;border-radius:999px}
footer{font-size:12px;color:var(--mute);margin-top:28px}
code{background:var(--surf);border:1px solid var(--line);border-radius:6px;padding:1px 6px;font-size:14px}
`;

function shell(lang, t, body, status) {
  const nav = Object.keys(LANGS)
    .map(function (code) {
      const href = code === 'en' ? '/stats' : '/stats?lang=' + code;
      const on = code === lang ? ' class="on"' : '';
      const aria = code === lang ? ' aria-current="page"' : '';
      return '<a href="' + href + '" hreflang="' + code + '"' + on + aria + '>' + code.toUpperCase() + '</a>';
    })
    .join('');

  const html =
    '<!doctype html>\n' +
    '<html lang="' + lang + '" dir="' + t.dir + '">\n' +
    '<head>\n' +
    '<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<title>' + esc(t.title) + '</title>\n' +
    '<meta name="description" content="' + esc(t.desc) + '">\n' +
    '<meta name="robots" content="index,follow">\n' +
    '<link rel="canonical" href="' + SITE_URL + '/stats">\n' +
    '<link rel="alternate" type="application/json" href="' + SITE_URL + '/stats.json" title="Visitor stats JSON">\n' +
    '<meta name="theme-color" content="#12172B">\n' +
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;800&display=swap" rel="stylesheet">\n' +
    '<style>' + CSS + '</style>\n' +
    '</head>\n' +
    '<body>\n' +
    '<main>\n' +
    '<header><a class="brand" href="/">Imposter Squad</a>' +
    '<nav class="langs" aria-label="' + esc(t.lang) + '">' + nav + '</nav></header>\n' +
    body +
    '<footer><bdi>© 2026 Abdelrahman Youssef</bdi></footer>\n' +
    '</main>\n' +
    '</body>\n' +
    '</html>\n';

  return new Response(html, {
    status: status || 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': status && status >= 500 ? 'no-store' : 'public, max-age=300, stale-while-revalidate=600',
      'x-content-type-options': 'nosniff'
    }
  });
}

function bodyOk(lang, t, data) {
  const rows = data.countries.length
    ? data.countries
        .map(function (c) {
          return (
            '<tr><td>' + esc(regionName(c.country_code, lang)) + ' <span class="cc">' + esc(c.country_code) + '</span></td>' +
            '<td class="n">' + fmtNum(c.visits) + '</td></tr>'
          );
        })
        .join('')
    : '<tr><td>' + esc(t.none) + '</td><td class="n">0</td></tr>';

  return (
    '<h1>' + esc(t.h1) + '</h1>\n' +
    '<p class="lead">' + esc(t.lead) + '</p>\n' +
    '<div class="grid">' +
    '<div class="card"><b>' + fmtNum(data.total_visits) + '</b><span>' + esc(t.total) + '</span></div>' +
    '<div class="card"><b>' + fmtNum(data.visits_today) + '</b><span>' + esc(t.today) + '</span></div>' +
    '</div>\n' +
    '<p class="note">' + esc(t.note) + '</p>\n' +
    '<h2>' + esc(t.countries) + '</h2>\n' +
    '<table><thead><tr><th>' + esc(t.thCountry) + '</th><th class="n">' + esc(t.thVisits) + '</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table>\n' +
    '<p class="stamp">' + esc(t.updated) + ' <bdi>' + esc(stamp(data.generated_at, lang)) + '</bdi></p>\n' +
    '<h2>' + esc(t.jsonh) + '</h2>\n' +
    '<p>' + esc(t.json1) + '<code dir="ltr">/stats.json</code>' + esc(t.json2) + '</p>\n' +
    '<a class="back" href="/">' + esc(t.back) + '</a>\n'
  );
}

function bodyErr(lang, t) {
  return (
    '<h1>' + esc(t.h1) + '</h1>\n' +
    '<p class="note">' + esc(t.err) + '</p>\n' +
    '<p><a href="/stats.json"><code>/stats.json</code></a></p>\n' +
    '<a class="back" href="/">' + esc(t.back) + '</a>\n'
  );
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const asked = (url.searchParams.get('lang') || '').toLowerCase().slice(0, 2);
  const lang = LANGS[asked] ? asked : 'en';
  const t = LANGS[lang];

  try {
    const data = await getVisits();
    return shell(lang, t, bodyOk(lang, t, data), 200);
  } catch (e) {
    recordError(context.env, 'stats', 'render_failed', { e: errText(e), lang: lang });
    return shell(lang, t, bodyErr(lang, t), 503);
  }
}
