/* oopsroom.js - Oops! built into the private-room engine (host authoritative).
   The host holds the board, the deck and the turn; guests only send their picks.
   Rules follow the offline Oops!: 3 pawns each, a 44 space loop, a 3 space lane and the castle.
   Cards: +1..+12 move forward or bring a pawn out, -1/-2 back, SWAP trades places,
   OOPS sends an opponent pawn home. First to bring all three pawns to the castle wins. */
(function () {
  'use strict';
  var TR = 44, LAST = 42, LANE0 = 43, CAST = 46, OFF = 11, NPAWN = 3;

  function L(a, e) { try { return (typeof LANG4 !== 'undefined' && LANG4 !== 'ar') ? e : a; } catch (x) { return a; } }
  function shuf(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function deck() {
    var d = [];
    [1, 2, 3, 5, 7, 8, 10, 11, 12].forEach(function (n) { for (var k = 0; k < 4; k++) d.push(n); });
    for (var k = 0; k < 2; k++) { d.push(-4); d.push('s'); d.push('o'); }
    [5, 7, 8, 10].forEach(function (n) { for (var k = 0; k < 2; k++) d.push(n); });
    return shuf(d);
  }
  function cname(c) { return (typeof c === 'number') ? (c > 0 ? '+' + c : String(c)) : (c === 's' ? 'SWAP' : 'OOPS!'); }
  function gOf(t, p) { return (p + t * OFF) % TR; }

  var B = null;

  function newGame(ids) {
    B = {
      ids: ids.slice(0, 4),
      pawns: {}, turn: 0, dk: deck(), card: null, phase: 'draw', msg: '', winner: null, lastBump: ''
    };
    B.ids.forEach(function (id) { B.pawns[id] = [-1, -1, -1]; });
    B.msg = L('اسحب كارت', 'Draw a card');
    return B;
  }
  function pawnsOf(id) { return B.pawns[id] || [-1, -1, -1]; }
  function cur() { return B.ids[B.turn]; }
  function O_OFF() { try { return O; } catch (e) { return null; } }
  function O_SET(v) { try { O = v; } catch (e) {} }
  function RN() { try { return window.R2DEBUG || {}; } catch (e) { return {}; } }
  function nameOf(id) { try { return (RN().ps || []).filter(function (p) { return p.id === id; })[0].name; } catch (e) { return '?'; } }

  /* every legal move for the current card */
  function moves(id, c) {
    var P = pawnsOf(id).slice(), out = [];
    var own = function (i, np) { return P.some(function (x, k) { return k !== i && x === np; }); };
    if (typeof c === 'number') {
      P.forEach(function (p, i) {
        if (p === CAST) return;
        if (p < 0) {
          if (c > 0 && !own(i, 0)) out.push({ k: 'mv', i: i, np: 0 });
          return;
        }
        var np = c < 0 ? Math.max(-1, p + c) : Math.min(CAST, p + c);
        if (np === p) return;
        if (c > 0 && p > LAST && np > CAST) return;
        if (np >= 0 && np <= LAST) {
          var g = gOf(B.turn, np), u = g % OFF;
          if ((u === 1 || u === 7) && g !== (B.turn * OFF) % TR) np = Math.min(LAST, np + 3);
        }
        if (own(i, np) && np !== CAST) return;
        out.push({ k: 'mv', i: i, np: np });
      });
    } else if (c === 's') {
      P.forEach(function (p, i) {
        if (p < 0 || p > LAST) return;
        var g1 = gOf(B.turn, p);
        B.ids.forEach(function (oid, q) {
          if (q === B.turn) return;
          pawnsOf(oid).forEach(function (e, j) {
            if (e < 0 || e > LAST) return;
            var a = (gOf(q, e) - B.turn * OFF + TR) % TR, b = (g1 - q * OFF + TR) % TR;
            if (a <= LAST && b <= LAST) out.push({ k: 'sw', i: i, q: q, j: j, a: a, b: b });
          });
        });
      });
    } else {
      B.ids.forEach(function (oid, q) {
        if (q === B.turn) return;
        pawnsOf(oid).forEach(function (e, j) { if (e >= 0 && e <= LAST) out.push({ k: 'oo', q: q, j: j }); });
      });
    }
    return out;
  }

  function apply(m) {
    var id = cur(), P = B.pawns[id], bumps = [];
    if (m.k === 'mv') {
      var np = m.np;
      P[m.i] = np;
      if (np >= 0 && np <= LAST) {
        var g = gOf(B.turn, np);
        B.ids.forEach(function (oid, q) {
          if (q === B.turn) return;
          pawnsOf(oid).forEach(function (e, j) {
            if (e >= 0 && e <= LAST && gOf(q, e) === g) { B.pawns[oid][j] = -1; bumps.push(nameOf(oid)); }
          });
        });
      }
    } else if (m.k === 'sw') {
      var mine = P[m.i];
      P[m.i] = m.a;
      B.pawns[B.ids[m.q]][m.j] = m.b;
    } else if (m.k === 'oo') {
      B.pawns[B.ids[m.q]][m.j] = -1;
      bumps.push(nameOf(B.ids[m.q]));
    }
    B.lastBump = bumps.length ? L('رجّعنا للبيت: ', 'Sent home: ') + bumps.join('، ') : '';
    if (P.every(function (x) { return x === CAST; })) { B.phase = 'over'; B.winner = id; B.msg = nameOf(id) + ' ' + L('كسب! 🏆', 'wins! 🏆'); return; }
    next();
  }

  function next() {
    B.turn = (B.turn + 1) % B.ids.length;
    B.card = null; B.phase = 'draw';
    B.msg = L('الدور على ', 'Turn: ') + nameOf(cur());
  }

  function draw() {
    if (!B || B.phase !== 'draw') return;
    if (!B.dk.length) B.dk = deck();
    B.card = B.dk.pop();
    var mv = moves(cur(), B.card);
    B.msg = nameOf(cur()) + ' ' + L('سحب ', 'drew ') + cname(B.card);
    if (!mv.length) { B.msg += ' — ' + L('مفيش حركة، الدور بيعدي', 'no move, turn passes'); next(); return; }
    if (mv.length === 1) { apply(mv[0]); return; }
    B.phase = 'pick'; B.mv = mv;
  }

  function pick(i) {
    if (!B || B.phase !== 'pick' || !B.mv || !B.mv[i]) return false;
    apply(B.mv[i]); return true;
  }

  /* the board is the same one the offline game draws: same spaces, same tokens, same colours */
  function boardHtml() {
    var prev = null;
    try {
      prev = O_OFF();
      O_SET({
        S: [0, 1, 2, 3], p: B.ids.map(function (id) { return pawnsOf(id); }), n: B.ids.length,
        t: B.turn, card: B.card, st: B.phase === 'pick' ? 'SELECT' : 'DRAW',
        mv: B.mv || [], sel: null, last: [], msg: B.msg, online: true, me: B.turn, bot: false
      });
      var pawns = B.ids.map(function (id, q) {
        return pawnsOf(id).map(function (pp, i) {
          try { return pawnEl(q, i); } catch (e) { return ''; }
        }).join('');
      }).join('').replace(/oTap\(/g, 'r2oTap(');
      var deck = '';
      try { deck = deckSvg(false); } catch (e) { deck = ''; }
      var st = oStatic();
      return '<svg viewBox="0 0 340 340" style="width:100%;height:auto;display:block" role="img" aria-label="Oops!">' +
        st + '<g id="odeck" class="dk" onclick="r2oDraw()">' + deck + '</g>' +
        '<g id="opawns">' + pawns + '</g></svg>';
    } catch (e) {
      return '<p class="e">' + String(e && e.message || e) + '</p>';
    } finally {
      try { O_SET(prev); } catch (e) {}
    }
  }
  function view() {
    if (!B) return '';
    var picks = '';
    if (B.phase === 'pick') {
      var seen = {};
      picks = '<div class="wrap r2set">' + B.mv.map(function (m, i) {
        var label;
        if (m.k === 'mv') label = L('بيدق ', 'Pawn ') + (m.i + 1) + ' → ' + (m.np < 0 ? L('البيت', 'home') : m.np === CAST ? L('القلعة', 'castle') : (m.np + 1));
        else if (m.k === 'sw') label = L('بدّل ', 'Swap ') + nameOf(B.ids[m.q]);
        else label = L('رجّع ', 'Send home ') + nameOf(B.ids[m.q]);
        if (seen[label]) return '';
        seen[label] = 1;
        return '<button class="r2chip" onclick="r2oPick(' + i + ')"><span class="tx">' + label + '</span></button>';
      }).join('') + '</div>';
    }
    var curId = B.ids[B.turn];
    return '<div class="mpill" style="margin-bottom:6px">🃏 Oops! · <b dir="ltr">' + esc2(RN().code) + '</b></div>' +
      boardHtml() +
      '<p class="m">' + B.msg + '</p>' + picks +
      (B.lastBump ? '<p class="m s">' + B.lastBump + '</p>' : '') +
      (B.phase === 'over' ? (RN().role === 'host' ? (typeof btn === 'function' ? btn(L('جولة جديدة', 'New round'), 'r2start()', 'bl') : '') : '<p class="m s">' + L('مستني الهوست', 'Waiting for the host') + '</p>') : '');
  }
  /* tap a pawn: apply the move that belongs to it */
  window.r2oTap = function (q, i) {
    if (!B || B.phase !== 'pick' || !B.mv) return;
    var t = B.turn, hit = null;
    B.mv.forEach(function (m) {
      if (hit) return;
      if (m.k === 'mv' && q === t && m.i === i) hit = m;
      else if ((m.k === 'sw' || m.k === 'oo') && m.q === q && m.j === i) hit = m;
    });
    if (!hit) return;
    var idx = B.mv.indexOf(hit);
    try { window.r2oPick(idx); } catch (e) {}
  };
  /* position the pawns on the board after it is in the page */
  function place() {
    try {
      var svg = document.querySelector('#app svg');
      if (!svg) return;
      var prev = O_OFF();
      O_SET({ S: [0, 1, 2, 3], p: B.ids.map(function (id) { return pawnsOf(id); }), n: B.ids.length, t: B.turn, card: B.card, st: 'DRAW', mv: [], sel: null, last: [], msg: '', online: true, me: B.turn, bot: false });
      B.ids.forEach(function (id, q) {
        pawnsOf(id).forEach(function (pp, i) {
          var el = document.getElementById('pw-' + q + '-' + i);
          if (!el) return;
          try {
            var pt = posOf(q, pp, i);
            el.setAttribute('transform', 'translate(' + pt[0].toFixed(1) + ',' + pt[1].toFixed(1) + ')');
          } catch (e) {}
        });
      });
      O_SET(prev);
    } catch (e) {}
  }
  window.OOPSROOM = {
    start: function (ids) { newGame(ids); return B; },
    draw: draw, pick: pick, moves: moves, view: view, place: place,
    state: function () { return B ? { ids: B.ids, pawns: B.pawns, turn: B.turn, card: B.card, phase: B.phase, msg: B.msg, winner: B.winner, lastBump: B.lastBump } : null; },
    load: function (s) { if (s) B = s; return B; }
  };
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s); } }
})();
