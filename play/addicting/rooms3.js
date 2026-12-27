/* rooms3.js - the World door: public rooms, and the bot that takes the empty seat.
   Rules it keeps: no free text anywhere (preset phrases only, handled in rooms2), no
   names or profiles, listing shows a room name and a player count only, and when World
   finds nobody the player is told the truth and given something to do while we look. */
(function () {
  'use strict';
  if (window.__R3) return;
  window.__R3 = 1;

  function ar() { try { return LANG4 === 'ar'; } catch (e) { return true; } }
  function L(a, e) {
    if (ar()) return a;
    try { var m = (typeof MAPSEL === 'function') ? MAPSEL() : null; if (m && m[a] !== undefined && m[a] !== '') return m[a]; } catch (x) {}
    return e;
  }
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s).replace(/[&<>"]/g, ''); } }
  function api() { try { return window.R2PUB; } catch (e) { return null; } }
  function sound(f, d) { try { if (typeof beep === 'function') beep(f || 660, d || 0.07); } catch (e) {} }

  /* the player's own level, so the bot plays at the level they are on */
  function level() {
    try {
      if (typeof GW !== 'undefined' && GW && GW.lv) return Math.max(1, Math.min(50, GW.lv | 0));
      var v = parseInt(localStorage.getItem('isq_gw_lv') || '0', 10);
      if (v > 0) return Math.max(1, Math.min(50, v));
    } catch (e) {}
    return 1;
  }

    /* Millionaire is listed again by his call. Its round runs one player at a time, so
     the room screen tells the extra players they are waiting, rather than hiding it. */
    var WORLD_GAMES = ['mil', 'gw', 'oops'];
  var MODE_FN = { mil: 'milOpen', gw: 'guessHome', oops: 'oopsHome' };
  var MODE_LBL = {
    mil: { ar: '💰 المليون', en: '💰 Millionaire', fr: '💰 Le Million', de: '💰 Millionär' },
    gw:  { ar: '🎭 خمّن الشخصية', en: '🎭 Guess Who', fr: '🎭 Deviner le personnage', de: '🎭 Wer ist es?' },
    oops:{ ar: '🃏 أوبس', en: '🃏 Oops!', fr: '🃏 Oups !', de: '🃏 Ups!' }
  };

  function head() {
    return '<button class="up" onclick="r3back()" aria-label="' + L('رجوع', 'Back') + '">' + (ar() ? '→' : '←') + '</button>' +
      '<h1 class="big">' + (typeof ICO!=='undefined'?ICO.globe:'🌍') + ' ' + L('عالمي', 'World') + '</h1>';
  }
  function modeLine(game) {
    var L4 = (typeof LANG4 !== 'undefined') ? LANG4 : 'ar';
    var e = MODE_LBL[game];
    if (!e) return '<p class="m s"></p>';
    return '<p class="m s">' + (e[L4] || e.en) + '</p>';
  }

  function row(r) {
    var n = r.count | 0;
    return '<button class="b" onclick="r3join(\'' + esc2(r.code) + '\')" style="display:flex;justify-content:space-between;align-items:center;width:100%">' +
      '<span>' + esc2(r.name || L('غرفة', 'Room')) + '</span>' +
      '<span class="m s" style="margin:0">' + n + ' ' + L('لاعب', 'players') + '</span></button>';
  }

  /* ---------------------------------------------------------------- waiting
     An empty World used to be a dead end: "nobody available", a Refresh and a Back.
     Now the screen keeps asking for a short while, says how long it will keep asking,
     and swaps itself to the room list the moment somebody opens a room. When the wait
     runs out it says so plainly and offers the honest things left to do. */
  var WAIT_MS = 40000;   /* one wait round */
  var BOT_MS = 2600;     /* how long the empty screen breathes before the bot arrives */
  var botT = null;
  var POLL_MS = 4000;    /* how often we ask the directory while waiting */
  var waitPoll = null, waitTick = null, waitEnd = 0, waitGame = null;

  function stopWait() {
    try { if (waitPoll) clearInterval(waitPoll); } catch (e) {}
    try { if (waitTick) clearInterval(waitTick); } catch (e) {}
    try { if (botT) clearTimeout(botT); } catch (e) {}
    botT = null;
    waitPoll = null; waitTick = null; waitEnd = 0; waitGame = null;
  }

  function leftText(left) {
    return left > 0
      ? L('بنسأل كل ٤ ثواني — فاضل ' + left + ' ثانية', 'Asking every 4 seconds - ' + left + 's to go')
      : L('خلص الوقت', 'Out of time');
  }

  /* one list call, with a ceiling, so a dead request cannot freeze the screen */
  function look(cb) {
    var a = api();
    if (!a) return cb(null, false);
    var done = false;
    var to = setTimeout(function () { if (!done) { done = true; cb(null, true); } }, 5000);
    try {
      a.list(function (rooms) {
        if (done) return;
        done = true; clearTimeout(to);
        cb(rooms || [], true);
      });
    } catch (e) {
      if (!done) { done = true; clearTimeout(to); cb(null, false); }
    }
  }

  function offline() {
    V.h = 1;
    V(head() + '<p class="m">' + L('الوورلد مش متاح دلوقتي.', 'World is not available right now.') + '</p>' +
      '<button class="t" onclick="r3back()">' + L('رجوع', 'Back') + '</button>');
  }

  var worldManual = false;
  function listScreen(rooms, game, found) {
    V.h = 1;
    V(head() + modeLine(game) +
      (found ? '<p class="m" style="font-weight:800">✅ ' + L('لقينا غرفة!', 'Found a room!') + '</p>' : '') +
      (worldManual ? '<p class="m s" id="r3ref">' + L('آخر تحديث ', 'Updated ') + new Date().toLocaleTimeString(ar()?'ar-EG':'en-GB',{hour:'2-digit',minute:'2-digit'}) + ' · ' + rooms.length + ' ' + (rooms.length === 1 ? L('غرفة', 'room') : L('غرف', 'rooms')) + '</p>' : '') +
      '<p class="m s">' + L('غرف مفتوحة دلوقتي — اسم الغرفة وعدد اللاعبين بس.', 'Open rooms right now - a room name and a player count only.') + '</p>' +
      '<div class="wrap">' + rooms.slice(0, 12).map(row).join('') + '</div>' +
      '<p class="m s">' + L('كل غرفة عامة ليها وقت، وبتقفل لما الهوست يطلع. الكلام جمل جاهزة بس.', 'Every public room has a time limit and closes when the host leaves. Talking is preset phrases only.') + '</p>' +
      '<button class="t" onclick="r3world(\'' + game + '\',1)">' + L('حدّث القائمة', 'Refresh') + '</button>' +
      '<button class="t" onclick="r3back()">' + L('رجوع', 'Back') + '</button>');
  }

  function waitingScreen(game) {
    var left = Math.max(0, Math.ceil((waitEnd - Date.now()) / 1000));
    V.h = 1;
    V(head() + modeLine(game) +
      '<p class="m">⏳ ' + L('بندور على حد يلعب معاك…', 'Looking for someone to play with…') + '</p>' +
      '<p class="m s" id="r3wt">' + leftText(left) + '</p>' +
      '<p class="m s">' + L('مفيش غرفة مفتوحة دلوقتي. لو حد فتح واحدة، هتظهر هنا لوحدها.', 'No room is open yet. If somebody opens one, it shows up here by itself.') + '</p>' +
      '<button class="t" onclick="r3world(\'' + game + '\',1)">' + L('حدّث القائمة', 'Refresh') + '</button>' +
      '<button class="t" onclick="r3back()">' + L('رجوع', 'Back') + '</button>');
  }

  function stillEmpty(game) {
        V.h = 1;
    /* nobody is online: Guess Who plays the player against a computer opponent.
       The search has already happened, and this screen breathes for a moment so it
       reads as "still looking" rather than a switch flipped the instant you tapped. */
    /* every mode ends on the same empty state: nobody is playing, so say so and offer the
       two ways forward. Dropping straight into a round against the computer with no notice
       is what this replaces. */
    V(head() + modeLine(game) +
      '<p class="m">' + L('مفيش حد فاتح غرفة دلوقتي.', 'Nobody has a room open right now.') + '</p>' +
      '<p class="m s">' + L('الوورلد شغال — بس مفيش حد بيلعب دلوقتي. تقدر تستنى تاني، أو تفتح غرفة انت وحد يلاقيك.', 'World works - there is just nobody playing right now. You can wait again, or open a room yourself so somebody finds you.') + '</p>' +
      /* the solo round is still here, offered plainly: no mention of a computer on screen */
      ((game === 'gw' || game === 'oops' || game === 'mil') && typeof r2bot === 'function'
        ? '<button class="b" onclick="r3playnow(\'' + game + '\')">' + T4('العب دلوقتي', 'Play now', 'Jouer maintenant', 'Jetzt spielen') + '</button>' : '') +
      '<button class="b" onclick="r3wait(\'' + game + '\')">' + L('استنى تاني', 'Wait again') + '</button>' +
      '<button class="t" onclick="r3open(\'' + game + '\')">' + L('افتح غرفة انت', 'Open a room yourself') + '</button>' +
      '<button class="t" onclick="r3back()">' + L('رجوع', 'Back') + '</button>');
  }

  /* play now: straight into the round, no search screen in between */
  window.r3playnow = function (game) {
    try { stopWait(); } catch (e) {}
    try { if (typeof r2bot === 'function') r2bot(game); } catch (e) {}
  };

  function startWait(game) {
    stopWait();
    waitGame = game;
    waitEnd = Date.now() + WAIT_MS;
    waitingScreen(game);
    waitTick = setInterval(function () {
      var el = document.getElementById('r3wt');
      if (!el || waitGame !== game) return;
      el.textContent = leftText(Math.max(0, Math.ceil((waitEnd - Date.now()) / 1000)));
    }, 1000);
    waitPoll = setInterval(function () {
      if (waitGame !== game) return stopWait();
      if (Date.now() >= waitEnd) { stopWait(); stillEmpty(game); return; }
      look(function (rooms, ok) {
        if (waitGame !== game) return;
        if (!ok) { stopWait(); offline(); return; }
        var mine = (rooms || []).filter(function (r) { return !r.game || r.game === game; });
        if (mine.length) { stopWait(); sound(700, 0.08); listScreen(mine, game, true); }
      });
    }, POLL_MS);
  }

  /* No room in World: start the round against the computer at once. The mode keeps its
     own last choice - the category he played in Millionaire at the level he is on, his
     Guess Who level, his Oops difficulty and player count - so pressing World drops him
     straight into a game instead of onto a picker. */
  function lastNum(key, dflt) {
    try { var v = parseInt(localStorage.getItem(key) || '0', 10); if (v > 0) return v; } catch (e) {}
    return dflt;
  }

  ;

    function draw(rooms, game) {
    if (waitGame !== game) return;
    var mine = (rooms || []).filter(function (r) { return !r.game || r.game === game; });
    if (mine.length) { stopWait(); listScreen(mine, game, false); return; }
    /* nobody in World: say so and let the player choose. Never drop somebody into a
       round on their own without telling them there is nobody there. */
    stopWait();
    stillEmpty(game);
  }

  function world(game, manual) {
    game = (WORLD_GAMES.indexOf(game) >= 0) ? game : 'mil';
    stopWait();
    waitGame = game;
    V.h = 1;
    worldManual = !!manual;
    if (manual) {
      /* a refresh has to look like it did something: say we are asking, then say what came back */
      try { V(head() + modeLine(game) + '<p class="m" id="r3spin">' + L('بندوّر على غرف…', 'Looking for rooms…') + '</p>'); } catch (e) {}
    }
    /* the screen only appears if the directory is slow, so a quick answer goes straight
       to the round or the room list without flashing anything in between */
    var slow = setTimeout(function () {
      if (waitGame !== game) return;
      try { V(head() + modeLine(game) + '<p class="m">' + L('بندور على حد يلعب معاك…', 'Looking for someone to play with…') + '</p>'); } catch (e) {}
    }, 350);
    look(function (rooms, ok) {
      if (waitGame !== game) return;
      clearTimeout(slow);
      if (!ok) { stopWait(); offline(); return; }
      draw(rooms, game);
    });
  }

  function join(code) {
    stopWait();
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
    stopWait();
    var f = fromDoor;
    fromDoor = null;
    if (f) { try { f(); return; } catch (e) {} }
    try { roomsHome(); } catch (e) { try { home(); } catch (e2) {} }
  }

    /* open your own room instead of waiting for someone else's */
  /* a room opened from World starts in the mode whose door was used. Imposter is the
     default everywhere else, and World can never list an Imposter room, so a room
     opened here used to arrive in the one mode that cannot be found by anybody. */
  function waitRoomGame(game) {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      try {
        var app = document.getElementById('app');
        if (app && app.querySelector('[onclick="r2game(\'' + game + '\')"]')) {
          clearInterval(iv);
          if (typeof r2game === 'function') r2game(game);
          return;
        }
      } catch (e) {}
      if (tries > 60) clearInterval(iv);
    }, 250);
  }
  function openOwn(game) {
    stopWait();
    try {
      if (typeof roomsHome === 'function') {
        roomsHome();
        if (game && WORLD_GAMES.indexOf(game) >= 0) waitRoomGame(game);
        return;
      }
    } catch (e) {}
    try { if (typeof home === 'function') home(); } catch (e) {}
  }

  window.r3world = world; window.r3join = join; window.r3back = back;
  window.r3wait = startWait;   /* "wait again" really searches again */
   window.r3open = openOwn;

  /* the World door: on a game home it opens that game's rooms; on the private-room
     screen it opens the rooms of whatever mode the host has picked there */
  var lastGame = null;

  function addDoor(game) {
    try {
      var app = document.getElementById('app');
      if (!app || app.querySelector('.r3world')) return;
      var b = document.createElement('button');
      b.className = 'b r3world';
      b.innerHTML = (typeof ICO!=='undefined'?ICO.globe:'🌍') + ' ' + L('عالمي — العب مع حد', 'World - play with someone');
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
  /* the mode picked on the private-room screen, read from the chips that screen
     renders, so the door follows what the host actually chose */
  function pickedMode() {
    try {
      var b = document.querySelector('#app .chip2.on');
      if (!b) return null;
      var m = (b.getAttribute('onclick') || '').match(/r2game\('([a-z]+)'\)/);
      if (m) return m[1];
    } catch (e) {}
    return null;
  }
  function inject() {
    try {
      var app = document.getElementById('app');
      if (!app) return;
      if (app.querySelector('.r3world')) return;
      if (!onLobby()) { lastGame = null; return; }
      var g = lastGame;
      /* on the room screen the door follows the mode chosen there, and it is not
         offered at all for a mode World cannot list */
      if (app.querySelector('[onclick="r2game(\'imp\')"]')) g = pickedMode() || lastGame;
      if (!g) return;
      if (WORLD_GAMES.indexOf(g) < 0) return;
      addDoor(g);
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
