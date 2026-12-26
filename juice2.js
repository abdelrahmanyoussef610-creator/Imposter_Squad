/* juice2.js - second feel pass: real screen transitions, a reaction on every action,
   a wider sound bank and haptics. Pure client side, same rules as juice.js: it only
   listens to what the game already draws. Everything is guarded so a failure here can
   never stop the game. Loaded right after juice.js. */
(function () {
  'use strict';
  if (window.__JZ2) return;
  window.__JZ2 = 1;

  /* ---------------------------------------------------------------- helpers */
  function cfg() { try { return CFG; } catch (e) { return {}; } }
  function soundOn() { try { return !!CFG.sound; } catch (e) { return true; } }
  function animOff() {
    try { if (CFG.anim === 'off') return true; } catch (e) {}
    try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); } catch (e) { return false; }
  }
  function lite() { try { return CFG.anim === 'lite'; } catch (e) { return false; } }
  function buzz(p) { try { if (CFG.vib && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  /* ---------------------------------------------------------------- sound bank */
  var AC = null;
  function ctx() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { AC = new C(); } catch (e) { return null; }
    }
    try { if (AC.state === 'suspended') AC.resume(); } catch (e) {}
    return AC;
  }
  try {
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
      document.addEventListener(ev, function () { if (soundOn()) ctx(); }, { passive: true });
    });
  } catch (e) {}

  function tone(c, f0, at, dur, type, vol, f1) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, at);
    if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(c.destination);
    o.start(at); o.stop(at + dur + 0.05);
  }
  function noise(c, at, dur, vol, f0, f1, q) {
    var n = Math.max(1, Math.floor(c.sampleRate * dur));
    var b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b;
    f.type = 'bandpass'; f.Q.value = q || 1.1;
    f.frequency.setValueAtTime(f0, at);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, at + dur);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f); f.connect(g); g.connect(c.destination);
    s.start(at);
  }

  /* the second-pass bank: short, layered, never louder than the first pass */
  function play2(name) {
    if (!soundOn()) return false;
    var c = ctx(); if (!c) return false;
    var T = c.currentTime;
    try {
      if (name === 'tap') {
        noise(c, T, 0.035, 0.022, 1500, 900, 2.2);
        tone(c, 780, T, 0.035, 'sine', 0.018, 620);
      } else if (name === 'draw') {                       // a card leaving the deck
        noise(c, T, 0.11, 0.05, 700, 2600, 1.6);
        tone(c, 520, T + 0.02, 0.09, 'triangle', 0.028, 760);
      } else if (name === 'pass') {                       // handing the phone over
        tone(c, 560, T, 0.08, 'sine', 0.035, 660);
        tone(c, 780, T + 0.07, 0.09, 'sine', 0.026, 900);
      } else if (name === 'join') {
        [620, 830, 1050].forEach(function (f, i) { tone(c, f, T + i * 0.055, 0.12, 'triangle', 0.04); });
        noise(c, T, 0.14, 0.02, 1200, 3000, 1.8);
      } else if (name === 'leave') {
        [700, 520, 380].forEach(function (f, i) { tone(c, f, T + i * 0.06, 0.13, 'sine', 0.035); });
      } else if (name === 'correct') {
        tone(c, 880, T, 0.1, 'triangle', 0.05, 1050);
        tone(c, 1320, T + 0.075, 0.14, 'sine', 0.035);
        tone(c, 1760, T + 0.13, 0.12, 'sine', 0.022);
      } else if (name === 'wrong') {
        tone(c, 200, T, 0.2, 'square', 0.045, 140);
        noise(c, T, 0.16, 0.05, 320, 120, 0.9);
      } else if (name === 'deny') {
        tone(c, 160, T, 0.09, 'square', 0.04, 120);
      } else if (name === 'sweep') {                      // screen change, very quiet
        noise(c, T, 0.13, 0.016, 380, 2200, 1.4);
      } else if (name === 'coin') {
        tone(c, 1180, T, 0.06, 'sine', 0.03);
        tone(c, 1580, T + 0.05, 0.1, 'sine', 0.024);
      } else if (name === 'turn') {
        tone(c, 420, T, 0.07, 'triangle', 0.032, 520);
      } else {
        return false;
      }
      return true;
    } catch (e) { return false; }
  }

  var lastCueAt = 0, lastCueName = '';
  var HAP = {
    tap: 5, draw: 12, pass: 10, join: [12, 40, 12], leave: 18, correct: [10, 28, 10],
    wrong: [26, 55, 26], deny: 22, sweep: 0, coin: 7, turn: 8
  };
  function cue(name) {
    var now = Date.now();
    if (name === 'tap' && now - lastCueAt < 110) return;
    if (now - lastCueAt < 45 && name !== 'correct' && name !== 'wrong') return;
    lastCueAt = now; lastCueName = name;
    var played = false;
    try { played = play2(name); } catch (e) {}
    if (!played) { try { if (window.JZ && JZ.play) JZ.play(name === 'draw' ? 'reveal' : name); } catch (e) {} }
    var h = HAP[name];
    if (h) buzz(h);
    return played;
  }
  try { window.JZ2 = { cue: cue, play: play2 }; } catch (e) {}

  /* ---------------------------------------------------------------- transitions */
  var app = document.getElementById('app');
  var dir = 'fwd';
  function setDir(d) { dir = d; }

  function line() {
    try {
      if (animOff() || !app) return;
      var old = document.querySelector('.jz2-line');
      if (old) old.remove();
      var d = document.createElement('div');
      d.className = 'jz2-line';
      document.body.appendChild(d);   // never inside #app: that would re-trigger the observer
      setTimeout(function () { try { d.remove(); } catch (e) {} }, 460);
    } catch (e) {}
  }

  var lastSig = null;
  function screenSig2() {
    try {
      var a = document.getElementById('app'); if (!a) return '';
      var out = [];
      for (var i = 0; i < a.children.length; i++) {
        var c = a.children[i], cn = String(c.className || '');
        if (cn === 'pvtag' || cn === 'up' || cn.indexOf('jz2-') === 0) continue;
        out.push(c.tagName + '.' + cn);
      }
      return out.join('>');
    } catch (e) { return ''; }
  }
  function screenIn() {
    if (!app) return;
    /* only a real screen change fades: a tally, a toast or a dev-panel line is not one */
    try {
      var sig = screenSig2();
      if (sig === lastSig) return;
      lastSig = sig;
    } catch (e) {}
    try { app.classList.remove('jz-in'); } catch (e) {}
    if (animOff()) return;
    try {
      app.classList.remove('jz2-fwd', 'jz2-back');
      void app.offsetWidth;
      app.classList.add(dir === 'back' ? 'jz2-back' : 'jz2-fwd');
      if (lite()) app.classList.add('jz2-lite');
      line();
      cue('sweep');
    } catch (e) {}
    dir = 'fwd';
  }

  try { new MutationObserver(screenIn).observe(app, { childList: true }); } catch (e) {}

  /* ---------------------------------------------------------------- every tap reacts
     The press is its own Web Animation. It used to be a CSS class, and a class that sets
     `animation` replaces the element's animation shorthand: when it came off, the element's
     entrance animation (hin) started over, so the card a finger landed on dropped to
     opacity 0 and flew back in. Every scroll that began on a card made it blink. An
     Animation composes on top and leaves the element's own animation alone. */
  var pressAt = null, pressAnim = null;
  try {
    document.addEventListener('pointerdown', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('button,.btn,.chip2,[onclick]') : null;
      pressAnim = null;
      pressAt = el ? { el: el, x: ev.clientX, y: ev.clientY, t: Date.now(), mouse: ev.pointerType === 'mouse' } : null;
      if (!el) return;
      try {
        if (el.animate && !animOff()) {
          pressAnim = el.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(.96)', offset: .45 }, { transform: 'scale(1)' }],
            { duration: 130, easing: 'ease-out' }
          );
        }
      } catch (e) { pressAnim = null; }
      /* a mouse press is a press; a finger may be starting a scroll, so it only counts as a
         tap when it lifts where it landed */
      if (pressAt.mouse && !el.disabled) cue('tap');
    }, { passive: true });
    document.addEventListener('pointermove', function (ev) {
      if (!pressAt) return;
      if (Math.abs(ev.clientX - pressAt.x) > 8 || Math.abs(ev.clientY - pressAt.y) > 8) {
        if (pressAnim) { try { pressAnim.cancel(); } catch (e) {} pressAnim = null; }
      }
    }, { passive: true });
    document.addEventListener('pointerup', function (ev) {
      var p = pressAt; pressAt = null; pressAnim = null;
      if (!p || p.mouse || !p.el || p.el.disabled) return;
      if (Math.abs(ev.clientX - p.x) > 10 || Math.abs(ev.clientY - p.y) > 10) return;
      if (Date.now() - p.t > 700) return;
      cue('tap');
    }, { passive: true });
    document.addEventListener('pointercancel', function () { pressAt = null; pressAnim = null; }, { passive: true });
  } catch (e) {}

  /* ---------------------------------------------------------------- a drag is not a press
     Marks the page while it is being dragged, so CSS can keep press and hover states off
     anything a moving finger passes over. */
  try {
    var rootEl = document.documentElement, scrollEl = document.getElementById('scroll'), dragT = null;
    function dragOn() {
      try { rootEl.classList.add('isq-scroll'); } catch (e) {}
      if (dragT) clearTimeout(dragT);
      dragT = setTimeout(function () { dragT = null; try { rootEl.classList.remove('isq-scroll'); } catch (e) {} }, 200);
    }
    if (scrollEl) scrollEl.addEventListener('scroll', dragOn, { passive: true });
    document.addEventListener('touchmove', dragOn, { passive: true });
  } catch (e) {}

  /* ---------------------------------------------------------------- nav wrappers */
  function wrap(name, fn) {
    try {
      var orig = window[name];
      if (typeof orig !== 'function') return;
      window[name] = function () {
        try { fn.apply(this, arguments); } catch (e) {}
        return orig.apply(this, arguments);
      };
    } catch (e) {}
  }
  function wrapAfter(name, fn) {
    try {
      var orig = window[name];
      if (typeof orig !== 'function') return;
      window[name] = function () {
        var out = orig.apply(this, arguments);
        try { fn.apply(this, arguments); } catch (e) {}
        return out;
      };
    } catch (e) {}
  }

  // direction: leaving a screen is a back step, everything else is forward
  ['toHome', 'r2leave', 'bombExit', 'oExit'].forEach(function (n) { wrap(n, function () { setDir('back'); }); });
  ['home', 'start', 'deal', 'ask', 'vote', 'cast', 'imp', 'guess', 'fin', 'scores', 'help', 'shopOpen',
   'appSet', 'roomsHome', 'r2create', 'r2join', 'milOpen', 'bombOpen', 'gwOpen', 'oopsOpen',
   'lbOpen', 'newsOpen', 'friendsOpen', 'shopBuy', 'packsOpen'].forEach(function (n) {
    wrap(n, function () { setDir('fwd'); });
  });

  // hand-over moments: the phone changes hands, so they get their own cue
  wrapAfter('deal', function (c, rev) { cue(rev ? 'draw' : 'pass'); });
  wrapAfter('ask', function () { cue('pass'); });
  wrapAfter('vote', function () { cue('pass'); });
  wrapAfter('cast', function () { cue('tap'); });
  wrapAfter('bombNext', function () { cue('turn'); });

  // a drawn card lifts, then settles
  try {
    var seenCard = null;
    function cardCue() {
      if (!app) return;
      var card = app.querySelector('.card');
      if (!card) { seenCard = null; return; }
      if (card === seenCard) return;
      seenCard = card;
      if (animOff()) return;
      try {
        card.classList.add('jz2-lift');
        setTimeout(function () { try { card.classList.remove('jz2-lift'); } catch (e) {} }, 520);
      } catch (e) {}
      cue('draw');
    }
    new MutationObserver(cardCue).observe(app, { childList: true, subtree: true });
  } catch (e) {}

  /* ---------------------------------------------------------------- right / wrong */
  function flash2(color) {
    if (animOff()) return;
    try {
      var d = document.createElement('div');
      d.className = 'jz2-flash';
      d.style.background = 'radial-gradient(circle at 50% 50%,' + color + ',transparent 72%)';
      document.body.appendChild(d);
      setTimeout(function () { try { d.remove(); } catch (e) {} }, 520);
    } catch (e) {}
  }
  function shakeApp() {
    if (animOff() || !app) return;
    try {
      app.classList.remove('jz2-shake');
      void app.offsetWidth;
      app.classList.add('jz2-shake');
      setTimeout(function () { try { app.classList.remove('jz2-shake'); } catch (e) {} }, 380);
    } catch (e) {}
  }
  function right() { cue('correct'); flash2('rgba(46,158,79,.30)'); }
  function wrong() { cue('wrong'); flash2('rgba(216,67,43,.30)'); shakeApp(); }
  window.JZ2.right = right; window.JZ2.wrong = wrong;

  // Millionaire: the engine already records who answered right
  try {
    var MR = window.MILROOM;
    if (MR && typeof MR.answer === 'function') {
      var oa = MR.answer;
      /* The room's ok counters only move at the reveal, so comparing them here always
         said "wrong": every answer tap fired the red flash and the wrong-answer haptic
         before the result existed (and the reveal then fired it a second time).
         Answering now just gives the short tap; correct/wrong comes from the reveal. */
      MR.answer = function (id, i) {
        var out = oa.apply(this, arguments);
        if (out) { try { cue('tap'); } catch (e) {} }
        return out;
      };
    }
  } catch (e) {}

  // Guess Who and the offline quiz modes
  wrapAfter('r2gwAnswer', function () { cue('tap'); });
  wrapAfter('r2oDraw', function () { cue('draw'); });
  wrapAfter('r2oPick', function () { cue('tap'); });

  // last-resort detector: any screen that paints a correct/incorrect mark
  try {
    var hadMark = false;
    new MutationObserver(function () {
      try {
        var ok = app.querySelector('.ok,.good,.right');
        var no = app.querySelector('.no,.bad,.wrong');
        var now = !!(ok || no);
        /* hadMark already makes this once per reveal; the extra 260ms throttle could
           swallow the reveal cue when a player answers just before it */
        if (now && !hadMark) {
          if (ok && !no) right(); else if (no && !ok) wrong();
        }
        hadMark = now;
      } catch (e) {}
    }).observe(app, { childList: true, subtree: true });
  } catch (e) {}

  /* ---------------------------------------------------------------- room presence */
  var lastCount = null, roomTimer = null;
  function watchRoom() {
    try {
      if (roomTimer) return;
      roomTimer = setInterval(function () {
        try {
          if (typeof R2DEBUG === 'undefined' || !R2DEBUG) return;
          var n = (R2DEBUG.ps || []).length;
          if (lastCount === null) { lastCount = n; return; }
          if (n > lastCount) { cue('join'); toast('+1'); }
          else if (n < lastCount) { cue('leave'); }
          lastCount = n;
        } catch (e) {}
      }, 600);
    } catch (e) {}
  }
  wrapAfter('r2create', function () { lastCount = null; watchRoom(); });
  wrapAfter('r2join', function () { lastCount = null; watchRoom(); });
  wrapAfter('r2leave', function () { lastCount = null; });

  function toast(txt) {
    if (animOff()) return;
    try {
      var d = document.createElement('div');
      d.className = 'jz2-toast';
      d.textContent = txt;
      document.body.appendChild(d);
      setTimeout(function () { try { d.remove(); } catch (e) {} }, 1100);
    } catch (e) {}
  }

  /* ---------------------------------------------------------------- boot */
  try {
    if (app) app.classList.add('jz2-on');
  } catch (e) {}

  /* the page footer is static HTML, so it stayed Arabic in English mode. Build it
     from the same links in the chosen language instead of regex-translating it. */
  function syncFooter() {
    try {
      /* the game already knows every language the footer needs (Arabic, English, French,
         German). This used to treat "not Arabic" as English, so French and German pages
         got the English links. Use the game's own footer when it is there. */
      if (typeof footLang === 'function') { footLang(); return; }
      var f = document.querySelector('footer');
      if (!f) return;
      var en = true;
      try { en = (typeof LANG4 !== 'undefined') ? (LANG4 !== 'ar') : true; } catch (e) { en = true; }
      var html = en
        ? '<a href="privacy.html">Privacy Policy</a>&nbsp;· <a href="terms.html">Terms of Use</a> · ' +
          '<a href="https://abdelrahmanyoussef610-creator.github.io/" rel="me">Abdelrahman Youssef</a> · ' +
          '<a href="https://www.tiktok.com/@imposter_squad" rel="me">TikTok</a>&nbsp;· ' +
          '<a href="https://last-site-check.pages.dev/abdelrahmanyoussef610/">Browser tools</a>' +
          '<p style="font-size:12px;line-height:1.6;opacity:.7;margin:10px 0 0">© 2026 Abdelrahman Youssef — All rights reserved. ' +
          'The game and its code are the property of Abdelrahman Youssef.</p>'
        : '<a href="privacy.html">سياسة الخصوصية</a>&nbsp;· <a href="terms.html">الشروط والأحكام</a> · ' +
          '<a href="https://abdelrahmanyoussef610-creator.github.io/" rel="me">عبد الرحمن يوسف</a> · ' +
          '<a href="https://www.tiktok.com/@imposter_squad" rel="me">TikTok</a>&nbsp;· ' +
          '<a href="https://last-site-check.pages.dev/abdelrahmanyoussef610/">أدوات تعمل في المتصفح</a>' +
          '<p style="font-size:12px;line-height:1.6;opacity:.7;margin:10px 0 0">© 2026 عبد الرحمن يوسف — جميع الحقوق محفوظة. ' +
          'اللعبة وكودها ملك عبد الرحمن يوسف.</p>';
      if (f.innerHTML !== html) f.innerHTML = html;
    } catch (e) {}
  }
  try {
    syncFooter();
    setTimeout(syncFooter, 400);
    setTimeout(syncFooter, 1500);
  } catch (e) {}
  /* switching language re-renders the game but not the static footer, so rebuild it
     whenever the language changes */
  try {
    var oSetLang = window.setLangW;
    if (typeof oSetLang === 'function') {
      window.setLangW = function () {
        var r = oSetLang.apply(this, arguments);
        try { syncFooter(); setTimeout(syncFooter, 60); setTimeout(syncFooter, 400); } catch (e) {}
        return r;
      };
    }
  } catch (e) {}

})();
