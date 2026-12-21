/* rolesoff.js - the roles selector for the normal offline imposter round.
   Same control, same wording and same menu as the one in the private room:
   it sits right under "الامبوستر ياخد كلمة مختلفة" and the round deals that set.
   Everything here wraps the classic round, it does not change it when no role is picked. */
(function () {
  'use strict';
  function ar() { try { return LANG4 === 'ar'; } catch (e) { return true; } }
  function L(a, e) {
    if (ar()) return a;
    try { var m = (typeof MAPSEL === 'function') ? MAPSEL() : null; if (m && m[a] !== undefined && m[a] !== '') return m[a]; } catch (x) {}
    return e;
  }
  function R() { try { return S.oddRoles || (S.oddRoles = { joker: false, twin: false }); } catch (e) { return { joker: false, twin: false }; } }
  function on() { var r = R(); return !!(r.joker || r.twin); }
  /* what the round will actually deal with this many players: the imposter takes one
     seat, the joker one more, and the twins need two seats left after that. The chip used
     to promise the twin with three players and then deal the joker only. */
  function dealt() {
    var r = R(), n = 0, out = { joker: false, twin: false };
    try { n = (S.players || []).length; } catch (e) { n = 0; }
    var rest = n - 1;
    if (rest < 1) return out;
    if (r.joker && rest >= 1) { out.joker = true; rest--; }
    if (r.twin && rest >= 2) out.twin = true;
    return out;
  }
  function summary() {
    var d = dealt(), a = [];
    if (d.joker) a.push(T4('الجوكر', 'Joker', 'Joker', 'Joker'));
    if (d.twin) a.push(T4('التوأم', 'Twin', 'Jumeau', 'Zwilling'));
    return a.length ? a.join(' + ') : T4('مفيش', 'none', 'aucun', 'keine');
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
      b.innerHTML = '<span class="ic">\uD83C\uDFAD</span><span class="tx">' + T4('الأدوار','Roles','Rôles','Rollen') + '</span><b class="st">' + summary() + '</b>';
      b.onclick = function () { S.roMenu = !S.roMenu; players(); };
      wrap.appendChild(b);
      label.parentNode.insertBefore(wrap, label.nextSibling);
      if (S.roMenu) {
        var p = document.createElement('div');
        p.className = 'r2panel';
        p.style.marginTop = '10px';
        p.innerHTML = '<div class="h">' + L('الأدوار اللي هتتوزّع في الجولة', 'Roles dealt this round') + '</div>' +
          '<div class="wrap r2set">' +
          '<button class="r2chip' + (R().joker ? ' on' : '') + '" onclick="roPick(\'joker\')"><span class="ic">\uD83C\uDCCF</span><span class="tx">' + T4('الجوكر', 'Joker', 'Joker', 'Joker') + '</span></button>' +
          '<button class="r2chip' + (R().twin ? ' on' : '') + '" onclick="roPick(\'twin\')"><span class="ic">\uD83D\uDC6F</span><span class="tx">' + T4('التوأم', 'Twin', 'Jumeau', 'Zwilling') + '</span></button>' +
          '<button class="r2chip' + ((R().joker && R().twin) ? ' on' : '') + '" onclick="roAll()"><span class="ic">\u2728</span><span class="tx">' + T4('كلهم', 'All', 'Tous', 'Alle') + '</span></button>' +
          '</div>' +
          '<div class="h">' + T4('الجوكر عايز يتصوّت عليه، والتوأم بيكسبوا مع الشلة.', 'The Joker wants to be voted out, the Twins win with the crew.', 'Le Joker veut être éliminé au vote, les jumeaux gagnent avec l’équipage.', 'Der Joker will rausgewählt werden, die Zwillinge gewinnen mit der Crew.') + '</div>' +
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
    if (role === 'imp') {
      cls = 'r';
      /* with "the imposter gets a different word" on, the odd word is his to see; the base
         game does the same (imp = odd && !w). This used to say "أنت برّه" either way. */
      if (w) {
        body = w;
        tip = T4('دي كلمتك — مش كلمة الفريق. اسمع الأسئلة واسأل بذكاء.', 'That is your word - not the crew’s. Listen and bluff.', 'C’est ton mot - pas celui de l’équipe. Écoute et bluffe.', 'Das ist dein Wort - nicht das der Crew. Hör zu und bluffe.');
      } else {
        body = T4('أنت برّه 🕵️', 'You are the imposter 🕵️', 'Tu es l’imposteur 🕵️', 'Du bist der Imposter 🕵️');
        tip = T4('مش شايف الكلمة. اسمع الأسئلة واسأل بذكاء.', 'You do not see the word. Listen and bluff.', 'Tu ne vois pas le mot. Écoute et bluffe.', 'Du siehst das Wort nicht. Hör zu und bluffe.');
      }
    }
    else if (role === 'joker') { cls = 'r'; body = '🃏 ' + T4('أنت الجوكر', 'You are the Joker', 'Tu es le Joker', 'Du bist der Joker') + '<br><span style="font-size:22px">' + esc(w) + '</span>'; tip = T4('هدفك إن الناس تصوّت عليك — لو طلعت في التصويت، انت اللي كسبت.', 'Get yourself voted out and you win.', 'Fais-toi éliminer au vote et tu gagnes.', 'Lass dich rauswählen und du gewinnst.'); }
    else if (role === 'twin') { body = '👯 ' + T4('أنت التوأم', 'You are a Twin', 'Tu es un jumeau', 'Du bist ein Zwilling') + '<br><span style="font-size:22px">' + esc(w) + '</span>'; tip = T4('شريكك: ', 'Your twin: ', 'Ton jumeau : ', 'Dein Zwilling: ') + pn(G.P[G.twinOf[c]]) + T4(' — متصوّتش عليه.', ' - never vote for them.', ' — ne vote jamais contre lui.', ' — stimme nie gegen ihn.'); }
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
            if (ps[i].textContent.indexOf('تعادل') >= 0) { ps[i].textContent = 'A tie! Nobody is out - the imposter survives.'; break; }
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
        if (G && G.roles) {
          var m = Math.max.apply(null, G.votes);
          var t = G.votes.map(function (c, i) { return c === m ? i : -1; }).filter(function (i) { return i >= 0; });
          /* the joker wants to be voted out: the reveal has to say the joker won, not
             "the imposter survived", or it contradicts the scores on the next screen */
          if (t.length === 1 && G.roles[t[0]] === 'joker') {
            try { obeep(200, .25); } catch (e2) {}
            V('<p class="m">' + T4('اللي خرج', 'Voted out', 'Éliminé', 'Rausgewählt') + '</p><h1 class="big" style="color:var(--red)">' + pn(G.P[t[0]]) + '</h1><b>🃏 ' + T4('الجوكر كسب!', 'The Joker wins!', 'Le Joker gagne !', 'Der Joker gewinnt!') + '</b>' + btn(L('التالي', 'Next'), 'fin(null)', 'bl'));
            return;
          }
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
    var msg = jokerOut ? ('🃏 ' + T4('الجوكر كسب!', 'The Joker wins!', 'Le Joker gagne !', 'Der Joker gewinnt!')) : (r === null ? T4('الامبوستر نجا من التصويت', 'The imposter survived the vote', 'L’imposteur a survécu au vote', 'Der Imposter hat die Abstimmung überlebt') : (r ? T4('الامبوستر عرف الكلمة ✔', 'The imposter guessed the word ✔', 'L’imposteur a trouvé le mot ✔', 'Der Imposter hat das Wort erraten ✔') : L('خطأ ✘ الامبوستر مخمّنش صح', 'Wrong ✘ the imposter did not guess')));
    var col = jokerOut ? 'red' : (r === null ? 'red' : (r ? 'red' : 'green'));
    try { if (win) obeep(200, .25); else obeep(880, .3); } catch (e) {}
    scores(msg, col);
  };
})();
