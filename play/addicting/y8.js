/* Imposter Squad - Y8 build additions.
   1) Y8 SDK initialization. Fill APP_ID (and GAME_ID if the game ever shows Y8 ads) with the
      values from the game's SDK Initialization tab in the Y8 Developer Portal.
   2) Pause gameplay and mute audio when the game loses focus, which Y8's game requirements ask
      for: timers stop, audio contexts are suspended, and a pause card waits for the player. */
(function () {
  'use strict';

  /* ---------------- 1. Y8 SDK ---------------- */
  var APP_ID = ''; /* from the Y8 portal, e.g. 'AbCdEf123' */
  var GAME_ID = ''; /* only needed for Y8 ads */
  var y8sdk = null;
  function initY8() {
    if (!APP_ID || !window.y8) return;
    try {
      y8sdk = window.y8.sdk();
      var appConfig = { appId: APP_ID, autoLogin: true };
      if (GAME_ID) {
        y8sdk.init(appConfig, { gameId: GAME_ID, preloadAdBreaks: 'on', sound: 'on', onReady: function () {} });
      } else {
        y8sdk.init(appConfig);
      }
    } catch (e) { console.error('Y8 SDK init failed', e); }
  }
  window.addEventListener('y8sdk.ready', initY8, { once: true });
  if (window.y8 && window.y8.emitReadyEvent) { try { window.y8.emitReadyEvent(); } catch (e) {} }

  /* ---------------- 2. pause + mute on focus loss ---------------- */
  var timers = new Map(), seq = 1, frozen = false, overlay = null;
  var rST = window.setTimeout, rSI = window.setInterval, rCT = window.clearTimeout, rCI = window.clearInterval;

  function arm(rec) {
    if (frozen) return;
    rec.start = Date.now();
    if (rec.repeat) {
      rec.remain = rec.delay;
      rec.handle = rSI(function () {
        rec.start = Date.now(); rec.remain = rec.delay;
        try { rec.fn.apply(null, rec.args); } catch (e) { console.error(e); }
      }, Math.max(1, rec.delay));
    } else {
      rec.handle = rST(function () {
        timers.delete(rec.id);
        try { rec.fn.apply(null, rec.args); } catch (e) { console.error(e); }
      }, Math.max(0, rec.remain));
    }
  }

  window.setTimeout = function (fn, delay) {
    if (typeof fn !== 'function') return rST(fn, delay);
    var args = Array.prototype.slice.call(arguments, 2);
    var d = Math.max(0, Number(delay) || 0);
    var rec = { id: seq++, fn: fn, args: args, delay: d, repeat: false, remain: d, handle: null, start: Date.now() };
    timers.set(rec.id, rec); arm(rec);
    return rec.id;
  };
  window.setInterval = function (fn, delay) {
    if (typeof fn !== 'function') return rSI(fn, delay);
    var args = Array.prototype.slice.call(arguments, 2);
    var d = Math.max(1, Number(delay) || 1);
    var rec = { id: seq++, fn: fn, args: args, delay: d, repeat: true, remain: d, handle: null, start: Date.now() };
    timers.set(rec.id, rec); arm(rec);
    return rec.id;
  };
  window.clearTimeout = function (id) {
    var rec = timers.get(id);
    if (rec) { if (rec.handle !== null) rCT(rec.handle); timers.delete(id); return; }
    rCT(id);
  };
  window.clearInterval = function (id) {
    var rec = timers.get(id);
    if (rec) { if (rec.handle !== null) rCI(rec.handle); timers.delete(id); return; }
    rCI(id);
  };

  /* audio contexts the game creates (sound effects, tones) */
  var ctxs = [];
  ['AudioContext', 'webkitAudioContext'].forEach(function (k) {
    var C = window[k];
    if (!C) return;
    function Wrapped() {
      var c = new C();
      ctxs.push(c);
      return c;
    }
    Wrapped.prototype = C.prototype;
    try { window[k] = Wrapped; } catch (e) {}
  });

  var pausedAudio = [];
  function muteAll() {
    pausedAudio = [];
    try {
      document.querySelectorAll('audio').forEach(function (a) {
        if (!a.paused) { pausedAudio.push(a); try { a.pause(); } catch (e) {} }
      });
    } catch (e) {}
    ctxs.forEach(function (c) { try { if (c.state === 'running') c.suspend(); } catch (e) {} });
  }
  function unmuteAll() {
    ctxs.forEach(function (c) { try { if (c.state === 'suspended') c.resume(); } catch (e) {} });
    pausedAudio.forEach(function (a) { try { a.play(); } catch (e) {} });
    pausedAudio = [];
  }

  function freeze() {
    if (frozen) return;
    frozen = true;
    timers.forEach(function (rec) {
      var elapsed = Date.now() - rec.start;
      if (rec.repeat) {
        rec.remain = Math.max(1, rec.delay - (elapsed % rec.delay));
        if (rec.handle !== null) rCI(rec.handle);
      } else {
        rec.remain = Math.max(0, rec.remain - elapsed);
        if (rec.handle !== null) rCT(rec.handle);
      }
      rec.handle = null;
    });
    muteAll();
  }
  function thaw() {
    if (!frozen) return;
    frozen = false;
    timers.forEach(arm);
    unmuteAll();
  }

  function lang() {
    try { return (document.documentElement.getAttribute('lang') || 'en').slice(0, 2); } catch (e) { return 'en'; }
  }
  function showPause() {
    if (overlay) return;
    var ar = lang() === 'ar';
    overlay = document.createElement('div');
    overlay.setAttribute('dir', ar ? 'rtl' : 'ltr');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(8,10,20,.82);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#fff;text-align:center;padding:24px';
    overlay.innerHTML = '<div style="max-width:340px;width:100%;background:#1b2036;border:1px solid rgba(255,255,255,.14);' +
      'border-radius:22px;padding:26px 22px;box-shadow:0 20px 60px rgba(0,0,0,.55)">' +
      '<div style="font-size:38px;line-height:1;color:#ffd166">\u275A\u275A</div>' +
      '<h2 style="margin:14px 0 6px;font-size:22px;font-weight:800">' + (ar ? 'اللعبة متوقفة' : 'Game paused') + '</h2>' +
      '<p style="margin:0 0 18px;font-size:14px;opacity:.8">' + (ar ? 'رجعت تاني؟ كمّل من هنا.' : 'Welcome back. Continue where you left off.') + '</p>' +
      '<button id="y8resume" style="border:0;border-radius:999px;padding:14px 28px;font-size:16px;font-weight:800;cursor:pointer;' +
      'background:#ffd166;color:#221a00">' + (ar ? 'كمّل اللعب' : 'Continue') + '</button></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#y8resume').addEventListener('click', function () { hidePause(); thaw(); });
  }
  function hidePause() {
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null;
  }

  function lostFocus() { freeze(); }
  function gotFocus() { if (document.hidden) return; if (frozen) showPause(); }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) lostFocus(); else gotFocus();
  });
  window.addEventListener('blur', lostFocus);
  window.addEventListener('focus', gotFocus);
  window.addEventListener('pagehide', lostFocus);
})();
