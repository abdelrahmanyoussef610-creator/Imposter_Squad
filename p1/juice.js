/* juice.js - feel layer for Imposter Squad (phase 1: sound, animation, micro-interactions).
   Pure client-side. Adds nothing to the game rules and touches no coin/Firebase code:
   it only listens to the screens the game already draws and adds short feedback on top.
   Loaded last, after script.js / ui3.js. Everything is guarded so a failure here can never
   stop the game from working. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ helpers */
  var LBL = {
    ar: { votes: 'التصويت', mute: 'كتم الصوت', unmute: 'تشغيل الصوت' },
    en: { votes: 'Votes', mute: 'Mute sound', unmute: 'Unmute sound' },
    fr: { votes: 'Votes', mute: 'Couper le son', unmute: 'Activer le son' },
    de: { votes: 'Stimmen', mute: 'Ton aus', unmute: 'Ton an' }
  };
  function lang() { try { return LBL[LANG4] ? LANG4 : 'en'; } catch (e) { return 'en'; } }
  function t(k) { return LBL[lang()][k]; }
  function soundOn() { try { return !!CFG.sound; } catch (e) { return true; } }
  function animOff() {
    try { if (CFG.anim === 'off') return true; } catch (e) {}
    try { if (document.documentElement.classList.contains('a-off')) return true; } catch (e) {}
    try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); } catch (e) { return false; }
  }
  function lite() { try { return CFG.anim === 'lite'; } catch (e) { return false; } }
  function buzz(p) { try { if (CFG.vib && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s).replace(/[&<>"]/g, ''); } }

  /* ------------------------------------------------------------------ sound */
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
  // unlock on the first real gesture (mobile browsers)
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
    g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(c.destination);
    o.start(at); o.stop(at + dur + 0.04);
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

  function play(name) {
    if (!soundOn()) return;
    var c = ctx(); if (!c) return;
    var T = c.currentTime;
    try {
      if (name === 'reveal') {                       // card flip
        noise(c, T, 0.2, 0.06, 600, 3600, 1.4);
        tone(c, 660, T + 0.03, 0.11, 'triangle', 0.05, 990);
        tone(c, 1320, T + 0.14, 0.12, 'sine', 0.035);
      } else if (name === 'imposter') {               // you are the imposter
        noise(c, T, 0.16, 0.07, 240, 90, 0.8);
        tone(c, 110, T, 0.55, 'sine', 0.11, 70);
        tone(c, 233, T + 0.02, 0.5, 'triangle', 0.045, 175);
        tone(c, 311, T + 0.3, 0.35, 'sine', 0.03, 220);
      } else if (name === 'tick') {                   // countdown
        tone(c, 1180, T, 0.05, 'square', 0.032);
        tone(c, 590, T, 0.07, 'sine', 0.04);
      } else if (name === 'tally') {                  // vote tally counting up
        [0, 0.06, 0.12].forEach(function (d, i) { tone(c, 900 + i * 220, T + d, 0.05, 'square', 0.025); });
      } else if (name === 'roundend') {               // round over
        [523, 392].forEach(function (f, i) { tone(c, f, T + i * 0.1, 0.22, 'triangle', 0.06); });
        noise(c, T + 0.22, 0.3, 0.05, 200, 80, 0.7);
      } else if (name === 'sparkle') {                // winner moment
        [1046, 1318, 1568, 2093].forEach(function (f, i) { tone(c, f, T + 0.12 + i * 0.06, 0.18, 'sine', 0.035); });
      }
    } catch (e) {}
  }
  window.JZ = { play: play };

  /* ------------------------------------------------------------------ overlays */
  function flash(color) {
    if (animOff()) return;
    try {
      var d = document.createElement('div');
      d.className = 'jz-flash';
      d.style.background = 'radial-gradient(circle at 50% 45%,' + color + ',transparent 70%)';
      document.body.appendChild(d);
      setTimeout(function () { try { d.remove(); } catch (e) {} }, 560);
    } catch (e) {}
  }

  function confetti(n) {
    if (animOff()) return;
    try {
      var box = document.createElement('div');
      box.className = 'jzc';
      box.setAttribute('aria-hidden', 'true');
      var cols = ['#F4C542', '#FD5A4E', '#2F6FDE', '#2E9E4F', '#A56BFF', '#fff'];
      var count = lite() ? Math.round((n || 46) * 0.45) : (n || 46);
      for (var i = 0; i < count; i++) {
        var s = document.createElement('i');
        s.style.left = (Math.random() * 100).toFixed(1) + '%';
        s.style.background = cols[i % cols.length];
        s.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
        s.style.animationDuration = (1.5 + Math.random() * 1.1).toFixed(2) + 's';
        s.style.setProperty('--dx', ((Math.random() * 120) - 60).toFixed(0) + 'px');
        s.style.setProperty('--rot', (360 + Math.random() * 540).toFixed(0) + 'deg');
        box.appendChild(s);
      }
      document.body.appendChild(box);
      setTimeout(function () { try { box.remove(); } catch (e) {} }, 3200);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ quick mute */
  function paintMute() {
    try {
      var b = document.getElementById('jzmute');
      if (!b) return;
      var on = soundOn();
      b.textContent = on ? '🔊' : '🔇';
      b.classList.toggle('off', !on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? t('mute') : t('unmute'));
      b.title = on ? t('mute') : t('unmute');
    } catch (e) {}
  }
  function mountMute() {
    try {
      if (document.getElementById('jzmute')) return;
      var b = document.createElement('button');
      b.id = 'jzmute';
      b.className = 'jz-mute';
      b.type = 'button';
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        try {
          CFG.sound = !CFG.sound;
          if (typeof cfgSave === 'function') cfgSave();
          if (typeof applyCfg === 'function') applyCfg();
          try { musSync(); } catch (e) {}
          try { adConfig({ sound: CFG.sound ? 'on' : 'off' }); } catch (e) {}
          try { if (typeof appSet === 'function' && document.querySelector('.srow')) appSet(); } catch (e) {}
        } catch (e) {}
        paintMute();
        if (soundOn()) { play('tick'); buzz(8); }
      });
      document.body.appendChild(b);
      paintMute();
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ screen hook */
  var app = document.getElementById('app');
  var seenCard = null;

  function afterScreen() {
    if (!app) return;
    try {
      // word reveal / imposter reveal
      var card = app.querySelector('.card');
      if (card && card !== seenCard) {
        seenCard = card;
        if (card.classList.contains('r')) {
          card.classList.add('jz-impcard');
          flash('rgba(216,67,43,.5)');
          play('imposter');
          buzz([25, 50, 25, 50, 95]);
        } else {
          card.classList.add('jz-flip');
          play('reveal');
          buzz(14);
        }
      } else if (!card) {
        seenCard = null;
      }
    } catch (e) {}
  }

  function enter() {
    if (!app || animOff()) return;
    try {
      app.classList.remove('jz-in');
      void app.offsetWidth;
      app.classList.add('jz-in');
    } catch (e) {}
    afterScreen();
  }

  try {
    new MutationObserver(function () { enter(); }).observe(app, { childList: true });
  } catch (e) {}

  /* ------------------------------------------------------------------ vote tally */
  function countUp(root) {
    var nums = root.querySelectorAll('.jzt-v');
    var bars = root.querySelectorAll('.jzt-bar i');
    var start = 0, dur = animOff() ? 0 : 430;
    function frame(ts) {
      if (!start) start = ts;
      var p = dur ? Math.min(1, (ts - start) / dur) : 1;
      for (var i = 0; i < nums.length; i++) {
        var v = +nums[i].getAttribute('data-v') || 0;
        nums[i].textContent = Math.round(v * p);
      }
      if (p < 1) requestAnimationFrame(frame);
    }
    try {
      for (var i = 0; i < bars.length; i++) {
        var w = bars[i].getAttribute('data-w') || '0%';
        (function (bar, width) { requestAnimationFrame(function () { bar.style.width = width; }); })(bars[i], w);
      }
      requestAnimationFrame(frame);
    } catch (e) {}
  }

  function addTally() {
    try {
      if (typeof G === 'undefined' || !G || !G.P || !G.votes) return;
      if (!app || app.querySelector('.jzt')) return;
      var max = 1;
      for (var k = 0; k < G.votes.length; k++) if (G.votes[k] > max) max = G.votes[k];
      var rows = G.P.map(function (p, i) {
        var v = +G.votes[i] || 0;
        var w = Math.round((v / max) * 100) + '%';
        return '<div class="jzt-r"><span class="jzt-n">' + esc2(p) + '</span>' +
          '<span class="jzt-bar"><i data-w="' + w + '"></i></span>' +
          '<b class="jzt-v" data-v="' + v + '">0</b></div>';
      }).join('');
      var box = document.createElement('div');
      box.className = 'jzt';
      box.innerHTML = '<div class="jzt-h">' + esc2(t('votes')) + '</div>' + rows;
      var firstBtn = app.querySelector('button.b');
      if (firstBtn && firstBtn.parentNode === app) app.insertBefore(box, firstBtn);
      else app.appendChild(box);
      countUp(box);
      play('tally');
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ wrap game steps */
  function wrap(name, fn) {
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

  // imposter result screen -> round-end cue + tally
  wrap('imp', function () {
    if (typeof G !== 'undefined' && G && !G.tie) {
      play('roundend');
      buzz([10, 40, 10, 40, 60]);
      try {
        var h = app && app.querySelector('h1.big');
        if (h && !animOff()) h.classList.add('jz-slam');
      } catch (e) {}
      addTally();
    }
  });

  // winner moment on the score screen (crew caught the imposter -> confetti)
  wrap('scores', function (msg, col) {
    if (col === 'green') {
      confetti(52);
      play('sparkle');
      buzz([12, 45, 12, 45, 90]);
    } else {
      flash('rgba(216,67,43,.35)');
    }
  });

  // vote button: firmer tap feedback
  wrap('cast', function () { buzz(16); });

  // bomb: ticking in the last 5 seconds + shake in the last 3
  var bombTimer = null, bombLast = 99;
  function stopBomb() { try { clearInterval(bombTimer); } catch (e) {} bombTimer = null; bombLast = 99; }
  function startBomb() {
    stopBomb();
    try {
      if (typeof BG === 'undefined' || !BG || !BG.end) return;
      bombTimer = setInterval(function () {
        try {
          if (typeof BG === 'undefined' || !BG || BG.over || !BG.end) return stopBomb();
          var left = BG.end - Date.now();
          if (left <= 0) return stopBomb();
          if (left <= 5200) {
            var s = Math.ceil(left / 1000);
            if (s !== bombLast) {
              bombLast = s;
              play('tick');
              buzz(9);
            }
            var fig = app && app.querySelector('.bomb');
            if (fig) { if (s <= 3) fig.classList.add('jz-hot'); else fig.classList.remove('jz-hot'); }
          }
        } catch (e) { stopBomb(); }
      }, 110);
    } catch (e) {}
  }
  wrap('bombShow', startBomb);
  wrap('bombNext', startBomb);
  wrap('bombChange', startBomb);
  wrap('boom', stopBomb);
  wrap('bombExit', stopBomb);
  wrap('toHome', stopBomb);

  // winner moments in the other modes
  wrap('milEnd', function () { confetti(44); });
  wrap('oWin', function (t2) { if (!(typeof O !== 'undefined' && O && O.bot && t2 !== 0)) confetti(40); });
  wrap('gwOver', function () { confetti(40); });

  // keep the mute icon in sync when the setting is changed from the settings screen
  wrap('cfgSet', function () { paintMute(); });

  /* ------------------------------------------------------------------ boot */
  try {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountMute);
    else mountMute();
  } catch (e) {}
  window.JZ.confetti = confetti;
  window.JZ.ready = true;

  /* on the home screen the floating mute button sat on top of the Millionaire card's
     corner, so there it moves into the header row with the other icons instead */
  function placeMute() {
    try {
      var b = document.querySelector('.jz-mute');
      if (!b) return;
      var hm = document.querySelector('#app .hm');
      var hdr = null;
      if (hm) {
        var cands = [].slice.call(hm.querySelectorAll('*')).filter(function (e) {
          return e.querySelector && e.querySelector('button') && e.children.length > 1 &&
            /⚙|🔔|👥|🪙/.test(e.textContent || '');
        });
        hdr = cands.length ? cands[cands.length - 1] : null;
      }
      if (hdr) {
        if (b.parentElement !== hdr) { b.classList.add('inhead'); hdr.appendChild(b); }
      } else if (b.classList.contains('inhead')) {
        b.classList.remove('inhead');
        document.body.appendChild(b);
      }
    } catch (e) {}
  }
  try {
    var _app = document.getElementById('app');
    if (_app) {
      var _t = null;
      new MutationObserver(function () {
        if (_t) return;
        _t = setTimeout(function () { _t = null; placeMute(); }, 60);
      }).observe(_app, { childList: true, subtree: true });
    }
  } catch (e) {}
  try { setTimeout(placeMute, 500); setTimeout(placeMute, 1500); } catch (e) {}

})();
