/* Imposter Squad service worker - offline shell with a versioned cache */
var CACHE = 'isq-p4-content-20261219j';
var SHELL = [
  './',
  'index.html',
  'style.css?v=20261205a',
  'anim.css?v=1',
  'script.js?v=20261212b',
  'ui2.js?v=9',
  'music2.js?v=2',
  'helpbot.js?v=27',
  'friends.js?v=3',
  'milen.js?v=4',
  'flags.js?v=1',
  'milx.js?v=9',
  'ui3.js?v=7',
  'store2.js?v=1',
  'store2.css?v=1',
  'changelog.json',
  'packs.json',
  'manifest.json',
  '1-icon-512.png',
  '2-icon-192.png',
  '3-apple-touch-icon.png',
  '1-icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isAd(u) {
  return /googlesyndication|doubleclick|googletagservices|googletagmanager|google-analytics/.test(u);
}

function cachePut(req, res) {
  var copy = res.clone();
  caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (isAd(req.url)) return;
  // API paths are never cached: always network, never a stored or stale copy
  try {
    var _u = new URL(req.url);
    if (_u.origin === self.location.origin && (/^\/lobby(\/|$)/.test(_u.pathname) || /^\/api\//.test(_u.pathname))) return;
  } catch (e2) {}

  var url = new URL(req.url);
  var sameOrigin = url.origin === self.location.origin;
  var isDoc = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') > -1;
  var isCode = sameOrigin && /\.(js|css|json)$/.test(url.pathname);

  if (isDoc || isCode) {
    e.respondWith(
      fetch(req).then(function (r) {
        if (r && r.status === 200) cachePut(req, r);
        return r;
      }).catch(function () {
        return caches.match(req).then(function (m) {
          return m || (isDoc ? caches.match('index.html') : undefined);
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (m) {
      if (m) return m;
      return fetch(req).then(function (r) {
        if (r && (r.status === 200 || r.type === 'opaque')) cachePut(req, r);
        return r;
      });
    })
  );
});
