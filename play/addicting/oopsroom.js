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
  /* the host used to build these lines in its own language and ship the finished string,
     so a guest reading another language saw the host's words. The message now travels as
     a key plus names, and every client renders it in the language it is reading. */
  function msgText() {
    if (!B) return '';
    var m = B.msgK;
    if (!m) return B.msg || '';
    if (m.k === 'draw') return T4('اسحب كارت', 'Draw a card', 'Pioche une carte', 'Zieh eine Karte');
    if (m.k === 'win') return m.n + ' ' + T4('كسب! 🏆', 'wins! 🏆', 'gagne ! 🏆', 'gewinnt! 🏆');
    if (m.k === 'turn') return T4('الدور على ', 'Turn: ', 'Au tour de ', 'Am Zug: ') + m.n;
    if (m.k === 'drew') return m.n + ' ' + T4('سحب ', 'drew ', 'a pioché ', 'hat gezogen: ') + cname(m.c) +
      (m.nm ? ' — ' + T4('مفيش حركة، الدور بيعدي', 'no move, turn passes', 'aucun coup, on passe', 'kein Zug, es geht weiter') : '');
    return B.msg || '';
  }
  function bumpText() {
    if (!B) return '';
    if (!B.bumpNames || !B.bumpNames.length) return '';
    return T4('رجّعنا للبيت: ', 'Sent home: ', 'Renvoyés à la maison : ', 'Nach Hause geschickt: ') + B.bumpNames.join('، ');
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
    B.msgK = { k: 'draw' };
    return B;
  }
  function pawnsOf(id) { return B.pawns[id] || [-1, -1, -1]; }
  function cur() { return B.ids[B.turn]; }
  function O_OFF() { try { return O; } catch (e) { return null; } }
  function O_SET(v) { try { O = v; } catch (e) {} }
  function RN() { try { return window.R2DEBUG || {}; } catch (e) { return {}; } }
  /* names arrive from other players' phones, so they are text, never markup */
  function nameOf(id) { try { return esc2((RN().ps || []).filter(function (p) { return p.id === id; })[0].name); } catch (e) { return '?'; } }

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
    B.bumpPos = [];   /* cleared here, not when the turn passes: next() runs before the view */
    if (m.k === 'mv') {
      var np = m.np;
      P[m.i] = np;
      if (np >= 0 && np <= LAST) {
        var g = gOf(B.turn, np);
        B.ids.forEach(function (oid, q) {
          if (q === B.turn) return;
          pawnsOf(oid).forEach(function (e, j) {
            if (e >= 0 && e <= LAST && gOf(q, e) === g) {
              B.pawns[oid][j] = -1; bumps.push(nameOf(oid));
              if (!B.bumpPos) B.bumpPos = [];
              B.bumpPos.push({ q: q, j: j, pos: e });
            }
          });
        });
      }
    } else if (m.k === 'sw') {
      var mine = P[m.i];
      P[m.i] = m.a;
      B.pawns[B.ids[m.q]][m.j] = m.b;
    } else if (m.k === 'oo') {
      var prevPos = B.pawns[B.ids[m.q]][m.j];
      B.pawns[B.ids[m.q]][m.j] = -1;
      bumps.push(nameOf(B.ids[m.q]));
      if (!B.bumpPos) B.bumpPos = [];
      B.bumpPos.push({ q: m.q, j: m.j, pos: prevPos });
    }
    B.bumpNames = bumps;
    if (P.every(function (x) { return x === CAST; })) { B.phase = 'over'; B.winner = id; B.msgK = { k: 'win', n: nameOf(id) }; return; }
    next();
  }

  function next() {
    B.turn = (B.turn + 1) % B.ids.length;
    B.card = null; B.phase = 'draw';
    B.msgK = { k: 'turn', n: nameOf(cur()) };
  }

  function draw() {
    if (!B || B.phase !== 'draw') return;
    if (!B.dk.length) B.dk = deck();
    B.card = B.dk.pop();
    var mv = moves(cur(), B.card);
    B.msgK = { k: 'drew', n: nameOf(cur()), c: B.card, nm: 0 };
    if (!mv.length) { B.msgK.nm = 1; next(); return; }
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
        mv: B.mv || [], sel: null, last: [], msg: msgText(), online: true, me: B.turn, bot: false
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
        if (m.k === 'mv') label = T4('بيدق ', 'Pawn ', 'Pion ', 'Figur ') + (m.i + 1) + ' → ' + (m.np < 0 ? T4('البيت', 'home', 'maison', 'Haus') : m.np === CAST ? T4('القلعة', 'castle', 'château', 'Burg') : (m.np + 1));
        else if (m.k === 'sw') label = T4('بدّل ', 'Swap ', 'Échange ', 'Tausch ') + nameOf(B.ids[m.q]);
        else label = T4('رجّع ', 'Send home ', 'Renvoyer ', 'Rausschmeißen ') + nameOf(B.ids[m.q]);
        if (seen[label]) return '';
        seen[label] = 1;
        return '<button class="r2chip" onclick="r2oPick(' + i + ')"><span class="tx">' + label + '</span></button>';
      }).join('') + '</div>';
    }
    var curId = B.ids[B.turn];
    var meId = (RN().role === 'host') ? 'h' : ((RN().me || {}).id);
    var turnMine = !!meId && curId === meId;
    return '<div class="mpill" style="margin-bottom:6px">🃏 Oops! · <b dir="ltr">' + esc2(RN().code) + '</b></div>' +
      '<div class="ob ' + (turnMine ? 'obmine' : 'obtheirs') + '">' + boardHtml() + '</div>' +
      /* the draw prompt is already the button under the board; printing it twice was the
         one thing the room screen did that the offline screen does not */
      ((B.phase === 'draw' && B.msgK && B.msgK.k === 'draw') ? '' : '<p class="m">' + msgText() + '</p>') + picks +
      (bumpText() ? '<p class="m s">' + bumpText() + '</p>' : '') +
      (B.phase === 'over' ? (RN().role === 'host' ? (typeof btn === 'function' ? btn(T4('جولة جديدة', 'New round', 'Nouvelle manche', 'Neue Runde'), 'r2start()', 'bl') : '') : '<p class="m s">' + T4('مستني الهوست', 'Waiting for the host', 'En attente de l’hôte', 'Warte auf den Host') + '</p>') : '');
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
      fx();
      O_SET(prev);
    } catch (e) {}
  }
  /* the offline round's feel: a card sound, the shake and burst when a pawn is sent home,
     and the chime on a win. Fired here because this runs after the board is in the page,
     on both the host and the guest. */
  function fx() {
    try {
      var seen = window.__oopsSeen || (window.__oopsSeen = { card: null, bump: '', over: false });
      if (B.card !== seen.card) {
        seen.card = B.card;
        if (B.card != null) { try { obeep(520); } catch (e) {} }
      }
      var bp = B.bumpPos || [];
      var key = B.turn + '|' + bp.length + '|' + (B.lastBump || '');
      if (key !== seen.bump) {
        seen.bump = key;
        bp.forEach(function (b) {
          try {
            oFront(b.q, b.j);
            oFx(b.q, b.j, 'shake');
            var p = posOf(b.q, b.pos, b.j);
            oBurst(p[0], p[1], '#FF7A2F', 1);
          } catch (e) {}
        });
        if (bp.length) { try { obeep(200, 0.25); } catch (e) {} }
      }
      if (B.phase === 'over' && !seen.over) { seen.over = true; try { obeep(880, 0.3); } catch (e) {} }
      if (B.phase !== 'over') seen.over = false;
    } catch (e) {}
  }

  window.OOPSROOM = {
    start: function (ids) { newGame(ids); return B; },
    draw: draw, pick: pick, moves: moves, view: view, place: place,
    state: function () { return B ? { ids: B.ids, pawns: B.pawns, turn: B.turn, card: B.card, phase: B.phase, msgK: B.msgK, bumpNames: B.bumpNames, winner: B.winner } : null; },
    /* the state comes from the host's phone: a tag can never start in it */
    load: function (s) {
      if (s) {
        if (typeof s.msg === 'string') s.msg = s.msg.replace(/</g, '&lt;');
        if (s.msgK && typeof s.msgK.n === 'string') s.msgK.n = s.msgK.n.replace(/</g, '&lt;');
        if (Array.isArray(s.bumpNames)) s.bumpNames = s.bumpNames.map(function (x) { return String(x).replace(/</g, '&lt;'); });
        B = s;
      }
      return B;
    }
  };
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s); } }
})();
