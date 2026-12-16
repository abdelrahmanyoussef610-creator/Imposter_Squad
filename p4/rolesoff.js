/* rolesoff.js - the roles selector for the normal offline imposter round.
   Same control, same wording and same menu as the one in the private room:
   it sits right under "الامبوستر ياخد كلمة مختلفة" and the round deals that set.
   Everything here wraps the classic round, it does not change it when no role is picked. */
(function () {
  'use strict';
  function ar() { try { return LANG4 === 'ar'; } catch (e) { return true; } }
  function L(a, e) { return ar() ? a : e; }
  function R() { try { return S.oddRoles || (S.oddRoles = { joker: false, twin: false }); } catch (e) { return { joker: false, twin: false }; } }
  function on() { var r = R(); return !!(r.joker || r.twin); }
  function summary() {
    var r = R(), a = [];
    if (r.joker) a.push(L('الجوكر', 'Joker'));
    if (r.twin) a.push(L('التوأم', 'Twin'));
    return a.length ? a.join(' + ') : L('مفيش', 'none');
  }

  /* ---- the chip and the menu under the different-word control ---- */
  function injectUI() {
    try {
      var label = document.querySelector('#app label.sw');
      if (!label || document.getElementById('roChip')) return;
      var wrap = document.createElement('div');
      wrap.id = 'roChip';
      wrap.className = 'r2set';
      wrap.style.marginTop = '10px';
      var b = document.createElement('button');
      b.className = 'r2chip' + (on() ? ' on' : '');
      b.innerHTML = '<span class="ic">\uD83C\uDFAD</span><span class="tx">' + L('الأدوار', 'Roles') + '</span><b class="st">' + summary() + '</b>';
      b.onclick = function () { S.roMenu = !S.roMenu; players(); };
      wrap.appendChild(b);
      label.parentNode.insertBefore(wrap, label.nextSibling);
      if (S.roMenu) {
        var p = document.createElement('div');
        p.className = 'r2panel';
        p.style.marginTop = '10px';
        p.innerHTML = '<div class="h">' + L('الأدوار اللي هتتوزّع في الجولة', 'Roles dealt this round') + '</div>' +
          '<div class="wrap r2set">' +
          '<button class="r2chip' + (R().joker ? ' on' : '') + '" onclick="roPick(\'joker\')"><span class="ic">\uD83C\uDCCF</span><span class="tx">' + L('الجوكر', 'Joker') + '</span></button>' +
          '<button class="r2chip' + (R().twin ? ' on' : '') + '" onclick="roPick(\'twin\')"><span class="ic">\uD83D\uDC6F</span><span class="tx">' + L('التوأم', 'Twin') + '</span></button>' +
          '<button class="r2chip' + ((R().joker && R().twin) ? ' on' : '') + '" onclick="roAll()"><span class="ic">\u2728</span><span class="tx">' + L('كلهم', 'All') + '</span></button>' +
          '</div>' +
          '<div class="h">' + L('الجوكر عايز يتصوّت عليه، والتوأم بيكسبوا مع الشلة.', 'The Joker wants to be voted out, the Twins win with the crew.') + '</div>' +
          '</div>';
        wrap.parentNode.insertBefore(p, wrap.nextSibling);
      }
    } catch (e) {}
  }
  window.roPick = function (k) {
    var r = R();
    if (k !== 'joker' && k !== 'twin') return;
    r[k] = !r[k];
    try { obeep(520, .05); vib(8); } catch (e) {}
    players();
  };
  window.roAll = function () {
    var r = R(), all = !(r.joker && r.twin);
    r.joker = all; r.twin = all;
    try { obeep(540, .05); vib(8); } catch (e) {}
    players();
  };

  /* ---- wrap the classic round ---- */
  var oPlayers = window.players, oStart = window.start, oDeal = window.deal, oFin = window.fin;
  if (typeof oPlayers !== 'function' || typeof oStart !== 'function' || typeof oDeal !== 'function' || typeof oFin !== 'function') return;

  window.players = function () {
    var r = oPlayers.apply(this, arguments);
    injectUI();
    return r;
  };

  window.start = function () {
    var r = oStart.apply(this, arguments);
    try {
      if (!G) return r;
      G.revoted = 0; G.tie = null;
      if (!on()) { G.roles = null; return r; }
      var sel = R();
      G.roles = G.P.map(function () { return 'crew'; });
      G.roles[G.odd] = 'imp';
      G.twinOf = {};
      var rest = G.P.map(function (_, i) { return i; }).filter(function (i) { return i !== G.odd; });
      try { rest = shuf(rest); } catch (e) {}
      if (sel.joker && rest.length >= 1) { G.roles[rest[0]] = 'joker'; rest = rest.slice(1); }
      if (sel.twin && rest.length >= 2) {
        G.roles[rest[0]] = 'twin'; G.roles[rest[1]] = 'twin';
        G.twinOf[rest[0]] = rest[1]; G.twinOf[rest[1]] = rest[0];
      }
    } catch (e) { try { G.roles = null; } catch (e2) {} }
    return r;
  };

  window.deal = function (c, rev) {
    try { if (!G || !G.roles) return oDeal.apply(this, arguments); } catch (e) { return oDeal.apply(this, arguments); }
    var n = G.P.length, h = '<p class="m">' + L('اللاعب', 'Player') + ' ' + (c + 1) + ' / ' + n + '</p>';
    if (rev) { try { obeep(700, .06); } catch (e) {} }
    if (!rev) return V(h + '<p>' + L('أعطِ الهاتف إلى', 'Hand the phone to') + '</p><h1 class="big">' + pn(G.P[c]) + '</h1>' + btn(L('اعرض دوري', 'Show my role'), 'deal(' + c + ',true)', 'bl'));
    var role = G.roles[c] || 'crew', odd = c === G.odd, w = odd ? G.oddWord : G.main;
    var body = '', tip = '', cls = '';
    if (role === 'imp') { cls = 'r'; body = L('أنت برّه 🕵️', 'You are the imposter 🕵️'); tip = L('مش شايف الكلمة. اسمع الأسئلة واسأل بذكاء.', 'You do not see the word. Listen and bluff.'); }
    else if (role === 'joker') { cls = 'r'; body = '🃏 ' + L('أنت الجوكر', 'You are the Joker') + '<br><span style="font-size:22px">' + esc(w) + '</span>'; tip = L('هدفك إن الناس تصوّت عليك — لو طلعت في التصويت، انت اللي كسبت.', 'Get yourself voted out and you win.'); }
    else if (role === 'twin') { body = '👯 ' + L('أنت التوأم', 'You are a Twin') + '<br><span style="font-size:22px">' + esc(w) + '</span>'; tip = L('شريكك: ' + pn(G.P[G.twinOf[c]]) + ' — متصوّتش عليه.', 'Your twin: ' + pn(G.P[G.twinOf[c]]) + ' - never vote for them.'); }
    else { body = esc(w); }
    V(h + '<h2>' + pn(G.P[c]) + '</h2><div class="card ' + cls + '">' + body + '</div>' + (tip ? '<p class="m s" style="max-width:340px">' + tip + '</p>' : '') + btn(L('إخفاء والتالي', 'Hide and next'), c + 1 < n ? 'deal(' + (c + 1) + ',false)' : 'ask(0)', 'bl'));
  };

  /* a tied vote goes to one re-vote between the tied players, and a second tie
     leaves nobody out (his call, Dec 2). The vote screen already knew how to run a
     re-vote off G.tie; the result screen just never set it. */
  /* the tie line in the vote screen is Arabic-only in the base file; keep it in the
     chosen language */
  var oVote = window.vote;
  if (typeof oVote === 'function') {
    window.vote = function () {
      var r = oVote.apply(this, arguments);
      try {
        if (G && G.tie && !ar()) {
          var ps = document.querySelectorAll('#app p.m');
          for (var i = 0; i < ps.length; i++) {
            if (ps[i].textContent.indexOf('تعادل') >= 0) { ps[i].textContent = 'A tie! Re-vote between the tied players only.'; break; }
          }
        }
      } catch (e) {}
      return r;
    };
  }

  var oImp = window.imp;
  if (typeof oImp === 'function') {
    window.imp = function () {
      try {
        var m = Math.max.apply(null, G.votes);
        var t = G.votes.map(function (c, i) { return c === m ? i : -1; }).filter(function (i) { return i >= 0; });
        if (t.length > 1 && !G.revoted) {
          G.revoted = 1;
          G.tie = t;
          G.votes = G.P.map(function () { return 0; });
          try { if (typeof vote === 'function') { vote(0); return; } } catch (e) {}
        }
      } catch (e) {}
      return oImp.apply(this, arguments);
    };
  }

  window.fin = function (r) {
    try { if (!G || !G.roles) return oFin.apply(this, arguments); } catch (e) { return oFin.apply(this, arguments); }
    try { dchAdd('imp'); } catch (e) {}
    try { if (!G.paid) { G.paid = 1; winReward(); } } catch (e) {}
    var m = Math.max.apply(null, G.votes);
    var t = G.votes.map(function (c, i) { return c === m ? i : -1; }).filter(function (i) { return i >= 0; });
    var tied = t.length > 1, outIdx = tied ? -1 : t[0];
    var jokerOut = !tied && G.roles[outIdx] === 'joker';
    var c2 = caught(), odd = G.P[G.odd], win = !c2 || r === true;
    if (jokerOut) { G.P.forEach(function (p, i) { S.scores[p] = (S.scores[p] || 0) + (G.roles[i] === 'joker' ? 2 : 1); }); }
    else if (win) { S.scores[odd] = (S.scores[odd] || 0) + 2; }
    else { G.P.forEach(function (p) { if (p !== odd) S.scores[p] = (S.scores[p] || 0) + 1; }); }
    var msg = jokerOut ? ('🃏 ' + L('الجوكر كسب!', 'The Joker wins!')) : (r === null ? L('الامبوستر نجا من التصويت', 'The imposter survived the vote') : (r ? L('الامبوستر عرف الكلمة ✔', 'The imposter guessed the word ✔') : L('خطأ ✘ الامبوستر مخمّنش صح', 'Wrong ✘ the imposter did not guess')));
    var col = jokerOut ? 'red' : (r === null ? 'red' : (r ? 'red' : 'green'));
    try { if (win) obeep(200, .25); else obeep(880, .3); } catch (e) {}
    scores(msg, col);
  };
})();
