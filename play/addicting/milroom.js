/* milroom.js - المليون built into the private-room engine.
   Host asks the questions, every player answers on their own phone, 25 seconds each,
   the prize grows with the round and the highest total wins. */
(function () {
  'use strict';
  /* French and German come from the game dictionary when it has the Arabic string; the
     English fallback is only for a string the dictionary does not carry yet */
  function L(a, e) {
    try {
      if (LANG4 === 'ar') return a;
      var m = (typeof MAPSEL === 'function') ? MAPSEL() : null;
      if (m && m[a] !== undefined && m[a] !== '') return m[a];
      return e;
    } catch (x) { return a; }
  }
  /* same shape as the global T4, kept local so this file never depends on load order */
  /* the room carries the Arabic question and options; Turkish reads them through the
     same dictionary the offline quiz uses, so both screens say the same thing */
  function mqTxt(s) {
    try {
      if (typeof LANG4 !== 'undefined' && LANG4 === 'tr' && typeof MEN === 'function') {
        var v = MEN()[String(s)];
        if (v) return v;
      }
    } catch (e) {}
    return String(s);
  }
  function TL4(a, e, f, d) { try { return LANG4 === 'ar' ? a : (LANG4 === 'tr' ? (typeof TRX === 'function' ? TRX(e) : e) : (LANG4 === 'fr' ? (f || e) : (LANG4 === 'de' ? (d || e) : e))); } catch (x) { return a; } }
  function RN() { try { return window.R2DEBUG || {}; } catch (e) { return {}; } }
  /* names arrive from other players' phones, so they are text, never markup */
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s); } }
  function nameOf(id) { try { return esc2((RN().ps || []).filter(function (p) { return p.id === id; })[0].name); } catch (e) { return '?'; } }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuf(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n) { try { return Number(n).toLocaleString('en-US'); } catch (e) { return String(n); } }
  var PRIZE = [500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];

  var M = null;

  function packs() {
    try { if (typeof MP !== 'undefined' && MP && MP.length) return MP; } catch (e) {}
    try { if (typeof MIL_BUILTIN !== 'undefined') return MIL_BUILTIN; } catch (e) {}
    return [];
  }
  function start(ids, rounds) {
    var all = [];
    packs().forEach(function (p) {
      (p.questions || []).forEach(function (q) {
        if (q && q.q && Array.isArray(q.a) && typeof q.c === 'number') all.push(q);
      });
    });
    all = shuf(all);
    var n = Math.max(3, Math.min(10, rounds || 5));
    M = {
      ids: ids.slice(0, 10), qs: all.slice(0, n), i: 0, phase: 'q',
      answers: {}, scores: {}, ok: {}, deadline: 0, msg: '', opts: [], winner: null
    };
    M.ids.forEach(function (id) { M.scores[id] = 0; M.ok[id] = 0; });
    begin();
    return M;
  }
  function begin() {
    var q = M.qs[M.i];
    if (!q) { M.phase = 'over'; return; }
    var opts = q.a.map(function (t, k) { return { t: t, ok: k === q.c }; });
    M.opts = shuf(opts);
    M.answers = {};
    M.phase = 'q';
    M.deadline = Date.now() + 25000;
    /* plain text: the only thing that ever renders this is the winner line */
    M.msg = TL4('السؤال ', 'Question ', 'Question ', 'Frage ') + (M.i + 1) + ' / ' + M.qs.length;
  }
  function answer(id, i) {
    if (!M || M.phase !== 'q') return false;
    if (M.ids.indexOf(id) < 0) return false;
    if (M.answers[id] != null) return false;
    if (!M.opts[i]) return false;
    M.answers[id] = i;
    return true;
  }
  function allAnswered() { return M.ids.every(function (id) { return M.answers[id] != null; }); }
  function reveal() {
    if (!M || M.phase !== 'q') return;
    var prize = PRIZE[Math.min(PRIZE.length - 1, M.i)];
    M.ids.forEach(function (id) {
      var a = M.answers[id];
      if (a == null) return;
      if (M.opts[a] && M.opts[a].ok) { M.scores[id] += prize; M.ok[id]++; }
    });
    M.phase = 'rev';
    M.msg = L('الإجابة الصح: ', 'Correct answer: ') + mqTxt((M.opts.filter(function (o) { return o.ok; })[0] || {}).t);
  }
  function next() {
    if (!M) return;
    if (M.phase !== 'rev') return;
    M.i++;
    if (M.i >= M.qs.length) {
      var best = -1, win = null, tie = false;
      M.ids.forEach(function (id) {
        var s = M.scores[id];
        if (s > best) { best = s; win = id; tie = false; }
        else if (s === best) tie = true;
      });
      M.winner = tie ? null : win;
      M.phase = 'over';
      M.msg = tie ? L('تعادل!', 'A tie!') : (nameOf(win) + ' ' + L('كسب! 🏆', 'wins! 🏆'));
      return;
    }
    begin();
  }
  function left() { return Math.max(0, Math.ceil((M.deadline - Date.now()) / 1000)); }

  function view() {
    if (!M) return '';
    var q = (M.qs || [])[M.i] || {};
    var meId = RN().role === 'host' ? 'h' : (RN().me || {}).id;
    var answered = M.answers[meId] != null;
    /* the offline question screen: a header of pills, the draining clock, then the question
       card with its picture inside. The room screen now uses the same pieces. */
    var head = '<div class="mhd"><span class="mpill">' + String(nameOf(meId) || '') + '</span>' +
      '<span class="mpill">💰 ' + fmt(PRIZE[Math.min(PRIZE.length - 1, M.i)]) + '</span></div>' +
      '<p class="m s" style="margin:-4px 0 8px">💰 ' + L('المليون', 'Millionaire') + ' · <b dir="ltr">' + String(RN().code || '') + '</b></p>';
    if (M.phase === 'over') {
      var sorted = M.ids.slice().sort(function (a, b) { return M.scores[b] - M.scores[a]; });
      var top = sorted.length ? M.scores[sorted[0]] : 0;
      var medals = ['🥇', '🥈', '🥉'];
      var rows = sorted.map(function (id, i) {
        var med = (top > 0 && (i < 3 || M.scores[id] === top)) ? (M.scores[id] === top ? medals[0] : (medals[i] || '')) : '';
        return '<div class="row" style="font-size:15px"><b>' + (med ? med + ' ' : '') + nameOf(id) + '</b><span>' + fmt(M.scores[id]) + ' · ' + TL4('صح ', 'correct ', 'bonnes ', 'richtig ') + M.ok[id] + ' / ' + M.qs.length + '</span></div>';
      }).join('');
      return head + '<h1 style="color:var(--green)">' + M.msg + '</h1>' + rows +
        (RN().role === 'host' ? (typeof btn === 'function' ? btn(L('جولة جديدة', 'New round'), 'r2start()', 'bl') : '') : '<p class="m s">' + L('مستني الهوست', 'Waiting for the host') + '</p>');
    }
    var opts = M.opts.map(function (o, k) {
      var cls = 'mo';
      var dis = '';
      if (M.phase === 'rev') {
        dis = ' disabled';
        if (o.ok) cls += ' ok';
        else if (M.answers[meId] === k) cls += ' no';
      } else if (answered) dis = ' disabled';
      return '<button class="' + cls + '"' + dis + ' onclick="r2mAns(' + k + ')"><b>' + 'أبجد'[k] + '</b><span>' + ((typeof qr === 'function') ? qr((typeof ctry === 'function') ? ctry(mqTxt(o.t)) : mqTxt(o.t)) : mqTxt(o.t)) + '</span></button>';
    }).join('');
    /* the clock is a bar that drains, the way the offline question screen shows it */
    var tm = '';
    if (M.phase === 'q') {
      var lf = left();
      var pct = Math.max(0, Math.min(100, Math.round(lf / 25 * 100)));
      /* the prize already sits in the header pill, exactly as the offline screen shows it */
      tm = '<div class="mtm' + (lf <= 7 ? ' hot' : '') + '"><div class="mbar"><i id="mbi" style="width:' + pct + '%"></i></div><b id="mtn">' + lf + '</b></div>';
    }
    var who = '<p class="m s"><span dir="ltr" style="unicode-bidi:isolate">' + M.ids.filter(function (id) { return M.answers[id] != null; }).length + ' / ' + M.ids.length + '</span> ' + TL4('جاوبوا', 'answered', 'ont répondu', 'haben geantwortet') + '</p>';
    return head + tm +
      '<div class="mq">' +
      ((q.flag && typeof FLAGS !== 'undefined' && FLAGS[q.flag]) ? '<div class="mfl"><svg viewBox="0 0 90 60">' + FLAGS[q.flag] + '</svg></div>' : (q.emoji ? '<div class="mem">' + String(q.emoji) + '</div>' : '')) +
      '<p>' + ((typeof qr === 'function') ? qr(mqTxt(q.q || '')) : mqTxt(q.q || '')) + '</p></div>' +
      /* the letter circle sits at the right edge on Arabic, exactly like the offline screen:
         the room wrapper is not RTL, so the options say it themselves */
      '<div class="mopts" dir="' + (LANG4 === 'ar' ? 'rtl' : 'ltr') + '">' + opts + '</div>' + who +
      (M.phase === 'rev' ? (RN().role === 'host' ? (typeof btn === 'function' ? btn(L('التالي', 'Next'), 'r2mNext()', 'bl') : '') : '<p class="m s">' + L('مستني الهوست', 'Waiting for the host') + '</p>') : '');
  }

  window.MILROOM = {
    start: start, answer: answer, reveal: reveal, next: next, view: view, left: left,
    tick: function () {
      if (!M || M.phase !== 'q') return false;
      if (allAnswered() || Date.now() >= M.deadline) { reveal(); return true; }
      return false;
    },
    state: function () { return M ? { ids: M.ids, qs: M.qs, i: M.i, phase: M.phase, answers: M.answers, scores: M.scores, ok: M.ok, deadline: M.deadline, msg: M.msg, opts: M.opts, winner: M.winner } : null; },
    /* the state comes from the host's phone: a tag can never start in it */
    load: function (s) { if (s) { if (typeof s.msg === 'string') s.msg = s.msg.replace(/</g, '&lt;'); M = s; } return M; }
  };
})();
