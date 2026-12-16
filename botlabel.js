/* botlabel.js - one source of truth for how the game names a bot, in every language it ships.
   The round also carries a visible banner while a bot is in the seat, written in the
   player's own language, so the disclosure can never fall through to another language. */
(function () {
  'use strict';
  if (window.__BOTLBL) return;
  window.__BOTLBL = 1;

  var WORD = { ar: 'بوت', en: 'Bot', fr: 'Bot', de: 'Bot' };
  var NAME = { ar: 'الكمبيوتر', en: 'Computer', fr: 'Ordinateur', de: 'Computer' };
  var BANNER = {
    ar: '🤖 بتلعب ضد بوت',
    en: '🤖 You are playing against a bot',
    fr: '🤖 Vous jouez contre un bot',
    de: '🤖 Du spielst gegen einen Bot'
  };

  function lang() {
    try { return WORD[LANG4] ? LANG4 : 'ar'; } catch (e) { return 'ar'; }
  }
  function botWord() { return WORD[lang()]; }
  function botName() { return NAME[lang()]; }
  function botBanner() { return BANNER[lang()]; }

  try {
    window.BOTWORD = botWord;
    window.BOTNAME = botName;
    window.BOTBANNER = botBanner;
  } catch (e) {}

  var isBot = false;
  function paint() {
    try {
      var app = document.getElementById('app');
      if (!app) return;
      var has = app.querySelector('.botbanner');
      if (!isBot) { if (has) has.remove(); return; }
      if (has) { has.textContent = botBanner(); return; }
      var d = document.createElement('div');
      d.className = 'botbanner';
      d.setAttribute('role', 'note');
      d.textContent = botBanner();
      d.style.cssText = 'margin:6px auto 2px;max-width:92%;text-align:center;font:800 12px/1.5 Cairo,system-ui,sans-serif;' +
        'background:rgba(244,197,66,.16);color:#F4C542;border:1px solid rgba(244,197,66,.45);' +
        'border-radius:12px;padding:6px 10px;pointer-events:none';
      app.insertBefore(d, app.firstChild);
    } catch (e) {}
  }

  /* bot rounds are the Guess Who / Oops single-player modes */
  function wrap(name, fn) {
    try {
      var orig = window[name];
      if (typeof orig !== 'function') return;
      window[name] = function () {
        try { fn.apply(this, arguments); } catch (e) {}
        var out = orig.apply(this, arguments);
        setTimeout(paint, 0);
        return out;
      };
    } catch (e) {}
  }

  try {
    ['gwStart', 'gwHand', 'gwBot', 'oStart', 'oDraw'].forEach(function (n) { wrap(n, function () {}); });
  } catch (e) {}

  try {
    var origGw = window.gwStart;
    if (typeof origGw === 'function') {
      window.gwStart = function (bot) {
        isBot = !!bot;
        var out = origGw.apply(this, arguments);
        setTimeout(paint, 0);
        return out;
      };
    }
  } catch (e) {}

  try {
    var app = document.getElementById('app');
    if (app) new MutationObserver(paint).observe(app, { childList: true });
  } catch (e) {}
  try { setTimeout(paint, 600); } catch (e) {}
})();
