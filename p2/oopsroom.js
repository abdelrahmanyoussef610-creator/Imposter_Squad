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
    for (var k = 0; k < 3; k++) { d.push(-4); d.push('s'); d.push('o'); }
    return shuf(d);
  }
  function cname(c) { return (typeof c === 'number') ? (c > 0 ? '+' + c : String(c)) : (c === 's' ? 'SWAP' : 'OOPS!'); }
  function gOf(t, p) { return (p + t * OFF) % TR; }

  var O = null;

  function newGame(ids) {
    O = {
      ids: ids.slice(0, 4),
      pawns: {}, turn: 0, dk: deck(), card: null, phase: 'draw', msg: '', winner: null, lastBump: ''
    };
    O.ids.forEach(function (id) { O.pawns[id] = [-1, -1, -1]; });
    O.msg = L('اسحب كارت', 'Draw a card');
    return O;
  }
  function pawnsOf(id) { return O.pawns[id] || [-1, -1, -1]; }
  function cur() { return O.ids[O.turn]; }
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
          var g = gOf(O.turn, np), u = g % OFF;
          if ((u === 1 || u === 7) && g !== (O.turn * OFF) % TR) np = Math.min(LAST, np + 3);
        }
        if (own(i, np)) return;
        out.push({ k: 'mv', i: i, np: np });
      });
    } else if (c === 's') {
      P.forEach(function (p, i) {
        if (p < 0 || p > LAST) return;
        var g1 = gOf(O.turn, p);
        O.ids.forEach(function (oid, q) {
          if (q === O.turn) return;
          pawnsOf(oid).forEach(function (e, j) {
            if (e < 0 || e > LAST) return;
            var a = (gOf(q, e) - O.turn * OFF + TR) % TR, b = (g1 - q * OFF + TR) % TR;
            if (a <= LAST && b <= LAST) out.push({ k: 'sw', i: i, q: q, j: j, a: a, b: b });
          });
        });
      });
    } else {
      O.ids.forEach(function (oid, q) {
        if (q === O.turn) return;
        pawnsOf(oid).forEach(function (e, j) { if (e >= 0 && e <= LAST) out.push({ k: 'oo', q: q, j: j }); });
      });
    }
    return out;
  }

  function apply(m) {
    var id = cur(), P = O.pawns[id], bumps = [];
    if (m.k === 'mv') {
      var np = m.np;
      P[m.i] = np;
      if (np >= 0 && np <= LAST) {
        var g = gOf(O.turn, np);
        O.ids.forEach(function (oid, q) {
          if (q === O.turn) return;
          pawnsOf(oid).forEach(function (e, j) {
            if (e >= 0 && e <= LAST && gOf(q, e) === g) { O.pawns[oid][j] = -1; bumps.push(nameOf(oid)); }
          });
        });
      }
    } else if (m.k === 'sw') {
      var mine = P[m.i];
      P[m.i] = m.a;
      O.pawns[O.ids[m.q]][m.j] = m.b;
    } else if (m.k === 'oo') {
      O.pawns[O.ids[m.q]][m.j] = -1;
      bumps.push(nameOf(O.ids[m.q]));
    }
    O.lastBump = bumps.length ? L('رجّعنا للبيت: ', 'Sent home: ') + bumps.join('، ') : '';
    if (P.every(function (x) { return x === CAST; })) { O.phase = 'over'; O.winner = id; O.msg = nameOf(id) + ' ' + L('كسب! 🏆', 'wins! 🏆'); return; }
    next();
  }

  function next() {
    O.turn = (O.turn + 1) % O.ids.length;
    O.card = null; O.phase = 'draw';
    O.msg = L('الدور على ', 'Turn: ') + nameOf(cur());
  }

  function draw() {
    if (!O || O.phase !== 'draw') return;
    if (!O.dk.length) O.dk = deck();
    O.card = O.dk.pop();
    var mv = moves(cur(), O.card);
    O.msg = nameOf(cur()) + ' ' + L('سحب ', 'drew ') + cname(O.card);
    if (!mv.length) { O.msg += ' — ' + L('مفيش حركة، الدور بيعدي', 'no move, turn passes'); next(); return; }
    if (mv.length === 1) { apply(mv[0]); return; }
    O.phase = 'pick'; O.mv = mv;
  }

  function pick(i) {
    if (!O || O.phase !== 'pick' || !O.mv || !O.mv[i]) return false;
    apply(O.mv[i]); return true;
  }

  /* a compact board: one row per player, pawns as dots on their own path */
  function view() {
    if (!O) return '';
    var rows = O.ids.map(function (id, idx) {
      var P = pawnsOf(id);
      var chips = P.map(function (p) {
        if (p < 0) return '<span class="op home">🏠</span>';
        if (p === CAST) return '<span class="op cast">🏰</span>';
        if (p >= LANE0) return '<span class="op lane">' + (p - LAST) + '</span>';
        return '<span class="op">' + (p + 1) + '</span>';
      }).join('');
      return '<div class="row" style="font-size:15px"><b>' + nameOf(id) + (idx === O.turn && O.phase !== 'over' ? ' ◀' : '') + '</b><span class="ops">' + chips + '</span></div>';
    }).join('');
    var card = O.card === null ? '🂠' : cname(O.card);
    var pick = '';
    if (O.phase === 'pick') {
      pick = '<div class="wrap r2set">' + O.mv.map(function (m, i) {
        var label = m.k === 'mv' ? (L('بيدق ', 'Pawn ') + (m.i + 1) + ' → ' + (m.np < 0 ? L('البيت', 'home') : m.np === CAST ? L('القلعة', 'castle') : (m.np + 1)))
          : m.k === 'sw' ? (L('بدّل بيدق ', 'Swap pawn ') + (m.i + 1))
            : (L('رجّع بيدق ', 'Send home ') + nameOf(O.ids[m.q]));
        return '<button class="r2chip" onclick="r2oPick(' + i + ')"><span class="tx">' + label + '</span></button>';
      }).join('') + '</div>';
    }
    return '<div class="mpill" style="margin-bottom:6px">🃏 Oops! · <b dir="ltr">' + esc2(RN().code) + '</b></div>' +
      '<div class="ocard">' + card + '</div>' +
      '<p class="m">' + O.msg + '</p>' + pick + rows +
      (O.lastBump ? '<p class="m s">' + O.lastBump + '</p>' : '') +
      (O.phase === 'over' ? (RN().role === 'host' ? (typeof btn === 'function' ? btn(L('جولة جديدة', 'New round'), 'r2start()', 'bl') : '') : '<p class="m s">' + L('مستني الهوست', 'Waiting for the host') + '</p>') : '');
  }

  window.OOPSROOM = {
    start: function (ids) { newGame(ids); return O; },
    draw: draw, pick: pick, moves: moves, view: view,
    state: function () { return O ? { ids: O.ids, pawns: O.pawns, turn: O.turn, card: O.card, phase: O.phase, msg: O.msg, winner: O.winner, lastBump: O.lastBump } : null; },
    load: function (s) { if (s) O = s; return O; }
  };
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s); } }
})();
