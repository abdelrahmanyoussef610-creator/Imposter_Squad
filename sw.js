/* Imposter Squad service worker - offline shell with a versioned cache.
   The cache name is bumped whenever the shell changes, so a device drops whatever it
   was holding. Nothing that carries a ?v= string is precached: versioned scripts and
   styles are always fetched from the network first, so a stored copy can never win
   over a fresh deploy. */
var CACHE = 'isq-live-20270102d';
var SHELL = [
  './',
  'index.html',
  'manifest.json',
  'changelog.json',
  'packs.json',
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

/* Firebase's project config and token endpoints: never cached. The config response carries
   the authorized-domains list, and a cached copy kept sign-in failing after the domain was
   fixed in the Firebase console. Network only, always. */
function isAuthApi(u) {
  return /identitytoolkit\.googleapis\.com|securetoken\.googleapis\.com/.test(u);
}

function cachePut(req, res) {
  var copy = res.clone();
  caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (isAd(req.url)) return;
  if (isAuthApi(req.url)) return;
  // API paths are never cached: always network, never a stored or stale copy
  try {
    var _u = new URL(req.url);
    if (_u.origin === self.location.origin && (/^\/lobby(\/|$)/.test(_u.pathname) || /^\/api\//.test(_u.pathname) || /^\/coins\//.test(_u.pathname) || /^\/dev\//.test(_u.pathname))) return;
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
