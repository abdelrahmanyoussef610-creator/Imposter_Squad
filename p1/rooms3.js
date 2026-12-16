/* rooms3.js - the World door: public rooms, and the bot that takes the empty seat.
   Rules it keeps: no free text anywhere (preset phrases only, handled in rooms2), no
   names or profiles, listing shows a room name and a player count only, and when World
   finds nobody the bot takes the seat automatically - no prompt, no extra tap - with the
   opponent labelled as a bot on the round screen. */
(function () {
  'use strict';
  if (window.__R3) return;
  window.__R3 = 1;

  function ar() { try { return LANG4 === 'ar'; } catch (e) { return true; } }
  function L(a, e) { return ar() ? a : e; }
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s).replace(/[&<>"]/g, ''); } }
  function api() { try { return window.R2PUB; } catch (e) { return null; } }

  /* the player's own level, so the bot plays at the level they are on */
  function level() {
    try {
      if (typeof GW !== 'undefined' && GW && GW.lv) return Math.max(1, Math.min(50, GW.lv | 0));
      var v = parseInt(localStorage.getItem('isq_gw_lv') || '0', 10);
      if (v > 0) return Math.max(1, Math.min(50, v));
    } catch (e) {}
    return 1;
  }

  /* no one in World: the bot sits down right away, and the round says it is a bot */
  function seatBot() {
    try {
      if (typeof gwStart === 'function') { gwStart(true, level(), 0); return; }
    } catch (e) {}
    try { if (typeof home === 'function') home(); } catch (e) {}
  }

  function row(r) {
    var n = r.count | 0;
    return '<button class="b" onclick="r3join(\'' + esc2(r.code) + '\')" style="display:flex;justify-content:space-between;align-items:center;width:100%">' +
      '<span>' + esc2(r.name || L('غرفة', 'Room')) + '</span>' +
      '<span class="m s" style="margin:0">' + n + ' ' + L('لاعب', 'players') + '</span></button>';
  }

  function draw(rooms, game) {
    rooms = (rooms || []).filter(function (r) { return !r.game || r.game === game; });
    var head = '<button class="up" onclick="r3back()" aria-label="' + L('رجوع', 'Back') + '">' + (ar() ? '→' : '←') + '</button>' +
      '<h1 class="big">🌍 ' + L('عالمي', 'World') + '</h1>' +
      '<p class="m s">' + (MODE_LBL[game] || '') + '</p>' +
      '<p class="m s">' + L('غرف مفتوحة دلوقتي — اسم الغرفة وعدد اللاعبين بس.', 'Open rooms right now - a room name and a player count only.') + '</p>';
    if (!rooms || !rooms.length) {
      /* an empty World used to bounce straight back to the same screen, so the door
         looked dead. Stay on the World screen, say nobody is there, and offer the
         computer for the games that have one. */
      var botBtn = (game === 'gw')
        ? '<button class="b g" style="width:100%;max-width:320px" onclick="r3bot(\'' + game + '\')">' + L('العب مع الكمبيوتر', 'Play with the computer') + '</button>'
        : '';
      V.h = 1; /* the shell arrow would double up with the World screen's own back arrow */
      V(head + '<p class="m">' + L('مفيش حد متاح دلوقتي.', 'Nobody available right now.') + '</p>' + botBtn +
        '<button class="t" onclick="r3world(\'' + game + '\')">' + L('حدّث القائمة', 'Refresh') + '</button>' +
        '<button class="t" onclick="r3back()">' + L('رجوع', 'Back') + '</button>');
      return;
    }
    V.h = 1;
    V(head + '<div class="wrap">' + rooms.slice(0, 12).map(row).join('') + '</div>' +
      '<p class="m s">' + L('كل غرفة عامة ليها وقت، وبتقفل لما الهوست يطلع. الكلام جمل جاهزة بس.', 'Every public room has a time limit and closes when the host leaves. Talking is preset phrases only.') + '</p>' +
      '<button class="t" onclick="r3world()">' + L('حدّث القائمة', 'Refresh') + '</button>');
  }

  var WORLD_GAMES = ['mil', 'gw', 'oops'];
  var MODE_FN = { mil: 'milOpen', gw: 'guessHome', oops: 'oopsHome' };
  var MODE_LBL = { mil: '💰 Millionaire', gw: '? Guess Who', oops: '🃏 Oops!' };

  function worldAllowed() {
    try { return WORLD_GAMES.indexOf(R2DEBUG && R2DEBUG.game) >= 0; } catch (e) { return false; }
  }

  function fallback(game) {
    try {
      var fn = window[MODE_FN[game]];
      if (typeof fn === 'function') { fn(); return; }
    } catch (e) {}
    try { if (typeof home === 'function') home(); } catch (e) {}
  }

  function world(game) {
    game = (WORLD_GAMES.indexOf(game) >= 0) ? game : 'mil';
    var head = '<button class="up" onclick="r3back()" aria-label="' + L('رجوع', 'Back') + '">' + (ar() ? '→' : '←') + '</button>' +
      '<h1 class="big">🌍 ' + L('عالمي', 'World') + '</h1>';
    V.h = 1;
    V(head + '<p class="m">' + L('بندور على حد يلعب معاك…', 'Looking for someone to play with…') + '</p>');
    var a = api();
    if (!a) {
      V.h = 1;
      V(head + '<p class="m">' + L('الوورلد مش متاح دلوقتي.', 'World is not available right now.') + '</p>' +
        '<button class="t" onclick="r3back()">' + L('رجوع', 'Back') + '</button>');
      return;
    }
    var done = false;
    try {
      a.list(function (rooms) { if (done) return; done = true; draw(rooms, game); });
    } catch (e) { done = true; fallback(game); }
    setTimeout(function () { if (!done) { done = true; fallback(game); } }, 4000);
  }

  function join(code) {
    try {
      roomsHome();
      setTimeout(function () {
        var nm = document.getElementById('r2nm');
        var cd = document.getElementById('r2cd');
        var myName = '';
        try { myName = (JSON.parse(localStorage.getItem('isq_name') || '""') || ''); } catch (e) {}
        if (nm) nm.value = myName || (ar() ? 'لاعب' : 'Player');
        if (cd) cd.value = code;
        if (typeof r2join === 'function') r2join();
      }, 260);
    } catch (e) {}
  }

  /* Back goes to the screen the door was opened from. On a game home that is the
     game's own home screen; everywhere else it stays the rooms screen. */
  var fromDoor = null;
  function here(game) {
    try {
      var app = document.getElementById('app');
      if (!app) return null;
      if (app.querySelector('.ohd') || app.querySelector('.og')) {
        var fn = window[MODE_FN[game]];
        if (typeof fn === 'function') return fn;
      }
    } catch (e) {}
    return null;
  }
  function back() {
    var f = fromDoor;
    fromDoor = null;
    if (f) { try { f(); return; } catch (e) {} }
    try { roomsHome(); } catch (e) { try { home(); } catch (e2) {} }
  }

  function bot(game) { seatBot(game); }
  window.r3world = world; window.r3join = join; window.r3back = back; window.r3bot = bot;

  /* the World door on the rooms home */
  function door(game) { addDoor(game); }
  /* which lobby was opened last, so the door can be put back after any re-render
     of that same screen (a language switch, a redraw, the shell rendering again) */
  var lastGame = null;

  function addDoor(game) {
    try {
      var app = document.getElementById('app');
      if (!app || app.querySelector('.r3world')) return;
      var b = document.createElement('button');
      b.className = 'b r3world';
      b.textContent = '🌍 ' + L('عالمي — العب مع حد', 'World - play with someone');
      b.addEventListener('click', function () { fromDoor = here(game); world(game); });
      app.appendChild(b);
    } catch (e) {}
  }

  function onLobby() {
    try {
      var app = document.getElementById('app');
      if (!app) return false;
      /* the game home screen (Guess Who, Oops, Millionaire) */
      if (app.querySelector('.ohd') || app.querySelector('.og')) return true;
      /* the private room screen, where a player picks how to play online */
      if (app.querySelector('#r2nm')) return true;
      /* "Play with a friend": a heading, a panel and the two-way chooser */
      if (app.querySelector('.pnl') && app.querySelector('h2') && app.querySelector('.ob')) return true;
      return false;
    } catch (e) { return false; }
  }

  /* the missing piece that took the door away: this function is what the observer
     and the timer below call, and it was never defined, so the door only survived
     until the next re-render */
  function inject() {
    try {
      if (!lastGame) return;
      var app = document.getElementById('app');
      if (!app) return;
      if (app.querySelector('.r3world')) return;
      if (!onLobby()) { lastGame = null; return; }
      addDoor(lastGame);
    } catch (e) {}
  }

  ['milOpen', 'guessHome', 'oopsHome'].forEach(function (n) {
    try {
      var o = window[n];
      if (typeof o !== 'function') return;
      var g = (n === 'milOpen') ? 'mil' : (n === 'guessHome' ? 'gw' : 'oops');
      window[n] = function () {
        var r = o.apply(this, arguments);
        lastGame = g;
        setTimeout(function () { inject(); }, 60);
        return r;
      };
    } catch (e) {}
  });

  try {
    var app = document.getElementById('app');
    if (app) {
      var t = null;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = null; inject(); }, 40);
      }).observe(app, { childList: true, subtree: true });
    }
  } catch (e) {}
  try { setTimeout(inject, 800); } catch (e) {}
})();
