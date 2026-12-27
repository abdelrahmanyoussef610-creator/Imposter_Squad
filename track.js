/* track.js - what a visitor actually did inside the game.
   The visitor counter (the rex-ai worker) records the country and where a visitor came
   from. This adds what they did next: which mode they opened, whether they started a
   game on the phone, whether they played online and in which mode.
   It posts to this site's own /track endpoint, which adds the country and stores one
   small row per action. Nothing personal is sent: no name, no email, no IP address.
   The id is the game's existing local device id, and the server keeps only a hash of it.
   A ?t=1 load is the owner's test mode and is ignored, exactly like the visit counter. */
(function () {
  'use strict';
  if (window.isqTrack) return;

  var TEST = false;
  try { TEST = new URLSearchParams(location.search).get('t') === '1'; } catch (e) {}
  var sent = {};

  function did() {
    var k = 'isq_did', v = null;
    try { v = localStorage.getItem(k); } catch (e) {}
    if (!v) {
      v = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      try { localStorage.setItem(k, v); } catch (e) {}
    }
    return v;
  }

  function send(kind, name) {
    try {
      if (TEST) return;
      var key = kind + ':' + (name || '');
      if (sent[key]) return;
      sent[key] = 1;
      var body = JSON.stringify({
        d: did(),
        k: kind,
        n: String(name || '').slice(0, 24),
        p: location.pathname,
        l: (navigator.language || '').slice(0, 5),
        r: document.referrer || '',
        s: (window.ISQ_REF || '')
      });
      fetch('/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  window.isqTrack = send;

  /* one row per page load, so every action has a country and a source next to it */
  send('open', (location.pathname.replace(/^\/+|\/+$/g, '') || 'home'));

  function wrap(name, kind, label) {
    try {
      var orig = window[name];
      if (typeof orig !== 'function') return;
      window[name] = function () {
        try {
          var n = (typeof label === 'function') ? label.apply(this, arguments) : label;
          send(kind, n);
        } catch (e) {}
        return orig.apply(this, arguments);
      };
    } catch (e) {}
  }

  /* opening a mode from the home screen (rooms3 already wraps three of these; this
     wrapper sits outside it, so the mode is recorded whichever door was used) */
  wrap('milOpen', 'mode', 'million');
  wrap('bombOpen', 'mode', 'bomb');
  wrap('guessHome', 'mode', 'guess');
  wrap('oopsHome', 'mode', 'oops');

  /* starting a game on this phone */
  wrap('milStart', 'start', 'million');
  wrap('bombStart', 'start', 'bomb');
  wrap('gwStart', 'start', 'guess');
  wrap('oopsStart', 'start', 'oops');
  wrap('start', 'start', 'imposter');

  /* playing with a friend online */
  wrap('olCreate', 'online', 'friend-create');
  wrap('olJoin', 'online', 'friend-join');
  wrap('olStartGame', 'online', function () {
    var g = '';
    try { g = (window.OL && OL.cfg && OL.cfg.game) || ''; } catch (e) {}
    return g ? 'friend-play-' + g : 'friend-play';
  });

  /* rooms2: the private-code and public room flow (the one behind "create a room") */
  wrap('roomsHome', 'online', 'rooms-screen');
  wrap('r2create', 'online', 'room-create');
  wrap('r2join', 'online', 'room-join');

  /* the World room list */
  wrap('r3world', 'online', 'world-open');
  wrap('r3join', 'online', 'world-join');
  wrap('r3open', 'online', 'world-create');
  wrap('r3playnow', 'online', function (g) { return 'world-playnow-' + (g || ''); });
})();
