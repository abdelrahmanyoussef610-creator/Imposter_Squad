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

  function draw(rooms) {
    var head = '<button class="up" onclick="r3back()" aria-label="' + L('رجوع', 'Back') + '">' + (ar() ? '→' : '←') + '</button>' +
      '<h1 class="big">🌍 ' + L('عالمي', 'World') + '</h1>' +
      '<p class="m s">' + L('غرف مفتوحة دلوقتي — اسم الغرفة وعدد اللاعبين بس.', 'Open rooms right now - a room name and a player count only.') + '</p>';
    if (!rooms || !rooms.length) {
      V(head + '<p class="m">' + L('مفيش حد متاح دلوقتي — البوت قاعد مكانه.', 'Nobody available right now - a bot takes the seat.') + '</p>');
      setTimeout(seatBot, 700);
      return;
    }
    V(head + '<div class="wrap">' + rooms.slice(0, 12).map(row).join('') + '</div>' +
      '<p class="m s">' + L('كل غرفة عامة ليها وقت، وبتقفل لما الهوست يطلع. الكلام جمل جاهزة بس.', 'Every public room has a time limit and closes when the host leaves. Talking is preset phrases only.') + '</p>' +
      '<button class="t" onclick="r3world()">' + L('حدّث القائمة', 'Refresh') + '</button>');
  }

  var WORLD_GAMES = ['mil', 'gw', 'oops'];

  function worldAllowed() {
    try { return WORLD_GAMES.indexOf(R2DEBUG && R2DEBUG.game) >= 0; } catch (e) { return false; }
  }

  function world() {
    if (!worldAllowed()) { try { roomsHome(); } catch (e) {} return; }
    var head = '<button class="up" onclick="r3back()" aria-label="' + L('رجوع', 'Back') + '">' + (ar() ? '→' : '←') + '</button>' +
      '<h1 class="big">🌍 ' + L('عالمي', 'World') + '</h1>';
    V(head + '<p class="m">' + L('بندور على حد يلعب معاك…', 'Looking for someone to play with…') + '</p>');
    var a = api();
    if (!a) { setTimeout(seatBot, 500); return; }
    var done = false;
    try {
      a.list(function (rooms) { if (done) return; done = true; draw(rooms); });
    } catch (e) { done = true; seatBot(); }
    setTimeout(function () { if (!done) { done = true; seatBot(); } }, 4000);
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

  function back() { try { roomsHome(); } catch (e) { try { home(); } catch (e2) {} } }

  window.r3world = world; window.r3join = join; window.r3back = back;

  /* the World door on the rooms home */
  function inject() {
    try {
      var app = document.getElementById('app');
      if (!app || app.querySelector('.r3world')) return;
      if (!/private room|غرفة خاصة|🔒/i.test(app.innerText || '')) return;
      if (!worldAllowed()) return;   // the imposter game has no World door
      var b = document.createElement('button');
      b.className = 'b r3world';
      b.textContent = '🌍 ' + L('عالمي — العب مع حد', 'World - play with someone');
      b.addEventListener('click', world);
      var leave = app.querySelector('button.t');
      if (leave && leave.parentNode === app) app.insertBefore(b, leave); else app.appendChild(b);
    } catch (e) {}
  }
  try {
    var app = document.getElementById('app');
    if (app) new MutationObserver(inject).observe(app, { childList: true });
  } catch (e) {}
  try { setTimeout(inject, 800); } catch (e) {}
})();
