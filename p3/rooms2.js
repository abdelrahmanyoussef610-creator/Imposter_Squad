/* rooms2.js - phase 2 preview: private online rooms.
   Host-authoritative over the same Cloudflare relay the live online mode already uses
   (wss://isq-relay...), so it needs no Firebase rules change and writes nothing to Firestore.
   The classic online mode (OL/ol*) is untouched; this is a separate room system. */
(function () {
  'use strict';

  var RELAY = 'wss://isq-relay.abdelrahmanyoussef610-d05.workers.dev';
  var LOBBY = '';   // same-origin Pages Function at /lobby
  var PUB_MAX = 20 * 60 * 1000;   // a public room cannot sit open longer than this

  /* preset phrases only: a public room has no free text anywhere */
  var PRESETS = ['أهلاً 👋', 'دورك', 'استنى شوية', 'جت في دماغي 😂', 'أنا بريء', 'يلا نبدأ',
                 'Hi 👋', 'Your turn', 'One sec', 'Nice one 😂', 'I am innocent', 'Let us start'];

  function ar() { try { return LANG4 === 'ar'; } catch (e) { return true; } }
  var RFR = {
    "Private room": "Salon privé", "A room with a code. Everyone sees their word on their own phone.": "Un salon avec un code. Chacun voit son mot sur son propre téléphone.",
    "Create a room": "Créer un salon", "Join with code": "Rejoindre avec un code", "Players": "Joueurs",
    "Public room": "Salon public", "closes in": "ferme dans", "min": "min", "Leave room": "Quitter le salon",
    "Send the code to your friends": "Envoie le code à tes amis", "Share link": "Partager le lien", "Copy code": "Copier le code",
    "Waiting for the host": "En attente de l hôte", "Ready": "Prêt", "Start": "Commencer", "Game": "Jeu",
    "Category": "Catégorie", "Roles": "Rôles", "Needs at least 3 players": "Il faut au moins 3 joueurs",
    "World - play with someone": "Monde - joue avec quelqu un", "Open rooms right now - a room name and a player count only.": "Salons ouverts maintenant - un nom de salon et un nombre de joueurs, rien de plus.",
    "Nobody available right now.": "Personne de disponible pour le moment.", "Refresh": "Actualiser", "Back": "Retour",
    "Every public room has a time limit and closes when the host leaves. Talking is preset phrases only.": "Chaque salon public a une durée limitée et ferme quand l hôte part. On parle uniquement avec des phrases prêtes."
  };
  var RDE = {
    "Private room": "Privater Raum", "A room with a code. Everyone sees their word on their own phone.": "Ein Raum mit Code. Jeder sieht sein Wort auf dem eigenen Handy.",
    "Create a room": "Raum erstellen", "Join with code": "Mit Code beitreten", "Players": "Spieler",
    "Public room": "Öffentlicher Raum", "closes in": "schließt in", "min": "Min", "Leave room": "Raum verlassen",
    "Send the code to your friends": "Schick den Code deinen Freunden", "Share link": "Link teilen", "Copy code": "Code kopieren",
    "Waiting for the host": "Warte auf den Host", "Ready": "Bereit", "Start": "Starten", "Game": "Spiel",
    "Category": "Kategorie", "Roles": "Rollen", "Needs at least 3 players": "Mindestens 3 Spieler nötig",
    "World - play with someone": "Welt - spiele mit jemandem", "Open rooms right now - a room name and a player count only.": "Offene Räume gerade - ein Raumname und eine Spielerzahl, mehr nicht.",
    "Nobody available right now.": "Gerade ist niemand da.", "Refresh": "Aktualisieren", "Back": "Zurück",
    "Every public room has a time limit and closes when the host leaves. Talking is preset phrases only.": "Jeder öffentliche Raum hat ein Zeitlimit und schließt, wenn der Host geht. Geredet wird nur mit fertigen Sätzen."
  };
  function L(a, e) {
    try {
      if (LANG4 === 'ar') return a;
      if (LANG4 === 'fr') return RFR[e] || e;
      if (LANG4 === 'de') return RDE[e] || e;
      return e;
    } catch (x) { return e; }
  }
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s); } }
  function uid() { return Math.random().toString(36).slice(2, 9); }
  function code5() {
    var C = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 5; i++) s += C[Math.floor(Math.random() * C.length)];
    return s;
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function beep(f, d) { try { obeep(f, d); } catch (e) {} }
  function buzz(p) { try { vib(p); } catch (e) {} }

  var N = {
    role: null, ws: null, open: false, conns: {},
    code: '', me: { id: '', name: '' },
    ps: [], ph: 'idle', word: '', impId: '', order: [], votes: {}, seen: {},
    round: 0, err: '', mySeen: false, mySecret: null, seenCount: 0, hk: null, closeT: null, game: 'imp', cat: 'ميكس', diff: false, gw: null, roles: { joker: false, twin: false }, roleOf: {}, twinOf: {}, roleMenu: false,
    pub: { on: false, name: '', until: 0 }, says: [], blk: {}, pubT: null, myBlk: []
  };

  function reset() {
    try { if (N.hk) clearInterval(N.hk); } catch (e) {}
    try { if (N.ws) N.ws.close(); } catch (e) {}
    N = { role: null, ws: null, open: false, conns: {}, code: '', me: { id: '', name: '' }, ps: [], ph: 'idle', word: '', impId: '', order: [], votes: {}, seen: {}, round: 0, err: '', mySeen: false, mySecret: null, seenCount: 0, hk: null, closeT: null, game: 'imp', cat: 'ميكس', diff: false, gw: null, roles: { joker: false, twin: false }, roleOf: {}, twinOf: {}, roleMenu: false, pub: { on: false, name: '', until: 0 }, says: [], blk: {}, pubT: null, myBlk: [] };
    try { window.R2DEBUG = N; } catch (e) {}
  }

  /* ------------------------------------------------------------ host network */
  function hostOpen() {
    N.role = 'host'; N.err = ''; N.code = code5();
    N.ps = [{ id: 'h', name: N.me.name, ready: true, score: 0 }];
    N.ph = 'lobby';
    try { N.ws = new WebSocket(RELAY + '/room/' + N.code + '?role=host'); } catch (e) { N.err = L('مش قادر أفتح غرفة', 'Could not open a room'); return render(); }
    N.ws.onopen = function () {
      N.open = true;
      N.hk = setInterval(function () { try { if (N.ws.readyState === 1) N.ws.send('{"t":"ping"}'); } catch (e) {} }, 25000);
      render();
    };
    N.ws.onmessage = function (ev) {
      var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m) return;
      try { N.lastMsgAt = Date.now(); } catch (e) {}
      /* any traffic proves the socket is alive, so drop a stale "lost connection" note */
      try {
        if (N.err === L('الاتصال بالسيرفر انقطع', 'Lost the server connection')) { N.err = ''; render(); }
      } catch (e) {}
      if (m.t === 'open') {
        var id = m.id;
        N.conns[id] = { send: function (d) { try { if (N.ws.readyState === 1) N.ws.send(JSON.stringify({ t: 'm', id: id, d: d })); } catch (e) {} } };
      } else if (m.t === 'm' && N.conns[m.id]) {
        onHostData(m.id, m.d);
      } else if (m.t === 'close') {
        dropGuest(m.id);
      }
    };
    N.ws.onclose = function () {
      N.open = false;
      /* the socket sometimes closes and reopens while the room keeps working, so do
         not shout about it: wait a moment and only warn if we are really offline */
      try { N.wsClosedAt = Date.now(); } catch (e) {}
      setTimeout(function () {
        try {
          if (N.role !== 'host' || N.ph === 'idle') return;
          if (N.open) return;
          if (N.ws && N.ws.readyState === 1) return;
          if (N.lastMsgAt && N.lastMsgAt > (N.wsClosedAt || 0)) return;
          /* a room that is still receiving player traffic is not offline, whatever the
             socket did for a moment */
          if (N.lastMsgAt && Date.now() - N.lastMsgAt < 30000) return;
          N.err = L('الاتصال بالسيرفر انقطع', 'Lost the server connection');
          render();
        } catch (e) {}
      }, 3000);
    };
    N.ws.onerror = function () {};
    render();
  }

  /* a note that clears itself, so nothing sits on the screen until the next round */
  function setErr(msg) {
    N.err = msg;
    var mine = msg;
    setTimeout(function () {
      try { if (N.err === mine) { N.err = ''; render(); } } catch (e) {}
    }, 6000);
  }
  function activePs() {
    return N.ps.filter(function (x) { return !x.gone; });
  }

  /* a player's device keeps one id, so a refresh is recognised as the same person even
     when the new connection arrives before the old one is reported closed */
  function guestPid() {
    var p = '';
    try { p = store('r2pid') || ''; } catch (e) {}
    if (!p) { p = 'p' + uid() + uid(); try { store('r2pid', p); } catch (e) {} }
    return p;
  }

  /* the seat changes id on a reconnect, so carry the old id over everywhere the round
     remembers a player: their role, the vote, whose turn it is, their character */
  function rekey(oldId, newId) {
    if (!oldId || !newId || oldId === newId) return;
    function mv(o) {
      try {
        if (!o || typeof o !== 'object') return;
        if (Object.prototype.hasOwnProperty.call(o, oldId)) { o[newId] = o[oldId]; try { delete o[oldId]; } catch (e) {} }
      } catch (e) {}
    }
    function sw(x) { return x === oldId ? newId : x; }
    mv(N.roleOf); mv(N.twinOf); mv(N.votes); mv(N.seen);
    if (N.impId === oldId) N.impId = newId;
    if (N.outId === oldId) N.outId = newId;
    N.order = (N.order || []).map(sw);
    if (N.tieIds) N.tieIds = N.tieIds.map(sw);
    var g = N.gw;
    if (g) {
      if (g.turn === oldId) g.turn = newId;
      if (g.winner === oldId) g.winner = newId;
      if (g.revealed === oldId) g.revealed = newId;
      if (g.pending && g.pending.asker === oldId) g.pending.asker = newId;
      mv(g.secrets); mv(g.boards); mv(g.asked);
    }
    try {
      var op = window.OOPSROOM && window.OOPSROOM.state();
      if (op && op.ids) {
        op.ids = op.ids.map(sw);
        if (op.pawns && typeof op.pawns === 'object' && !Array.isArray(op.pawns)) {
          if (Object.prototype.hasOwnProperty.call(op.pawns, oldId)) { op.pawns[newId] = op.pawns[oldId]; try { delete op.pawns[oldId]; } catch (e) {} }
        }
        window.OOPSROOM.load(op);
      }
    } catch (e) {}
    try {
      var mi = window.MILROOM && window.MILROOM.state();
      if (mi && mi.ids) {
        mi.ids = mi.ids.map(sw);
        ['scores', 'ok', 'answers'].forEach(function (k) { mv(mi[k]); });
        window.MILROOM.load(mi);
      }
    } catch (e) {}
  }

  function dropGuest(id) {
    delete N.conns[id];
    var seat = null;
    for (var i = 0; i < N.ps.length; i++) { if (N.ps[i].id === id) seat = N.ps[i]; }
    if (!seat) { bcast(); return; }
    /* a refresh closes the socket and reopens it a moment later with a new id, so the
       seat stays for a few seconds and the round keeps going; only a player who does
       not come back is removed, and only then does the room fall back to the lobby */
    seat.gone = Date.now();
    bcast();
    setTimeout(function () {
      var still = N.ps.indexOf(seat) >= 0;
      if (!still || !seat.gone) return;
      N.ps = N.ps.filter(function (x) { return x !== seat; });
      if (N.ph !== 'lobby' && N.ph !== 'reveal' && activePs().length < 3) {
        N.ph = 'lobby';
        setErr(L('لاعب خرج — رجعنا للوبي', 'A player left, back to the lobby'));
      }
      bcast();
    }, 12000);
  }

  function onHostData(id, m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'join') {
      var nm = String(m.name || '').slice(0, 20).trim();
      if (!nm) return;
      if (blockedHere(id)) { sendTo(id, { t: 'deny' }); try { delete N.conns[id]; } catch (e) {} return; }
      var pid = String(m.pid || '').slice(0, 24);
      var back = null, qi;
      /* 1) the same device: a refresh reconnects with the id it kept in the browser */
      if (pid) for (qi = 0; qi < N.ps.length; qi++) { if (N.ps[qi].pid && N.ps[qi].pid === pid) back = N.ps[qi]; }
      /* 2) an older client with no stored id: same name on a seat whose connection is dead */
      if (!back) for (qi = 0; qi < N.ps.length; qi++) {
        var cand = N.ps[qi];
        if (cand.id === 'h' || cand.name !== nm) continue;
        if (cand.gone || !N.conns[cand.id]) back = cand;
      }
      if (back) {
        var oldId = back.id;
        rekey(oldId, id);
        back.id = id; back.gone = 0; back.ready = back.ready || false; if (pid) back.pid = pid;
        /* the same device must not keep two seats */
        if (pid) N.ps = N.ps.filter(function (p) { return p === back || p.pid !== pid; });
      } else if (!N.ps.some(function (p) { return p.id === id; })) {
        N.ps.push({ id: id, name: nm, ready: false, score: 0, pid: pid });
      }
      sendTo(id, { t: 'welcome', id: id, code: N.code });
      /* hand a returning player the round that is already running */
      if (N.word && (N.ph === 'deal' || N.ph === 'ask' || N.ph === 'vote')) sendTo(id, { t: 'secret', word: N.word, imp: id === N.impId });
      bcast();
      if (N.gw && N.ph === 'gwplay') gwPush();
    } else if (m.t === 'ready') {
      N.ps.forEach(function (p) { if (p.id === id) p.ready = !!m.v; });
      bcast();
    } else if (m.t === 'seen') {
      N.seen[id] = true;
      if (N.ph === 'deal' && allSeen()) N.ph = 'ask';
      bcast();
    } else if (m.t === 'gwq') {
      gwAsk(id, m.qid);
    } else if (m.t === 'gwa') {
      gwAnswer(id, m.v);
    } else if (m.t === 'say') {
      var txt = String(m.text || '').slice(0, 40);
      if (PRESETS.indexOf(txt) < 0) return;
      N.says.push({ from: id, text: txt });
      if (N.says.length > 5) N.says.shift();
      bcast();
    } else if (m.t === 'blk') {
      N.blk[id] = (m.ids || []).map(String).slice(0, 60);
    } else if (m.t === 'rep') {
      lobbyReport(N.code, String(m.reason || 'other').slice(0, 24));
    } else if (m.t === 'milans') {
      try {
        window.MILROOM.answer(id, m.i);
        window.MILROOM.tick();
        bcast();
      } catch (e) {}
    } else if (m.t === 'odraw') {
      try {
        var st0 = window.OOPSROOM.state();
        if (st0 && st0.ids[st0.turn] === id) { window.OOPSROOM.draw(); bcast(); }
      } catch (e) {}
    } else if (m.t === 'opick') {
      try {
        var st1 = window.OOPSROOM.state();
        if (st1 && st1.ids[st1.turn] === id) { window.OOPSROOM.pick(m.i); bcast(); }
      } catch (e) {}
    } else if (m.t === 'gwguess') {
      gwGuess(id, m.idx);
    } else if (m.t === 'vote') {
      if (N.ph !== 'vote') return;
      N.votes[id] = m.target;
      tally();
    }
  }

  function allSeen() { return N.ps.every(function (p) { return N.seen[p.id]; }); }
  function allVoted() { return N.ps.every(function (p) { return N.votes[p.id]; }); }
  function sendTo(id, msg) { try { if (N.conns[id]) N.conns[id].send(msg); } catch (e) {} }

  function modes() {
    try { if (typeof OLGM !== 'undefined' && OLGM && OLGM.length) return OLGM; } catch (e) {}
    return [['imp', '\ud83d\udd75\ufe0f \u0627\u0644\u0625\u0645\u0628\u0648\u0633\u062a\u0631'], ['gw', '\ud83c\udfad \u062e\u0645\u0651\u0646 \u0627\u0644\u0634\u062e\u0635\u064a\u0629'], ['oops', '\ud83c\udccf Oops!'], ['mil', '\ud83d\udcb0 \u0627\u0644\u0645\u0644\u064a\u0648\u0646']];
  }
  function modeLabel(k) { var out = k; modes().forEach(function (x) { if (x[0] === k) out = x[1]; }); return out; }
  function cats() {
    try { if (typeof WORDS === 'object' && WORDS) return [MIX].concat(Object.keys(WORDS)); } catch (e) {}
    return ['\u0645\u064a\u0643\u0633'];
  }


  // coloured mode icons drawn inline so they never fall back to a flat glyph
  function modeIcon(k) {
    var S = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="vertical-align:-4px;margin-inline-end:6px">';
    if (k === 'imp') {
      return S + '<path d="M4 9c0-3.3 3.6-6 8-6s8 2.7 8 6v3H4z" fill="#1F2A5A"/>' +
        '<rect x="4" y="11" width="16" height="3" rx="1.2" fill="#D8432B"/>' +
        '<circle cx="12" cy="17" r="5" fill="#F1C9A0"/>' +
        '<circle cx="10" cy="16.5" r="1" fill="#1F2A5A"/><circle cx="14" cy="16.5" r="1" fill="#1F2A5A"/>' +
        '<path d="M10.4 19.2c1 .7 2.2.7 3.2 0" stroke="#9B5B43" stroke-width="1" fill="none" stroke-linecap="round"/></svg>';
    }
    if (k === 'gw') {
      return S + '<circle cx="10" cy="9" r="4.6" fill="#F1C9A0"/>' +
        '<path d="M5.6 9.4c0-2.6 2-4.4 4.4-4.4s4.4 1.8 4.4 4.4" fill="none" stroke="#5A3720" stroke-width="1.6"/>' +
        '<path d="M3 20c0-3.4 3.1-5.4 7-5.4s7 2 7 5.4z" fill="#2F6FDE"/>' +
        '<circle cx="17.4" cy="10.4" r="3.4" fill="none" stroke="#F4C542" stroke-width="2"/>' +
        '<path d="M19.8 12.8l2.4 2.4" stroke="#F4C542" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    if (k === 'oops') {
      return S + '<rect x="6" y="4" width="11" height="16" rx="2" fill="#fff" stroke="#2D3562" stroke-width="1.2" transform="rotate(-10 11.5 12)"/>' +
        '<rect x="8" y="3.4" width="11" height="16" rx="2" fill="#2F6FDE" stroke="#1A4E9B" stroke-width="1.2"/>' +
        '<path d="M13.5 8.4l1.4 2.6 2.6.4-1.9 1.9.5 2.7-2.6-1.4-2.6 1.4.5-2.7-1.9-1.9 2.6-.4z" fill="#F4C542"/></svg>';
    }
    // millionaire: coloured money bag
    return S + '<path d="M9.4 5.6h5.2l1.1 2.2H8.3z" fill="#8A5A18"/>' +
      '<path d="M8.6 7.6h6.8c3 2 5 5 5 8.2 0 2.8-2.6 4.6-8.4 4.6S3.6 18.6 3.6 15.8c0-3.2 2-6.2 5-8.2z" fill="#F4C542"/>' +
      '<path d="M8.6 7.6h6.8c3 2 5 5 5 8.2 0 2.8-2.6 4.6-8.4 4.6" fill="none" stroke="#C99A1B" stroke-width="1"/>' +
      '<path d="M12 10.6v8.2M13.9 12.4c-.6-.6-1.3-.9-2-.9-1.1 0-1.9.6-1.9 1.5 0 2 4 1 4 3 0 .9-.9 1.6-2.1 1.6-.8 0-1.6-.3-2.2-.9" stroke="#7A4A18" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>';
  }
  function modeLabelClean(k) { return String(modeLabel(k)).replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, ''); }

  function pub() {
    return {
      ph: N.ph, code: N.code, round: N.round, game: N.game, cat: N.cat, diff: !!N.diff,
      roles: N.roles, roleOf: (N.ph === 'reveal' ? N.roleOf : {}),
      op: (N.ph === 'oopsplay' && window.OOPSROOM) ? window.OOPSROOM.state() : null,
      mil: (N.ph === 'milplay' && window.MILROOM) ? window.MILROOM.state() : null,
      ps: N.ps.map(function (p) { return { id: p.id, name: p.name, ready: !!p.ready, score: p.score || 0 }; }),
      order: N.order, votes: N.votes,
      seenCount: Object.keys(N.seen).filter(function (k) { return N.seen[k]; }).length,
      impId: N.ph === 'reveal' ? N.impId : '',
      word: N.ph === 'reveal' ? N.word : '',
      tied: !!N.tied, tieIds: N.tieIds || null, revoted: !!N.revoted,
      pb: N.pub.on ? { name: N.pub.name, until: N.pub.until } : null,
      says: N.says.slice(-5)
    };
  }
  function bcast() {
    var s = pub();
    for (var id in N.conns) sendTo(id, { t: 'state', s: s });
    render();
  }

  function tally() {
    var counts = {};
    for (var k in N.votes) { var t = N.votes[k]; counts[t] = (counts[t] || 0) + 1; }
    if (!allVoted()) return bcast();
    var max = 0, top = [];
    for (var p in counts) { if (counts[p] > max) { max = counts[p]; top = [p]; } else if (counts[p] === max) top.push(p); }
    /* a tied vote sends the tied players to one re-vote; a second tie leaves nobody
       out and the imposter survives (his call, Dec 2) */
    if (top.length > 1 && !N.revoted) {
      N.revoted = true;
      N.tied = true;
      N.tieIds = top.slice();
      N.votes = {};
      N.ph = 'vote';
      bcast();
      return;
    }
    N.ph = 'reveal';
    var tied = top.length > 1;
    var caught = top.length === 1 && top[0] === N.impId;
    var outId = top.length === 1 ? top[0] : null;
    var jokerOut = !!(outId && N.roleOf && N.roleOf[outId] === 'joker');
    N.tied = tied;
    N.jokerOut = jokerOut;
    N.outId = outId;
    N.ps.forEach(function (pl) {
      var r = (N.roleOf && N.roleOf[pl.id]) || 'crew';
      if (tied) { if (r === 'imp') pl.score = (pl.score || 0) + 3; }
      else if (jokerOut) { if (r === 'joker') pl.score = (pl.score || 0) + 3; }
      else if (caught) { if (r !== 'imp') pl.score = (pl.score || 0) + 1; }
      else if (r === 'imp') pl.score = (pl.score || 0) + 3;
    });
    N.caught = caught;
    bcast();
  }


  /* ---------------- Guess Who over the room ---------------- */
  function gwChars() { try { return GWR; } catch (e) { return []; } }
  function gwQs() { try { return GWQ; } catch (e) { return []; } }
  function gwStartRound() {
    var ps = N.ps.map(function (p) { return p.id; });
    if (activePs().length !== 2) { N.err = L('خمّن الشخصية محتاجة لاعبين بس', 'Guess Who needs exactly 2 players'); return bcast(); }
    var pool = gwChars().map(function (_, i) { return i; });
    try { pool = shuf(pool); } catch (e) {}
    var g = { turn: ps[0], secrets: {}, boards: {}, asked: {}, pending: null, winner: null, over: false, revealed: null };
    ps.forEach(function (id) { g.boards[id] = []; g.asked[id] = []; });
    g.secrets[ps[0]] = pool[0];
    g.secrets[ps[1]] = pool[1];
    N.gw = g;
    N.ph = 'gwplay';
    N.err = '';
    gwPush();
  }
  function gwOther(id) { var ids = N.ps.map(function (p) { return p.id; }); return ids[0] === id ? ids[1] : ids[0]; }
  function gwPush() {
    if (!N.gw) return;
    N.ps.forEach(function (p) {
      var view = {
        you: p.id,
        turn: N.gw.turn,
        secret: N.gw.secrets[p.id],
        board: N.gw.boards[p.id] || [],
        asked: N.gw.asked[p.id] || [],
        pending: N.gw.pending,
        over: !!N.gw.over,
        winner: N.gw.winner || null,
        oppSecret: N.gw.over ? N.gw.secrets[gwOther(p.id)] : null,
        names: N.ps.map(function (x) { return { id: x.id, name: x.name }; })
      };
      if (p.id === 'h') { N.gwv = view; render(); }
      else sendTo(p.id, { t: 'gwstate', s: view });
    });
    render();
  }
  function gwAsk(asker, qid) {
    if (!N.gw || N.gw.over || N.gw.turn !== asker) return;
    if ((N.gw.asked[asker] || []).indexOf(qid) >= 0) return;
    N.gw.pending = { qid: qid, asker: asker };
    gwPush();
  }
  function gwAnswer(answerer, v) {
    var g = N.gw;
    if (!g || !g.pending || g.over) return;
    var qid = g.pending.qid, asker = g.pending.asker;
    if (gwOther(asker) !== answerer) return;
    var q = gwQs()[qid];
    var chars = gwChars();
    var board = g.boards[asker] || [];
    for (var i = 0; i < chars.length; i++) {
      if (board.indexOf(i) >= 0) continue;
      var matches = false;
      try { matches = !!q[2](chars[i]); } catch (e) { matches = false; }
      if (matches !== !!v) board.push(i);
    }
    g.boards[asker] = board;
    g.asked[asker].push(qid);
    g.pending = null;
    g.turn = gwOther(asker);
    gwPush();
  }
  function gwGuess(guesser, idx) {
    var g = N.gw;
    if (!g || g.over || g.turn !== guesser) return;
    var opp = gwOther(guesser);
    var ok = g.secrets[opp] === idx;
    g.over = true;
    g.winner = ok ? guesser : opp;
    g.revealed = { guess: idx, correct: ok };
    gwPush();
    try { if (ok) JZ.play('sparkle'); else JZ.play('roundend'); } catch (e) {}
  }

  function secretFor(id) {
    var w = (id === N.impId && N.oddWord) ? N.oddWord : N.word;
    var role = (N.roleOf && N.roleOf[id]) || 'crew';
    var tw = (N.twinOf && N.twinOf[id]) ? nameOf(N.twinOf[id]) : '';
    return { t: 'secret', word: w, imp: id === N.impId, role: role, twin: tw };
  }
  function hostStart() {
    if (N.ph !== 'lobby' && N.ph !== 'reveal') return;
    if (N.game === 'gw') { return gwStartRound(); }
    if (N.game === 'mil') {
      if (activePs().length < 1) { N.err = L('محتاج لاعب على الأقل', 'Needs at least one player'); return bcast(); }
      try { window.MILROOM.start(N.ps.map(function (p) { return p.id; }), 5); } catch (e) { N.err = L('مش قادر أبدأ المليون', 'Could not start Millionaire'); return bcast(); }
      N.ph = 'milplay'; N.err = '';
      startMilTick();
      return bcast();
    }
    if (N.game === 'oops') {
      if (activePs().length < 2) { N.err = L('Oops! محتاج لاعبين على الأقل', 'Oops! needs at least 2 players'); return bcast(); }
      try { window.OOPSROOM.start(N.ps.map(function (p) { return p.id; })); } catch (e) { N.err = L('مش قادر أبدأ Oops!', 'Could not start Oops!'); return bcast(); }
      N.ph = 'oopsplay'; N.err = '';
      return bcast();
    }
    if (N.game !== 'imp') { N.err = L('المود ده لسه مش متوصل في المعاينة — اختار الإمبوستر، خمّن الشخصية أو Oops!', 'This mode is not wired into the preview yet - pick the imposter, Guess Who or Oops!'); return bcast(); }
    if (activePs().length < 3) { N.err = L('محتاج 3 لاعبين على الأقل', 'Needs at least 3 players'); return bcast(); }
    if (N.roles && N.roles.joker && activePs().length < 4) { N.err = L('الجوكر محتاج 4 لاعبين على الأقل', 'The Joker needs at least 4 players'); return bcast(); }
    if (N.roles && N.roles.twin && activePs().length < 6) { N.err = L('التوأم محتاج 6 لاعبين على الأقل', 'Twins need at least 6 players'); return bcast(); }
    var cat = N.cat, pool;
    try { if (cat === MIX) cat = (typeof pick === 'function') ? pick(Object.keys(WORDS)) : 'حيوانات'; } catch (e) { cat = 'حيوانات'; }
    try { pool = shuf(WORDS[cat]); } catch (e) { pool = ['أسد', 'فيل', 'قطة']; }
    N.word = pool[0];
    N.oddWord = (N.diff && pool.length > 1) ? pool[1] : '';
    N.round = (N.round || 0) + 1;
    var ids = N.ps.map(function (p) { return p.id; });
    N.impId = ids[Math.floor(Math.random() * ids.length)];
    try { N.order = shuf(ids); } catch (e) { N.order = ids.slice(); }
    N.votes = {}; N.seen = {}; N.caught = null; N.tied = false; N.err = '';
    N.tieIds = null; N.revoted = false;
    N.ph = 'deal';
    N.roleOf = {}; N.twinOf = {};
    ids.forEach(function (x) { N.roleOf[x] = 'crew'; });
    N.roleOf[N.impId] = 'imp';
    var others = ids.filter(function (x) { return x !== N.impId; });
    try { others = shuf(others); } catch (e) {}
    var rest = others.slice();
    if (N.roles && N.roles.joker && rest.length >= 1) { N.roleOf[rest[0]] = 'joker'; rest = rest.slice(1); }
    if (N.roles && N.roles.twin && rest.length >= 2) {
      N.roleOf[rest[0]] = 'twin'; N.roleOf[rest[1]] = 'twin';
      N.twinOf[rest[0]] = rest[1]; N.twinOf[rest[1]] = rest[0];
    }
    N.mySecret = secretFor('h');
    N.mySeen = false;
    for (var id in N.conns) sendTo(id, secretFor(id));
    bcast();
  }

  /* ------------------------------------------------------------ guest network */
  function guestJoin(code, name) {
    N.role = 'guest'; N.code = String(code).toUpperCase(); N.me.name = name; N.err = '';
    N.me.id = 'g' + uid();
    N.me.pid = guestPid();
    try { N.ws = new WebSocket(RELAY + '/room/' + N.code + '?role=join&id=' + encodeURIComponent(N.me.id)); } catch (e) { N.err = L('مش قادر أتصل', 'Could not connect'); return render(); }
    var joined = false;
    N.ws.onopen = function () {
      N.open = true;
      try { N.ws.send(JSON.stringify({ t: 'join', name: name, pid: N.me.pid })); } catch (e) {}
      N.hk = setInterval(function () { try { if (N.ws.readyState === 1) N.ws.send('{"t":"ping"}'); } catch (e) {} }, 25000);
    };
    N.ws.onmessage = function (ev) {
      var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m) return;
      var d = (m.t === 'm' && m.d) ? m.d : m;
      if (d.t === 'welcome') { joined = true; N.me.id = d.id; N.err = ''; render(); }
      else if (d.t === 'state') { joined = true; applyState(d.s); }
      else if (d.t === 'secret') { N.mySecret = { word: d.word, imp: !!d.imp }; render(); }
      else if (d.t === 'gwstate') { N.gwv = d.s; N.ph = 'gwplay'; render(); }
      else if (d.t === 'said') { N.says.push({ from: d.from, text: d.text }); if (N.says.length > 5) N.says.shift(); render(); }
      else if (d.t === 'deny') { N.err = L('مش مسموح تدخل الغرفة دي', 'You cannot join this room'); try { N.ws.close(); } catch (e) {} render(); }
    };
    N.ws.onclose = function () {
      N.open = false;
      if (!joined) N.err = L('الغرفة مش موجودة — اتأكد من الكود', 'Room not found, check the code');
      else if (N.ph !== 'idle') N.err = L('الاتصال انقطع', 'Connection lost');
      render();
    };
    N.ws.onerror = function () {};
    /* if the room never answers, ask again instead of sitting on the connecting screen */
    N.tries = (N.tries || 0) + 1;
    var tries = N.tries;
    setTimeout(function () {
      try {
        if (joined || N.role !== 'guest') return;
        if (tries < 4) {
          try { N.ws.onclose = null; N.ws.onerror = null; if (N.hk) clearInterval(N.hk); N.ws.close(); } catch (e) {}
          guestJoin(N.code, N.me.name);
          return;
        }
        N.err = L('مش قادر أوصل للغرفة', 'Cannot reach the room');
        render();
      } catch (e) {}
    }, 2500);
    render();
  }

  function applyState(s) {
    if (!s) return;
    var prev = N.ph;
    N.ph = s.ph; N.code = s.code; N.round = s.round; N.game = s.game || 'imp'; N.cat = s.cat || 'ميكس'; N.diff = !!s.diff;
    if (s.roles && typeof s.roles === 'object') N.roles = { joker: !!s.roles.joker, twin: !!s.roles.twin };
    if (s.roleOf) N.roleOf = s.roleOf;
    if (s.op && window.OOPSROOM) { try { window.OOPSROOM.load(s.op); } catch (e) {} }
    if (s.mil && window.MILROOM) { try { window.MILROOM.load(s.mil); } catch (e) {} }
    N.ps = s.ps || []; N.order = s.order || []; N.votes = s.votes || {};
    N.impId = s.impId || ''; N.word = s.word || '';
    N.seenCount = s.seenCount || 0; N.tied = !!s.tied;
    N.tieIds = s.tieIds || null; N.revoted = !!s.revoted;
    N.pub = s.pb ? { on: true, name: s.pb.name || '', until: s.pb.until || 0 } : { on: false, name: '', until: 0 };
    N.says = s.says || [];
    if (prev !== 'deal' && N.ph === 'deal') N.mySeen = false;
    if (N.ph !== 'deal') N.mySecret = N.mySecret;
    render();
  }

  function guestSend(msg) { try { if (N.ws && N.ws.readyState === 1) N.ws.send(JSON.stringify(msg)); } catch (e) {} }

  /* ------------------------------------------------------------ rendering */
  function r2box() {
    try {
      var p = document.getElementById('app');
      while (p && p !== document.body) {
        var st = getComputedStyle(p).overflowY;
        if ((st === 'auto' || st === 'scroll') && p.scrollHeight > p.clientHeight) return p;
        p = p.parentElement;
      }
    } catch (e) {}
    return document.scrollingElement || document.documentElement;
  }
  function render() {
    var bx = null, keepY = 0, keepW = 0;
    try { bx = r2box(); keepY = bx ? bx.scrollTop : 0; keepW = window.scrollY || 0; } catch (e) {}
    try { renderBody(); } finally {
      try { if (bx && keepY) bx.scrollTop = keepY; } catch (e) {}
      try { if (keepW) window.scrollTo(0, keepW); } catch (e) {}
    }
  }
  function renderBody() {
    try {
      if (N.role === 'guest' && (!N.ps.length || (N.err && N.ph === 'idle'))) return viewWait();
      if (N.ph === 'lobby') return viewLobby();
      if (N.ph === 'deal') return viewDeal();
      if (N.ph === 'ask') return viewAsk();
      if (N.ph === 'vote') return viewVote();
      if (N.ph === 'reveal') return viewReveal();
      if (N.ph === 'gwplay') return viewGw();
      if (N.ph === 'oopsplay') return viewOops();
      if (N.ph === 'milplay') return viewMil();
      if (N.role === 'host') return viewLobby();
    } catch (e) {}
  }

  function head() {
    var pub = !!(N.pub && N.pub.on);
    var icon = pub ? '🌍 ' : '🔒 ';
    var label = pub ? L('غرفة عامة', 'Public room') : L('غرفة خاصة', 'Private room');
    return '<div class="mpill" style="margin-bottom:2px">' + icon + label + ' · <b dir="ltr">' + esc2(N.code || '·····') + '</b></div>';
  }
  function nameOf(id) { var p = N.ps.filter(function (x) { return x.id === id; })[0]; return p ? p.name : '?'; }

  function playerRows() {
    return N.ps.map(function (p) {
      var me = p.id === N.me.id;
      return '<div class="row" style="font-size:15px"><b>' + (p.ready ? '🟢' : '⚪') + ' ' + esc2(p.name) + (me ? ' (' + L('أنت', 'you') + ')' : '') + '</b>' +
        '<span style="color:var(--mute)">' + (p.score || 0) + ' ★</span></div>';
    }).join('');
  }

  function rolesOn() { return !!(N.roles && (N.roles.joker || N.roles.twin)); }
  function rolesSummary() {
    var a = [];
    if (N.roles && N.roles.joker) a.push(L('الجوكر', 'Joker'));
    if (N.roles && N.roles.twin) a.push(L('التوأم', 'Twin'));
    return a.length ? a.join(' + ') : L('مفيش', 'none');
  }
  function rolesMenu() {
    var n = N.ps.length;
    var need = [];
    if (N.roles && N.roles.joker && n < 4) need.push(L('الجوكر محتاج 4 لاعبين', 'Joker needs 4 players'));
    if (N.roles && N.roles.twin && n < 6) need.push(L('التوأم محتاج 6 لاعبين', 'Twins need 6 players'));
    return '<div class="r2panel">' +
      '<div class="h">' + L('الأدوار اللي هتتوزّع في الجولة', 'Roles dealt this round') + '</div>' +
      '<div class="wrap r2set">' +
        '<button class="r2chip ' + (N.roles.joker ? 'on' : '') + '" onclick="r2role(\'joker\')"><span class="ic">🃏</span><span class="tx">' + L('الجوكر', 'Joker') + '</span></button>' +
        '<button class="r2chip ' + (N.roles.twin ? 'on' : '') + '" onclick="r2role(\'twin\')"><span class="ic">👯</span><span class="tx">' + L('التوأم', 'Twin') + '</span></button>' +
        '<button class="r2chip ' + ((N.roles.joker && N.roles.twin) ? 'on' : '') + '" onclick="r2rolesAll()"><span class="ic">✨</span><span class="tx">' + L('كلهم', 'All') + '</span></button>' +
      '</div>' +
      (need.length ? '<div class="h" style="color:var(--red)">' + need.join(' · ') + ' — ' + L('عندك ' + n, 'you have ' + n) + '</div>' : '') +
      '<div class="h">' + L('الجوكر بيحب يتصوّت عليه، والتوأم بيكسبوا مع الشلة.', 'The Joker wants to be voted out, the Twins win with the crew.') + '</div>' +
      '<div class="wrap r2set"><button class="r2chip" onclick="r2rolesOpen()"><span class="ic">✔</span><span class="tx">' + L('تم', 'Done') + '</span></button></div>' +
      '</div>';
  }
  function pubBox() {
    var isHost = N.role === 'host';
    var on = !!N.pub.on;
    var out = '<div class="wrap r2set">' +
      (isHost ? '<button class="r2chip ' + (on ? 'on' : '') + '" onclick="r2pubToggle()">' +
        '<span class="ic">🌍</span><span class="tx">' + L('غرفة عامة', 'Public room') + '</span>' +
        '<b class="st">' + (on ? L('مفتوحة', 'Open') : L('مقفولة', 'Private')) + '</b></button>' : '') + '</div>';
    if (!on) return out;
    var mins = Math.max(0, Math.round((N.pub.until - Date.now()) / 60000));
    out += '<p class="m s">' + L('غرفة عامة', 'Public room') + ': ' + esc2(N.pub.name) + ' · ' +
      L('بتقفل بعد', 'closes in') + ' ' + mins + ' ' + L('دقيقة', 'min') + '</p>';
    out += '<div class="wrap">' + PRESETS.slice(0, 6).map(function (p2) {
      return '<button class="chip2" onclick="r2pubSay(\'' + p2 + '\')">' + p2 + '</button>';
    }).join('') + '</div>';
    if (N.says && N.says.length) {
      out += '<div class="wrap">' + N.says.map(function (m) {
        var who = (m.from === 'h') ? L('الهوست', 'Host') : (nameOf(m.from) || '');
        return '<span class="chip2">' + esc2(who) + ': ' + esc2(m.text) + '</span>';
      }).join('') + '</div>';
    }
    out += '<div class="wrap">' +
      [['bad', '🚩 لغة وحشة'], ['bully', '🚩 تنمر'], ['cheat', '🚩 غش'], ['other', '🚩 تاني']].map(function (r) {
        return '<button class="chip2" onclick="r2pubRep(\'' + r[0] + '\')">' + r[1] + '</button>';
      }).join('') + '</div>';
    var others = N.ps.filter(function (p3) { return p3.id !== N.me.id; });
    if (others.length) {
      out += '<div class="wrap">' + others.map(function (p4) {
        return '<button class="chip2" onclick="r2pubBlock(\'' + p4.id + '\')">🚫 ' + esc2(p4.name) + '</button>';
      }).join('') + '</div>';
    }
    return out;
  }

  function viewLobby() {
    var isHost = N.role === 'host';
    var mine = N.ps.filter(function (p) { return p.id === N.me.id; })[0] || {};
    var readyCount = N.ps.filter(function (p) { return p.ready; }).length;
    V(head() +
      '<p class="m">' + L('ابعت الكود لصحابك', 'Send the code to your friends') + '</p>' +
      '<h1 class="big" dir="ltr" style="letter-spacing:6px">' + esc2(N.code || '·····') + '</h1>' +
      '<div class="wrap">' +
      '<button class="b g" onclick="r2share()">📲 ' + L('ابعت اللينك', 'Share link') + '</button>' +
      '<button class="b" onclick="r2copy()">📋 ' + L('نسخ الكود', 'Copy code') + '</button>' +
      (isHost ? '' : '<button class="b ' + (mine.ready ? '' : 'bl') + '" onclick="r2ready()">' + (mine.ready ? L('جاهز ✔', 'Ready ✔') : L('أنا جاهز', 'I am ready')) + '</button>') +
      '</div>' +
      '<p class="m">' + L('اللعبة', 'Game') + '</p>' +
      (isHost
        ? '<div class="wrap">' + modes().map(function (m) {
            return '<button class="chip2 ' + (N.game === m[0] ? 'on' : '') + '" onclick="r2game(\'' + m[0] + '\')">' + modeIcon(m[0]) + modeLabelClean(m[0]) + '</button>';
          }).join('') + '</div>'
        : '<p style="font-weight:800">' + modeIcon(N.game) + modeLabelClean(N.game) + '</p>') +
      (isHost
        ? '<div class="wrap">' + cats().map(function (c) {
            return '<button class="chip2 ' + (N.cat === c ? 'on' : '') + '" onclick="r2cat(\'' + c + '\')">' + c + '</button>';
          }).join('') + '</div>' +
          '<div class="wrap r2set">' +
            '<button class="r2chip ' + (N.diff ? 'on' : '') + '" onclick="r2diff(' + (N.diff ? 'false' : 'true') + ')">' +
              '<span class="ic">🔀</span><span class="tx">' + L('الامبوستر ياخد كلمة مختلفة', 'Imposter gets a different word') + '</span>' +
              '<b class="st">' + (N.diff ? L('شغال', 'On') : L('مقفول', 'Off')) + '</b></button>' +
            '<button class="r2chip ' + (rolesOn() ? 'on' : '') + '" onclick="r2rolesOpen()">' +
              '<span class="ic">🎭</span><span class="tx">' + L('الأدوار', 'Roles') + '</span>' +
              '<b class="st">' + rolesSummary() + '</b></button>' +
          '</div>' +
          (N.roleMenu ? rolesMenu() : '') +
          '<p class="m s">' + (N.diff ? L('الامبوستر بيشوف كلمة تانية قريبة', 'The imposter sees a different, close word') : L('الامبوستر بيشوف «أنت برّه»', 'The imposter sees "you are out"')) + '</p>'
        : '<p class="m">' + L('الفئة', 'Category') + ': ' + esc2(N.cat) + '</p>' +
          '<p class="m s">' + L('إعدادات الهوست', 'Host settings') + ': ' +
          (N.diff ? L('كلمة مختلفة للامبوستر', 'different word for the imposter') : L('الامبوستر من غير كلمة', 'no word for the imposter')) +
          (rolesOn() ? ' · ' + L('الأدوار', 'Roles') + ': ' + rolesSummary() : '') + '</p>') +
      '<p class="m s">' + L('جاهزين', 'Ready') + ': ' + readyCount + ' / ' + N.ps.length + '</p>' +
      pubBox() +
      playerRows() +
      (N.err ? '<p class="e">' + esc2(N.err) + '</p>' : '') +
      (isHost ? (typeof btn === 'function' ? btn(L('ابدأ', 'Start'), 'r2start()', 'bl') : '') +
        '<p class="m s">' + L('محتاج 3 لاعبين على الأقل', 'Needs at least 3 players') + '</p>'
        : '<p class="m s">' + L('مستني الهوست يبدأ', 'Waiting for the host to start') + '</p>') +
      '<button class="t" onclick="r2leave()">' + L('خروج من الغرفة', 'Leave room') + '</button>');
  }

  function viewDeal() {
    var sec = N.mySecret || {};
    var seen = !!N.mySeen;
    var role = sec.role || (sec.imp ? 'imp' : 'crew');
    var cardHtml = '', tip = '';
    if (role === 'imp') {
      cardHtml = '<div class="card r">' + L('أنت برّه 🕵️', 'You are the imposter 🕵️') + '</div>';
      tip = L('مش شايف الكلمة. اسمع الأسئلة واسأل بذكاء.', 'You do not see the word. Listen and bluff.');
    } else if (role === 'joker') {
      cardHtml = '<div class="card r">🃏 ' + L('أنت الجوكر', 'You are the Joker') + '<br><span style="font-size:22px">' + esc2(sec.word || '') + '</span></div>';
      tip = L('هدفك إن الناس تصوّت عليك — لو طلعت في التصويت، انت اللي كسبت.', 'Get yourself voted out and you win.');
    } else if (role === 'twin') {
      cardHtml = '<div class="card">👯 ' + L('أنت التوأم', 'You are a Twin') + '<br><span style="font-size:22px">' + esc2(sec.word || '') + '</span></div>';
      tip = L('شريكك: ' + (sec.twin || '?') + ' — متصوّتش عليه.', 'Your twin: ' + (sec.twin || '?') + ' - never vote for them.');
    } else {
      cardHtml = '<div class="card">' + esc2(sec.word || '') + '</div>';
    }
    var body = seen ? cardHtml
      : '<div class="card" style="font-size:22px">' + L('دوس عشان تشوف كلمتك — وحدك', 'Tap to see your word, alone') + '</div>';
    V(head() +
      '<p class="m">' + L('الجولة', 'Round') + ' ' + N.round + ' · ' + L('شافوا كلمتهم', 'Seen') + ': ' + (N.seenCount || 0) + ' / ' + N.ps.length + '</p>' +
      body +
      (seen && tip ? '<p class="m s" style="max-width:340px">' + tip + '</p>' : '') +
      (!seen ? '<button class="b bl" onclick="r2reveal()">' + L('اعرض كلمتي', 'Show my word') + '</button>'
        : '<button class="b" onclick="r2seen()">' + L('شفتها ✔', 'Seen it ✔') + '</button>') +
      '<p class="m s">' + L('متبصش على موبايل حد تاني', 'Do not look at anyone else\'s phone') + '</p>');
  }

  function viewAsk() {
    var o = N.order || [];
    var lines = o.map(function (id, i) {
      return '<div class="row" style="font-size:15px"><b>' + esc2(nameOf(id)) + '</b><span style="color:var(--mute)">→ ' + esc2(nameOf(o[(i + 1) % o.length])) + '</span></div>';
    }).join('');
    V(head() + '<h2>' + L('اسألوا بالترتيب', 'Ask in this order') + '</h2>' + lines +
      (N.role === 'host'
        ? (typeof btn === 'function' ? btn(L('نبدأ التصويت', 'Start voting'), 'r2vote()', 'bl') : '')
        : '<p class="m s">' + L('مستني الهوست يبدأ التصويت', 'Waiting for the host') + '</p>'));
  }

  function viewVote() {
    var mine = N.votes[N.me.id];
    var rows = N.ps.filter(function (p) { return p.id !== N.me.id; }).map(function (p) {
      var n = 0; for (var k in N.votes) if (N.votes[k] === p.id) n++;
      return '<div class="row" style="font-size:15px"><b>' + esc2(p.name) + '</b><span style="color:var(--mute)">' + (n ? n + ' ' + L('صوت', 'votes') : '') + '</span></div>';
    }).join('');
    var cands = N.ps.filter(function (p) { return p.id !== N.me.id && (!N.tieIds || N.tieIds.indexOf(p.id) >= 0); });
    var picks = cands.map(function (p) {
      return '<button class="b ' + (mine === p.id ? 'bl' : '') + '" onclick="r2pick(\'' + p.id + '\')">' + esc2(p.name) + '</button>';
    }).join('');
    V(head() +
      (N.tieIds ? '<p class="m">' + L('تعادل! إعادة تصويت بين المتعادلين بس', 'A tie! Re-vote between the tied players only.') + '</p>' : '') +
      '<p class="m">' + L('صوّت', 'Vote') + ' · ' + Object.keys(N.votes).length + ' / ' + N.ps.length + '</p>' +
      '<h2 style="color:var(--red)">' + L('شاكك في مين؟', 'Who do you suspect?') + '</h2>' +
      '<div class="wrap">' + picks + '</div>' +
      (mine ? '<p class="m s">' + L('صوتك اتسجل ✔', 'Your vote is in ✔') + '</p>' : '') + rows);
  }


  var milT = null;
  function startMilTick() {
    try { if (milT) clearInterval(milT); } catch (e) {}
    milT = setInterval(function () {
      try {
        if (N.role !== 'host' || N.ph !== 'milplay') { clearInterval(milT); milT = null; return; }
        if (window.MILROOM.tick()) bcast();
        else render();
      } catch (e) {}
    }, 700);
  }
  function viewMil() {
    var st = null;
    try { st = window.MILROOM.state(); } catch (e) {}
    if (!st) return viewLobby();
    var me = (N.role === 'host') ? 'h' : N.id;
    if (st.phase !== 'over' && st.ids && st.ids.indexOf(me) < 0) {
      V('<div class="h">💰 ' + L('المليون بدأت من غيرك', 'Millionaire already started') + '</div>' +
        '<p class="m s">' + L('استنى الجولة الجاية، أو اطلع وارجع تاني.', 'Wait for the next round, or leave and come back.') + '</p>' +
        '<button class="t" onclick="r2leave()">' + L('خروج من الغرفة', 'Leave room') + '</button>');
      return;
    }
    V(window.MILROOM.view() + '<button class="t" onclick="r2leave()">' + L('خروج من الغرفة', 'Leave room') + '</button>');
  }
  function r2mAns(i) {
    if (N.role === 'host') {
      try { window.MILROOM.answer('h', i); if (window.MILROOM.tick()) { } } catch (e) {}
      bcast();
    } else guestSend({ t: 'milans', i: i });
  }
  function r2mNext() {
    if (N.role !== 'host') return;
    try { window.MILROOM.next(); } catch (e) {}
    bcast();
  }
  function viewOops() {
    var st = null;
    try { st = window.OOPSROOM.state(); } catch (e) {}
    if (!st) return viewLobby();
    var curId = st.ids[st.turn];
    var meId = N.role === 'host' ? 'h' : N.me.id;
    var myTurn = !!meId && curId === meId;
    var drawBtn = (st.phase === 'draw' && myTurn && !st.winner)
      ? '<div class="wrap r2set"><button class="r2chip on" onclick="r2oDraw()"><span class="ic">\uD83C\uDCA0</span><span class="tx">' + L('اسحب كارت', 'Draw a card') + '</span></button></div>'
      : '';
    V(window.OOPSROOM.view() + drawBtn +
      '<button class="t" onclick="r2leave()">' + L('خروج من الغرفة', 'Leave room') + '</button>');
    try { if (window.OOPSROOM.place) window.OOPSROOM.place(); } catch (e) {}
  }
  function r2oDraw() {
    if (N.role === 'host') { try { window.OOPSROOM.draw(); } catch (e) {} bcast(); }
    else guestSend({ t: 'odraw' });
  }
  function r2oPick(i) {
    if (N.role === 'host') { try { window.OOPSROOM.pick(i); } catch (e) {} bcast(); }
    else guestSend({ t: 'opick', i: i });
  }
  function viewGw() {
    var v = N.gwv;
    if (!v) return;
    var chars = gwChars(), qs = gwQs();
    var me = v.you, myTurn = v.turn === me && !v.over;
    var oppName = '';
    (v.names || []).forEach(function (n) { if (n.id !== me) oppName = n.name; });
    var mine = chars[v.secret] ? chars[v.secret].n : '';
    var head = '<div class="mpill" style="margin-bottom:2px">🎭 ' + L('خمّن الشخصية', 'Guess Who') + ' · <b dir="ltr">' + esc2(N.code) + '</b></div>';
    var who = '<p class="m">' + L('شخصيتك', 'Your character') + ': <b>' + esc2(mine) + '</b></p>';

    if (v.over) {
      var won = v.winner === me;
      var oppChar = v.oppSecret !== null && chars[v.oppSecret] ? chars[v.oppSecret].n : '';
      V(head + '<h1 style="color:var(--' + (won ? 'green' : 'red') + ')">' + (won ? L('كسبت! 🏆', 'You win! 🏆') : L('خسرت', 'You lost')) + '</h1>' +
        '<p class="m">' + L('شخصية الخصم كانت', 'The other character was') + ': <b>' + esc2(oppChar) + '</b></p>' +
        (N.role === 'host' ? (typeof btn === 'function' ? btn(L('جولة جديدة', 'New round'), 'r2start()', 'bl') : '') : '<p class="m s">' + L('مستني الهوست', 'Waiting for the host') + '</p>'));
      return;
    }

    var body = '';
    if (v.pending && v.pending.asker !== me) {
      var q = qs[v.pending.qid];
      body = '<h2>' + esc2(oppName) + ' ' + L('بيسأل', 'asks') + '</h2>' +
        '<div class="qcard" style="font-size:20px">' + esc2(q ? q[1] : '') + '</div>' +
        '<div class="wrap">' +
        '<button class="b g" onclick="r2gwAnswer(true)">' + L('نعم', 'Yes') + '</button>' +
        '<button class="b" onclick="r2gwAnswer(false)">' + L('لا', 'No') + '</button></div>';
    } else if (v.pending && v.pending.asker === me) {
      body = '<p class="m">' + L('مستني رد', 'Waiting for the answer to') + ': <b>' + esc2(qs[v.pending.qid] ? qs[v.pending.qid][1] : '') + '</b></p>';
    } else if (myTurn) {
      var asked = v.asked || [];
      var chips = qs.map(function (q, i) {
        if (asked.indexOf(i) >= 0) return '';
        return '<button class="chip2" style="font-size:14px" onclick="r2gwAsk(' + i + ')">' + esc2(q[1]) + '</button>';
      }).join('');
      body = '<h2>' + L('دورك — اسأل سؤال', 'Your turn - ask a question') + '</h2>' +
        '<div class="wrap" style="max-height:38vh;overflow:auto">' + chips + '</div>';
    } else {
      body = '<p class="m">' + L('دور', 'Turn') + ': ' + esc2(oppName) + ' — ' + L('مستني', 'waiting') + '</p>';
    }

    var board = v.board || [];
    var left = chars.map(function (c, i) { return board.indexOf(i) >= 0 ? '' : '<button class="chip2" style="font-size:13px;padding:6px 10px" onclick="r2gwGuess(' + i + ')">' + esc2(c.n) + '</button>'; }).join('');
    V(head + who + body +
      '<p class="m s">' + L('الوجوه اللي فاضلة عندك', 'Faces you still have') + ': ' + (chars.length - board.length) + '</p>' +
      '<div class="wrap" style="max-height:26vh;overflow:auto">' + left + '</div>' +
      '<p class="m s">' + L('دوس على شخصية لما تكون متأكد — الغلط بيخسّرك', 'Tap a character when you are sure - a wrong guess loses') + '</p>');
  }

  function viewReveal() {
    var counts = {};
    for (var k in N.votes) { var t = N.votes[k]; counts[t] = (counts[t] || 0) + 1; }
    var max = 0; for (var c in counts) if (counts[c] > max) max = counts[c];
    var ROL = { imp: { ar: 'الجاسوس', en: 'Imposter', ic: '🕵️' }, joker: { ar: 'الجوكر', en: 'Joker', ic: '🃏' }, twin: { ar: 'التوأم', en: 'Twin', ic: '👯' }, crew: { ar: 'من الشلة', en: 'Crew', ic: '🙂' } };
    var rows = N.ps.map(function (p) {
      var v = counts[p.id] || 0;
      var rk = (N.roleOf && N.roleOf[p.id]) || 'crew';
      var rl = ROL[rk] ? (ar() ? ROL[rk].ar : ROL[rk].en) : '';
      return '<div class="jzt-r"><span class="jzt-n">' + esc2(p.name) + '</span>' +
        '<span class="jzt-bar"><i style="width:' + (max ? Math.round(v / max * 100) : 0) + '%"></i></span>' +
        '<b class="jzt-v">' + v + '</b><small style="color:var(--mute);min-width:42px">' + (p.score || 0) + ' ★</small>' +
        (rolesOn() ? '<small style="color:var(--mute);min-width:74px">' + (ROL[rk] ? ROL[rk].ic + ' ' + rl : '') + '</small>' : '') + '</div>';
    }).join('');
    V(head() +
      (N.tied ? '<p class="m">' + L('تعادل — محدش خرج، والجاسوس نجا', 'Tie - nobody is out, the imposter survives') + '</p>' : '') +
      (N.jokerOut ? '<p class="m" style="color:var(--green)">🃏 ' + L('الجوكر كسب!', 'The Joker wins!') + '</p>' : '') +
      '<p class="m">' + L('الجاسوس كان', 'The imposter was') + '</p>' +
      '<h1 class="big" style="color:var(--red)">' + esc2(nameOf(N.impId)) + '</h1>' +
      '<p>' + L('الكلمة', 'Word') + ': <b>' + esc2(N.word) + '</b></p>' +
      '<div class="jzt"><div class="jzt-h">' + L('التصويت', 'Votes') + '</div>' + rows + '</div>' +
      (N.role === 'host' ? (typeof btn === 'function' ? btn(L('جولة جديدة', 'New round'), 'r2start()', 'bl') : '') : '<p class="m s">' + L('مستني الهوست', 'Waiting for the host') + '</p>'));
    try { JZ.play('roundend'); } catch (e) {}
  }

  function viewWait() {
    V(head() + '<p class="m">' + L('بنحاول نوصل للغرفة…', 'Connecting to the room…') + '</p>' +
      (N.err ? '<p class="e">' + esc2(N.err) + '</p>' : '') +
      '<button class="b" onclick="r2Home()">' + L('رجوع', 'Back') + '</button>');
  }

  /* ------------------------------------------------------------ screens */
  function roomsHome(err) {
    var saved = store('r2name') || '';
    var pre = '';
    try { pre = (new URLSearchParams(location.search).get('room') || '').toUpperCase(); } catch (e) {}
    V('<h1>🔒 ' + L('غرفة خاصة', 'Private room') + '</h1>' +
      '<p class="m">' + L('غرفة بكود، كل واحد بيشوف كلمته على موبايله هو.', 'A room with a code. Everyone sees their word on their own phone.') + '</p>' +
      '<input type="text" id="r2nm" maxlength="20" placeholder="' + L('اسمك', 'Your name') + '" value="' + esc2(saved) + '">' +
      (err ? '<p class="e">' + esc2(err) + '</p>' : '') +
      '<button class="b g" style="width:100%;max-width:320px" onclick="r2create()">' + L('اعمل غرفة', 'Create a room') + '</button>' +
      '<input type="text" id="r2cd" maxlength="5" dir="ltr" style="text-transform:uppercase;letter-spacing:4px" placeholder="' + L('كود الغرفة', 'Room code') + '" value="' + esc2(pre) + '">' +
      '<button class="b bl" style="width:100%;max-width:320px" onclick="r2join()">' + L('انضم بالكود', 'Join with code') + '</button>' +
      (typeof back === 'function' ? back(L('رجوع', 'Back'), 'home()') : ''));
    var f = document.getElementById('r2nm'); if (f && !pre) f.focus();
  }

  function pickName() {
    var f = document.getElementById('r2nm');
    var n = f ? f.value.trim() : '';
    if (!n) { roomsHome(L('اكتب اسمك', 'Type your name')); return ''; }
    store('r2name', n);
    return n;
  }

  function r2create() { var n = pickName(); if (!n) return; reset(); N.me = { id: 'h', name: n }; hostOpen(); }
  function r2join() {
    var n = pickName(); if (!n) return;
    var c = document.getElementById('r2cd');
    var code = c ? c.value.trim().toUpperCase() : '';
    if (code.length < 5) return roomsHome(L('الكود 5 حروف', 'The code is 5 characters'));
    /* keep the code in the address bar: a refresh then puts the player back in the
       same room instead of dropping them on the home page as a ghost in the host's list */
    try {
      var u = new URL(location.href);
      u.searchParams.set('room', code);
      history.replaceState(null, '', u.toString());
    } catch (e) {}
    reset(); N.me = { id: '', name: n };
    guestJoin(code, n);
  }
  function r2ready() {
    var me = N.ps.filter(function (p) { return p.id === N.me.id; })[0];
    guestSend({ t: 'ready', v: !(me && me.ready) });
  }
  function r2reveal() { N.mySeen = true; beep(660, 0.06); buzz(12); render(); }
  function r2seen() {
    N.mySeen = true;
    if (N.role === 'host') { N.seen['h'] = true; if (N.ph === 'deal' && allSeen()) N.ph = 'ask'; bcast(); }
    else { guestSend({ t: 'seen' }); render(); }
  }
  function r2pick(id) {
    beep(560, 0.05); buzz(14);
    if (N.role === 'host') { N.votes['h'] = id; tally(); }
    else { guestSend({ t: 'vote', target: id }); N.votes[N.me.id] = id; render(); }
  }
  function r2game(k) {
    if (N.role !== 'host') return;
    N.game = k;
    N.err = (k === 'imp' || k === 'gw') ? '' : L('المود ده لسه مش متوصل في المعاينة — اختار الإمبوستر أو خمّن الشخصية', 'This mode is not wired into the preview yet - pick the imposter or Guess Who');
    beep(520, 0.05); buzz(8); bcast();
  }
  function r2cat(c) { if (N.role !== 'host') return; N.cat = c; beep(500, 0.05); buzz(8); bcast(); }
  function r2diff(v) { if (N.role !== 'host') return; N.diff = !!v; buzz(10); bcast(); }
  function r2rolesOpen() { if (N.role !== 'host') return; N.roleMenu = !N.roleMenu; beep(500, 0.05); buzz(8); render(); }
  function r2role(k) {
    if (N.role !== 'host' || !N.roles) return;
    if (k !== 'joker' && k !== 'twin') return;
    N.roles[k] = !N.roles[k];
    N.err = '';
    beep(520, 0.05); buzz(8); bcast();
  }
  function r2rolesAll() {
    if (N.role !== 'host' || !N.roles) return;
    var all = !(N.roles.joker && N.roles.twin);
    N.roles = { joker: all, twin: all };
    N.err = '';
    beep(540, 0.05); buzz(8); bcast();
  }
  function r2gwAsk(qid) {
    if (N.role === 'host') gwAsk('h', qid); else guestSend({ t: 'gwq', qid: qid });
  }
  function r2gwAnswer(v) {
    if (N.role === 'host') gwAnswer('h', v); else guestSend({ t: 'gwa', v: !!v });
  }
  function r2gwGuess(idx) {
    if (N.role === 'host') gwGuess('h', idx); else guestSend({ t: 'gwguess', idx: idx });
  }
  function r2start() { if (N.role === 'host') hostStart(); }
  function r2vote() { if (N.role === 'host') { N.ph = 'vote'; N.votes = {}; N.err = ''; bcast(); } }
  function r2copy() { try { navigator.clipboard.writeText(N.code); } catch (e) {} beep(520); buzz(10); }
  function r2share() {
    var u = location.origin + location.pathname + '?room=' + N.code;
    var msg = L('تعالى نلعب Imposter Squad — كود الغرفة: ', 'Come play Imposter Squad — room code: ') + N.code + '\n' + u;
    try { window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener'); } catch (e) {}
  }
  function r2leave() {
    try { if (N.pub.on) { lobbyClose(N.code); N.pub = { on: false, name: '', until: 0 }; } } catch (e) {}
    try { if (N.pubT) { clearInterval(N.pubT); N.pubT = null; } } catch (e) {}
    r2Home();
  }
  function r2Home() {
    reset();
    if (typeof home === 'function') home();
  }

  window.roomsHome = roomsHome; window.r2create = r2create; window.r2join = r2join;
  window.r2ready = r2ready; window.r2reveal = r2reveal; window.r2seen = r2seen;
  window.r2pick = r2pick; window.r2start = r2start; window.r2vote = r2vote;
  window.r2oDraw = r2oDraw; window.r2oPick = r2oPick;
  window.r2mAns = r2mAns; window.r2mNext = r2mNext;
  window.r2gwAsk = r2gwAsk; window.r2gwAnswer = r2gwAnswer; window.r2gwGuess = r2gwGuess;
  window.r2game = r2game; window.r2cat = r2cat; window.r2diff = r2diff;
  window.r2rolesOpen = r2rolesOpen; window.r2role = r2role; window.r2rolesAll = r2rolesAll;
  window.r2copy = r2copy; window.r2share = r2share; window.r2leave = r2leave; window.r2Home = r2Home;
  window.r2pubToggle = function () { if (N.role !== 'host') return; var names = ['غرفة الشلة', 'غرفة سريعة', 'غرفة الضحك', 'غرفة التحدي', 'غرفة الأصحاب', 'غرفة الليل']; pubSet(!N.pub.on, N.pub.name || names[Math.floor(Math.random() * names.length)]); };
  window.r2pubSay = function (t2) { pubSay(t2); };
  window.r2pubRep = function (r) { pubReport(r); try { if (window.JZ2) JZ2.cue('coin'); } catch (e) {} };
  window.r2pubBlock = function (id) { pubBlock(id); };
  window.R2PUB = { set: pubSet, say: pubSay, block: pubBlock, report: pubReport, list: lobbyList, presets: PRESETS, isPublic: function () { return !!N.pub.on; } };

  /* ------------------------------------------------------------ public rooms */
  function lobbyOpen(code, name, count, game) {
    try { fetch(LOBBY + '/lobby/open', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code, name: name, count: count, game: game || 'mil' }) }).catch(function () {}); } catch (e) {}
  }
  function lobbyBeat(code, count) {
    try { fetch(LOBBY + '/lobby/beat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code, name: '', count: count }) }).catch(function () {}); } catch (e) {}
  }
  function lobbyClose(code) {
    try { fetch(LOBBY + '/lobby/close', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code }) }).catch(function () {}); } catch (e) {}
  }
  function lobbyReport(code, reason) {
    try { fetch(LOBBY + '/lobby/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code, reason: reason }) }).catch(function () {}); } catch (e) {}
  }
  function lobbyList(cb) {
    try {
      fetch(LOBBY + '/lobby', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { cb(j && j.rooms ? j.rooms : []); }).catch(function () { cb([]); });
    } catch (e) { cb([]); }
  }

  function blockedHere(id) {
    try {
      if (N.blk['h'] && N.blk['h'].indexOf(id) >= 0) return true;
      for (var i = 0; i < N.ps.length; i++) {
        var p = N.ps[i];
        if (N.blk[p.id] && N.blk[p.id].indexOf(id) >= 0) return true;
      }
    } catch (e) {}
    return false;
  }

  function pubTick() {
    try { if (N.pubT) clearInterval(N.pubT); } catch (e) {}
    N.pubT = null;
    if (!N.pub.on || N.role !== 'host') return;
    N.pubT = setInterval(function () {
      try {
        if (!N.pub.on) return;
        if (Date.now() > N.pub.until) { N.pub.on = false; try { lobbyClose(N.code); } catch (e) {} try { r2leave(); } catch (e) {} return; }
        lobbyBeat(N.code, N.ps.length);
      } catch (e) {}
    }, 20000);
  }

  /* the host makes the room public, or takes it back to private */
  function pubSet(on, name) {
    if (N.role !== 'host') return;
    if (!N.pub) N.pub = { on: false, name: '', until: 0 };
    N.pub = { on: !!on, name: on ? (name || N.pub.name || 'غرفة') : '', until: on ? (Date.now() + PUB_MAX) : 0 };
    if (on) lobbyOpen(N.code, N.pub.name, N.ps.length, N.game); else lobbyClose(N.code);
    pubTick();
    bcast();
  }

  /* preset phrase, host relays it to everyone */
  function pubSay(txt) {
    if (PRESETS.indexOf(txt) < 0) return;
    if (N.role === 'host') {
      N.says.push({ from: 'h', text: txt });
      if (N.says.length > 5) N.says.shift();
      bcast();
    } else guestSend({ t: 'say', text: txt });
  }

  function pubBlock(id) {
    if (!id || id === N.me.id) return;
    if (N.myBlk.indexOf(id) < 0) N.myBlk.push(id);
    try { localStorage.setItem('isq_blk', JSON.stringify(N.myBlk)); } catch (e) {}
    if (N.role === 'host') N.blk['h'] = N.myBlk.slice(); else guestSend({ t: 'blk', ids: N.myBlk });
    render();
  }
  function loadBlocks() { try { var a = JSON.parse(localStorage.getItem('isq_blk') || '[]'); if (a && a.length) N.myBlk = a; } catch (e) {} }

  function pubReport(reason) {
    var r = String(reason || 'other').slice(0, 24);
    if (N.role === 'host') lobbyReport(N.code, r); else guestSend({ t: 'rep', reason: r });
  }

  /* ------------------------------------------------------------ home entry */
  /* the private room is reached through the Online buttons, so no home card */
  function inject() {}

  try {
    var oh = window.home;
    if (typeof oh === 'function') {
      window.home = function () { var r = oh.apply(this, arguments); setTimeout(inject, 30); return r; };
    }
  } catch (e) {}

  /* Online buttons go straight into the private room instead of the old online flow */
  try {
    var oon = window.onOpen;
    if (typeof oon === 'function') {
      window.onOpen = function () { try { roomsHome(); } catch (e) { return oon.apply(this, arguments); } };
    }
  } catch (e) {}

  try {
    var q = new URLSearchParams(location.search).get('room');
    if (q) setTimeout(function () {
      // a link with a code joins straight away instead of pre-filling and waiting for a tap
      var nm = '';
      try { nm = JSON.parse(localStorage.getItem('isq_name') || '""') || ''; } catch (e) {}
      if (!nm) nm = ar() ? 'لاعب' : 'Player';
      try { guestJoin(q, nm); } catch (e) { roomsHome(); }
    }, 700);
  } catch (e) {}

  try { window.R2DEBUG = N; } catch (e) {}
  try { loadBlocks(); } catch (e) {}
})();
