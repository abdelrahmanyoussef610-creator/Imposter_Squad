/* roles.js - phase 3 preview: deeper roles on top of the classic imposter round.
   Self-contained mode: it does not touch the classic flow (start/deal/vote/fin are untouched).
   It adds one card on the home screen and runs its own round with its own state (R). */
(function () {
  'use strict';

  function ar() { try { return LANG4 === 'ar'; } catch (e) { return true; } }
  function L(a, e) { return ar() ? a : e; }
  function P(i) { return (typeof pn === 'function') ? pn(R.ps[i].n) : R.ps[i].n; }
  function say() { try { vib(8); obeep(480, 0.04); } catch (e) {} }

  var R = { ps: [], roles: [], cat: '', word: '', phase: '', order: [], votes: [], turn: 0, tie: null };

  var ROLES = {
    imp: { ar: 'الجاسوس', en: 'Imposter', ic: '🕵️' },
    joker: { ar: 'الجوكر', en: 'Joker', ic: '🃏' },
    det: { ar: 'المحقق', en: 'Detective', ic: '🔍' },
    twin: { ar: 'التوأم', en: 'Twin', ic: '👯' },
    crew: { ar: 'من الشلة', en: 'Crew', ic: '🙂' }
  };

  /* ---------------------------------------------------------------- home card */
  function injectCard() {
    try {
      var grid = document.querySelector('#app .hm-grid');
      if (!grid || document.getElementById('hmroles')) return;
      var b = document.createElement('button');
      b.id = 'hmroles';
      b.className = 'hm-card c-roles';
      b.style.cssText = 'background:linear-gradient(160deg,#6C3BD1,#3B1E7A);color:#fff';
      b.innerHTML = '<div class="em" style="font-size:44px;line-height:1">🎭</div><h2>' + L('الأدوار', 'Roles') + '</h2>';
      b.onclick = function () { rolesHome(); };
      grid.appendChild(b);
    } catch (e) {}
  }
  try {
    var ohome = window.home;
    if (typeof ohome === 'function') {
      window.home = function () {
        var r = ohome.apply(this, arguments);
        setTimeout(injectCard, 30);
        return r;
      };
    }
  } catch (e) {}

  /* ---------------------------------------------------------------- screens */
  function rolesHome() {
    say();
    var list = ['imp', 'joker', 'det', 'twin'].map(function (k) {
      return '<div class="row" style="font-size:15px"><b>' + ROLES[k].ic + ' ' + ROLES[k].ar + ' / ' + ROLES[k].en + '</b></div>';
    }).join('');
    var how = {
      imp: L('مش شايف الكلمة. لو ما اتكشفش في التصويت، هو اللي كسب.', 'No word. Wins if the vote does not catch them.'),
      joker: L('شايف الكلمة، بس هدفه إن الناس تصوّت عليه — لو طلع، هو اللي كسب.', 'Sees the word, but wants to be voted out.'),
      det: L('شايف الكلمة، ولو الجاسوس اتكشف بياخد نقطة زيادة.', 'Sees the word and scores extra when the imposter is caught.'),
      twin: L('اتنين، كل واحد شايف شريكه، وبيكسبوا مع الشلة.', 'Two players who know each other and win with the crew.')
    };
    V('<h1>🎭 ' + L('الأدوار', 'Roles') + '</h1>' +
      '<p class="m">' + L('نفس اللعبة، بس كل لاعب عنده دور مختلف. من 4 لاعبين (التوأم من 6).', 'Same game, but every player has a different role. From 4 players (twins from 6).') + '</p>' +
      list +
      '<div style="text-align:start;width:100%;max-width:340px;font-size:13px;color:var(--mute);display:flex;flex-direction:column;gap:4px;margin-top:4px">' +
      ['imp', 'joker', 'det', 'twin'].map(function (k) { return '<div>' + ROLES[k].ic + ' <b>' + ROLES[k].ar + '</b> — ' + how[k] + '</div>'; }).join('') +
      '</div>' +
      (typeof btn === 'function' ? btn(L('ابدأ', 'Start'), 'rolesSetup()', 'bl') : '') +
      (typeof back === 'function' ? back(L('رجوع', 'Back'), 'home()') : ''));
  }

  function rolesSetup(err) {
    var rows = R.ps.map(function (p, i) {
      return '<div class="row"><b>' + (typeof pn === 'function' ? pn(p.n) : p.n) + '</b><span>' +
        '<button class="t" onclick="rolesName(' + i + ')">' + L('تعديل', 'Edit') + '</button>' +
        '<button class="t" onclick="rolesDel(' + i + ')">' + L('حذف', 'Delete') + '</button></span></div>';
    }).join('');
    V('<h1>' + L('لاعبين الأدوار', 'Roles players') + '</h1>' + rows +
      (err ? '<p class="e">' + err + '</p>' : '') +
      (typeof btn === 'function' ? btn(L('+ لاعب', '+ Player'), 'rolesName(-1)') : '') +
      (R.ps.length >= 4 ? btn(L('وزّع الأدوار', 'Deal roles'), 'rolesStart()', 'bl') : '<p class="m">' + L('محتاج 4 لاعبين على الأقل', 'Needs at least 4 players') + '</p>') +
      (typeof back === 'function' ? back(L('رجوع', 'Back'), 'rolesHome()') : ''));
  }

  function rolesName(i, err) {
    V('<h1>' + (i < 0 ? L('لاعب جديد', 'New player') : L('تعديل الاسم', 'Edit name')) + '</h1>' +
      '<input type="text" id="rnm" maxlength="20" value="' + (i < 0 ? '' : (R.ps[i] ? R.ps[i].n.replace(/"/g, '&quot;') : '')) + '">' +
      (err ? '<p class="e">' + err + '</p>' : '') +
      (typeof btn === 'function' ? btn(L('حفظ', 'Save'), 'rolesSave(' + i + ')', 'g') : '') +
      (typeof back === 'function' ? back(L('رجوع', 'Back'), 'rolesSetup()') : ''));
    var f = document.getElementById('rnm');
    if (f) { f.focus(); f.onkeydown = function (e) { if (e.key === 'Enter') rolesSave(i); }; }
  }
  function rolesSave(i) {
    var f = document.getElementById('rnm');
    var n = f ? f.value.trim() : '';
    if (!n) return rolesName(i, L('اكتب الاسم', 'Type a name'));
    if (R.ps.some(function (p, j) { return p.n === n && j !== i; })) return rolesName(i, L('الاسم موجود', 'Name already used'));
    if (i < 0) R.ps.push({ n: n, s: 0 });
    else R.ps[i].n = n;
    rolesSetup();
  }
  function rolesDel(i) { R.ps.splice(i, 1); rolesSetup(); }

  /* ---------------------------------------------------------------- round */
  function rolesStart() {
    if (R.ps.length < 4) return rolesSetup();
    var cat = 'حيوانات';
    try { cat = (typeof S === 'object' && S.cat && S.cat !== MIX) ? S.cat : (typeof pick === 'function' ? pick(Object.keys(WORDS)) : 'حيوانات'); } catch (e) {}
    var pool = [];
    try { pool = shuf(WORDS[cat]); } catch (e) { pool = ['أسد', 'فيل', 'قطة']; }
    R.cat = cat;
    R.word = pool[0];
    var n = R.ps.length;
    var ids = R.ps.map(function (_, i) { return i; });
    var mix = shuf(ids);
    R.roles = R.ps.map(function () { return 'crew'; });
    R.roles[mix[0]] = 'imp';
    if (n >= 4) R.roles[mix[1]] = 'joker';
    if (n >= 4) R.roles[mix[2]] = 'det';
    if (n >= 6) { R.roles[mix[3]] = 'twin'; R.roles[mix[4]] = 'twin'; }
    R.phase = 'deal';
    R.votes = R.ps.map(function () { return 0; });
    R.order = shuf(ids);
    R.tie = null;
    R.deal = 0;
    rolesDeal(0, false);
  }

  function roleCard(i) {
    var role = R.roles[i];
    var w = R.word;
    var twinOf = '';
    if (role === 'twin') {
      var other = R.roles.map(function (r, j) { return r === 'twin' && j !== i ? j : -1; }).filter(function (j) { return j >= 0; })[0];
      twinOf = other !== undefined ? R.ps[other].n : '';
    }
    var body = '', cls = '', tip = '';
    if (role === 'imp') {
      cls = 'r';
      body = L('أنت برّه 🕵️', 'You are the imposter 🕵️');
      tip = L('الكلمة: ' + w + ' — بس انت مش شايفها. اسمع الأسئلة واسأل بذكاء.', 'The word is "' + w + '" and you do not see it. Listen and bluff.');
      tip = L('مش شايف الكلمة. اسمع الأسئلة واسأل بذكاء.', 'You do not see the word. Listen and bluff.');
    } else if (role === 'joker') {
      cls = 'r';
      body = '🃏 ' + L('أنت الجوكر', 'You are the Joker') + '<br><span style="font-size:22px">' + w + '</span>';
      tip = L('هدفك إن الناس تصوّت عليك. لو طلعت في التصويت، انت اللي كسبت.', 'Get yourself voted out and you win.');
    } else if (role === 'det') {
      body = '🔍 ' + L('أنت المحقق', 'You are the Detective') + '<br><span style="font-size:22px">' + w + '</span>';
      tip = L('لو الجاسوس اتكشف في التصويت بتاخد نقطة زيادة.', 'You score extra when the imposter is caught.');
    } else if (role === 'twin') {
      body = '👯 ' + L('أنت التوأم', 'You are a Twin') + '<br><span style="font-size:22px">' + w + '</span>';
      tip = L('شريكك: ' + twinOf + ' — متصوّتش عليه، وكسبوا مع بعض.', 'Your twin: ' + twinOf + ' — never vote for them.');
    } else {
      body = w;
      tip = L('شوف الكلمة ومتنساش تتصوّت.', 'See the word and do not forget to vote.');
    }
    return { body: body, cls: cls, tip: tip };
  }

  function rolesDeal(i, rev) {
    var n = R.ps.length;
    var head = '<p class="m">' + L('اللاعب', 'Player') + ' ' + (i + 1) + ' / ' + n + '</p>';
    if (!rev) {
      V(head + '<p>' + L('أعطِ الهاتف إلى', 'Hand the phone to') + '</p><h1 class="big">' + P(i) + '</h1>' +
        (typeof btn === 'function' ? btn(L('اعرض دوري', 'Show my role'), 'rolesDeal(' + i + ',true)', 'bl') : ''));
      return;
    }
    var c = roleCard(i);
    V(head + '<h2>' + P(i) + '</h2>' +
      '<div class="card ' + c.cls + '">' + c.body + '</div>' +
      '<p class="m s" style="max-width:340px">' + c.tip + '</p>' +
      (typeof btn === 'function' ? btn(L('إخفاء والتالي', 'Hide and next'), i + 1 < n ? 'rolesDeal(' + (i + 1) + ',false)' : 'rolesAsk(0)', 'bl') : ''));
  }

  function rolesAsk(s) {
    var o = R.order, n = o.length;
    V('<p class="m">' + L('السؤال', 'Question') + ' ' + (s + 1) + ' / ' + n + '</p>' +
      '<div class="chip" style="background:var(--red)">' + P(o[s]) + '</div>' +
      '<p class="m">' + L('يسأل', 'asks') + '</p>' +
      '<p style="color:var(--red);font-size:24px">▼</p>' +
      '<div class="chip" style="background:var(--navy)">' + P(o[(s + 1) % n]) + '</div>' +
      (typeof btn === 'function' ? btn(L('التالي', 'Next'), s + 1 < n ? 'rolesAsk(' + (s + 1) + ')' : 'rolesVote(0)', 'bl') : ''));
  }

  function rolesVote(v) {
    var cand = R.tie || R.ps.map(function (_, i) { return i; });
    var b = cand.map(function (j) {
      return j === v ? '' : (typeof btn === 'function' ? btn(P(j), 'rolesCast(' + v + ',' + j + ')') : '');
    }).join('');
    V(      '<p class="m">' + L('التصويت', 'Voting') + ' · ' + (v + 1) + ' / ' + R.ps.length + '</p>' +
      '<p>' + L('أعطِ الهاتف إلى', 'Hand the phone to') + '</p><h1>' + P(v) + '</h1>' +
      '<h2 style="color:var(--red)">' + L('شاكك في مين؟', 'Who do you suspect?') + '</h2>' +
      '<div class="wrap">' + b + '</div>');
  }

  function rolesCast(v, j) {
    try { obeep(560, 0.05); vib(14); } catch (e) {}
    R.votes[j]++;
    if (v + 1 < R.ps.length) rolesVote(v + 1); else rolesReveal();
  }

  function rolesReveal() {
    var max = Math.max.apply(null, R.votes);
    var tied = R.votes.map(function (c, i) { return c === max ? i : -1; }).filter(function (i) { return i >= 0; });
    // no re-vote: a tie means nobody is voted out and the imposter survives the round
    var tieRound = tied.length > 1;
    R.tie = null;
    var out = tieRound ? -1 : tied[0];
    var impIdx = R.roles.indexOf('imp');
    var outRole = tieRound ? null : R.roles[out];
    var impCaught = !tieRound && out === impIdx;
    var jokerOut = !tieRound && outRole === 'joker';

    R.ps.forEach(function (p, i) {
      var r = R.roles[i];
      if (tieRound) { if (r === 'imp') p.s += 3; return; }
      if (jokerOut && r === 'joker') p.s += 3;
      else if (impCaught) {
        if (r === 'imp') p.s += 0;
        else if (r === 'det') p.s += 2;
        else p.s += 1;
      } else if (r === 'imp') p.s += 3;
    });

    var head, col;
    if (tieRound) { head = L('تعادل — محدش خرج، والجاسوس نجا', 'Tie - nobody is out, the imposter survives'); col = 'red'; }
    else if (jokerOut) { head = '🃏 ' + L('الجوكر كسب!', 'The Joker wins!'); col = 'red'; }
    else if (impCaught) { head = L('الشلة كشفت الجاسوس ✔', 'The crew caught the imposter ✔'); col = 'green'; }
    else { head = L('الجاسوس نجا 😈', 'The imposter survived 😈'); col = 'red'; }

    var rows = R.ps.map(function (p, i) {
      var r = ROLES[R.roles[i]];
      var votes = R.votes[i] || 0;
      return '<div class="jzt-r" style="font-size:14px"><span class="jzt-n">' + (typeof esc === 'function' ? esc(p.n) : p.n) + '</span>' +
        '<span class="jzt-bar"><i style="width:' + (max ? Math.round(votes / max * 100) : 0) + '%"></i></span>' +
        '<b class="jzt-v">' + votes + '</b><small style="min-width:74px;color:var(--mute)">' + r.ic + ' ' + (ar() ? r.ar : r.en) + '</small></div>';
    }).join('');

    V('<h1 style="color:var(--' + col + ')">' + head + '</h1>' +
      (tieRound ? '' : '<p>' + L('اللي خرج', 'Voted out') + ': <b>' + P(out) + '</b></p>') +
      '<p class="m">' + L('الجاسوس كان', 'The imposter was') + ': <b>' + P(impIdx) + '</b> · ' + L('الكلمة', 'Word') + ': <b>' + (typeof esc === 'function' ? esc(R.word) : R.word) + '</b></p>' +
      '<div class="jzt"><div class="jzt-h">' + L('التصويت', 'Votes') + '</div>' + rows + '</div>' +
      '<div class="wrap">' + (typeof btn === 'function' ? btn(L('دور جديد', 'New round'), 'rolesStart()', 'bl') + btn(L('النقاط', 'Scores'), 'rolesScores()') : '') + '</div>');
    try { if (jokerOut || impCaught) { JZ.play('sparkle'); } else { JZ.play('roundend'); } } catch (e) {}
    try { if (typeof JZ !== 'undefined' && JZ.confetti) JZ.confetti(40); } catch (e) {}
  }

  function rolesScores() {
    var rows = R.ps.slice().sort(function (a, b) { return b.s - a.s; }).map(function (p) {
      return '<div class="sc"><span>' + (typeof pn === 'function' ? pn(p.n) : p.n) + '</span><span>' + p.s + '</span></div>';
    }).join('');
    V('<h1>' + L('النقاط', 'Scores') + '</h1>' + rows +
      '<div class="wrap">' + (typeof btn === 'function' ? btn(L('دور جديد', 'New round'), 'rolesStart()', 'bl') + btn(L('تعديل اللاعبين', 'Players'), 'rolesSetup()') : '') + '</div>' +
      (typeof back === 'function' ? back(L('رجوع', 'Back'), 'home()') : ''));
  }

  window.rolesHome = rolesHome;
  window.rolesSetup = rolesSetup;
  window.rolesName = rolesName;
  window.rolesSave = rolesSave;
  window.rolesDel = rolesDel;
  window.rolesStart = rolesStart;
  window.rolesDeal = rolesDeal;
  window.rolesAsk = rolesAsk;
  window.rolesVote = rolesVote;
  window.rolesCast = rolesCast;
  window.rolesReveal = rolesReveal;
  window.rolesScores = rolesScores;
})();
