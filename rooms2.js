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
  var PRESET_AR = ['أهلاً 👋', 'دورك', 'استنى شوية', 'جت في دماغي 😂', 'أنا بريء', 'يلا نبدأ'];
  var PRESET_EN = ['Hi 👋', 'Your turn', 'One sec', 'Nice one 😂', 'I am innocent', 'Let us start'];
  var PRESET_FR = ['Salut 👋', 'À toi', 'Un instant', 'Bien joué 😂', 'Je suis innocent', 'On commence'];
  var PRESET_DE = ['Hallo 👋', 'Du bist dran', 'Einen Moment', 'Gut gespielt 😂', 'Ich bin unschuldig', 'Los geht’s'];
  var PRESET_TR = ['Selam 👋', 'Sıra sende', 'Bir saniye', 'İyi oyun 😂', 'Ben masumum', 'Hadi başlayalım'];
  var PRESETS = PRESET_AR.concat(PRESET_EN, PRESET_FR, PRESET_DE, PRESET_TR);
  /* a phrase relayed from another player comes in their language; show the same phrase
     in the reader's language instead of translating it word by word */
  function presetShow(txt) {
    var i = PRESET_AR.indexOf(txt);
    if (i < 0) i = PRESET_EN.indexOf(txt);
    if (i < 0) i = PRESET_FR.indexOf(txt);
    if (i < 0) i = PRESET_DE.indexOf(txt);
    if (i < 0) i = PRESET_TR.indexOf(txt);
    if (i < 0) return txt;
    var l = presetList();
    return l[i] || txt;
  }
  /* the lobby shows the six phrases of the language the player is reading */
  function presetList() {
    try {
      if (LANG4 === 'ar') return PRESET_AR;
      if (LANG4 === 'fr') return PRESET_FR;
      if (LANG4 === 'de') return PRESET_DE;
      if (LANG4 === 'tr') return PRESET_TR;
    } catch (e) {}
    return PRESET_EN;
  }

  function ar() { try { return LANG4 === 'ar'; } catch (e) { return true; } }
  var RFR = {
    "Open": "Ouvert", "Private": "Privé", "Bad language": "Mauvais langage", "Bullying": "Harcèlement", "Cheating": "Triche", "Other": "Autre",
    "Imposter gets a different word": "L'imposteur reçoit un mot différent", "The imposter sees \"you are out\"": "L'imposteur voit « Tu es éliminé »", "The imposter sees a different, close word": "L'imposteur voit un autre mot, proche",
    "Private room": "Salon privé", "A room with a code. Everyone sees their word on their own phone.": "Un salon avec un code. Chacun voit son mot sur son propre téléphone.",
    "Create a room": "Créer un salon", "Join with code": "Rejoindre avec un code", "Players": "Joueurs",
    "Public room": "Salon public", "closes in": "ferme dans", "min": "min", "Leave room": "Quitter le salon",
    "Send the code to your friends": "Envoie le code à tes amis", "Share link": "Partager le lien", "Copy code": "Copier le code",
    "Waiting for the host": "En attente de l'hôte", "Ready": "Prêt", "Start": "Commencer", "Game": "Jeu",
    "Category": "Catégorie", "Roles": "Rôles", "Needs at least 3 players": "Il faut au moins 3 joueurs",
    "World - play with someone": "Monde - joue avec quelqu’un", "Open rooms right now - a room name and a player count only.": "Salons ouverts maintenant - un nom de salon et un nombre de joueurs, rien de plus.",
    "Nobody available right now.": "Personne de disponible pour le moment.", "Refresh": "Actualiser", "Back": "Retour",
    "Every public room has a time limit and closes when the host leaves. Talking is preset phrases only.": "Chaque salon public a une durée limitée et ferme quand l'hôte part. On parle uniquement avec des phrases prêtes.",
    "Could not open a room": "Je n’arrive pas à ouvrir un salon",
    "Lost the server connection": "La connexion au serveur a été coupée",
    "A player left, back to the lobby": "Un joueur est sorti — retour au salon",
    "Guess Who needs exactly 2 players": "Devine le personnage se joue à deux",
    "Needs at least one player": "Il faut au moins un joueur",
    "Could not start Millionaire": "Je n’arrive pas à lancer le Million",
    "Oops! needs at least 2 players": "Oups ! il faut au moins 2 joueurs",
    "Could not start Oops!": "Je n’arrive pas à lancer Oups !",
    "This mode is not wired into the preview yet - pick the imposter, Guess Who or Oops!": "Ce mode n’est pas encore branché dans l’aperçu — choisis l’Imposteur, Devine le personnage ou Oups !",
    "The Joker needs at least 4 players": "Il faut au moins 4 joueurs pour le Joker",
    "Twins need at least 6 players": "Il faut au moins 6 joueurs pour le jumeau",
    "Could not connect": "Je n’arrive pas à me connecter",
    "You cannot join this room": "Tu ne peux pas entrer dans ce salon",
    "Connection lost": "La connexion a été coupée",
    "Cannot reach the room": "Je n’arrive pas à rejoindre le salon",
    "Joker needs 4 players": "Le Joker demande 4 joueurs",
    "Twins need 6 players": "Le jumeau demande 6 joueurs",
    "The Joker wants to be voted out, the Twins win with the crew.": "Le Joker veut être éliminé au vote, les jumeaux gagnent avec l’équipe.",
    "Host": "L’hôte",
    "I am ready": "Je suis prêt",
    "The imposter sees \"you are out\"": "L’imposteur voit « tu es dehors »",
    "Host settings": "Réglages de l’hôte",
    "Millionaire runs one player at a time - everyone else waits their turn": "Au Million, on joue un par un — les autres attendent leur tour",
    "Waiting for the host to start": "En attente du lancement par l’hôte",
    "You do not see the word. Listen and bluff.": "Tu ne vois pas le mot. Écoute les questions et bluffe.",
    "You are the Joker": "Tu es le Joker",
    "Get yourself voted out and you win.": "Ton but : te faire éliminer au vote — si tu sors, c’est toi qui gagnes.",
    "You are a Twin": "Tu es le jumeau",
    "Tap to see your word, alone": "Appuie pour voir ton mot — tout seul",
    "Round": "Manche",
    "Seen": "ont vu leur mot",
    "Seen it ✔": "vu ✔",
    "Do not look at anyone else’s phone": "Ne regarde pas le téléphone des autres",
    "Ask in this order": "Posez vos questions dans l’ordre",
    "Start voting": "On vote",
    "votes": "vote",
    "A tie! Re-vote between the tied players only.": "Égalité ! nouveau vote entre les ex æquo seulement",
    "Vote": "Vote",
    "Your vote is in ✔": "Ton vote est enregistré ✔",
    "Millionaire already started": "Le Million a commencé sans toi",
    "Wait for the next round, or leave and come back.": "Attends la prochaine manche, ou sors et reviens.",
    "Draw a card": "Pioche une carte",
    "Your character": "Ton personnage",
    "against": "tu joues contre",
    "You win! 🏆": "Gagné ! 🏆",
    "You lost": "tu as perdu",
    "The other character was": "Le personnage de ton adversaire était",
    "New round": "Nouvelle manche",
    "asked": "a demandé",
    "No ✘": "Non ✘",
    "asks": "pose une question",
    "Yes": "Oui",
    "is thinking… 🤔": "réfléchit… 🤔",
    "You asked": "tu as demandé",
    "Your turn - ask a question": "À toi — pose une question",
    "Guess it is ": "tu devines que c’est ",
    "Tap the character you think is theirs": "Appuie sur le personnage que tu crois être celui de ton adversaire",
    "Guess 🎯": "Devine 🎯",
    "Faces you still have": "Visages qu’il te reste",
    "Tap a face to cross it out, tap again to bring it back": "Appuie sur un visage pour le barrer, appuie encore pour le remettre",
    "The imposter was": "L’imposteur était",
    "Word": "Mot",
    "Type your name": "Écris ton nom",
    "The code is 5 characters": "Le code fait 5 lettres",
    "Come play Imposter Squad — room code: ": "Viens jouer à Imposter Squad — code du salon : ",
    "The imposter sees \"you are out\"": "L’imposteur voit « tu es dehors »",
    "Player": "Joueur", "you": "toi", "You": "Toi", "You are the imposter 🕵️": "Tu es l’imposteur 🕵️", "Your name": "Ton nom", "Room code": "Code du salon",
    "Room not found, check the code": "Salon introuvable — vérifie le code", "Connecting to the room…": "Connexion au salon…",
    "Joker": "Joker", "Twin": "Jumeau", "none": "aucun", "All": "Tous", "Done": "Terminé", "On": "Activé", "Off": "Désactivé",
    "Roles dealt this round": "Rôles distribués cette manche",
    "Ready ✔": "Prêt ✔", "Show my word": "Montre mon mot", "Who do you suspect?": "Qui soupçonnes-tu ?",
    "Guess Who": "Devine le personnage", "wins! 🏆": "gagne ! 🏆", "guessed": "a deviné",
    "correct guess ✔": "bonne réponse ✔", "wrong guess ✘": "mauvaise réponse ✘", "Guessed": "Deviné",
    "Yes ✔": "Oui ✔", "No": "Non", "Turn": "Tour", "Turn ": "Tour ", "Your turn": "À toi", "waiting": "en attente",
    "Confirm guess": "Confirmer la réponse", "Cancel": "Annuler", "Votes": "Votes",
    "Tie - nobody is out, the imposter survives": "Égalité — personne n’est éliminé, l’imposteur survit",
    "The Joker wins!": "Le Joker gagne !"
  };
  var RDE = {
    "Open": "Offen", "Private": "Privat", "Bad language": "Schlechte Sprache", "Bullying": "Mobbing", "Cheating": "Betrug", "Other": "Andere",
    "Imposter gets a different word": "Der Imposter bekommt ein anderes Wort", "The imposter sees \"you are out\"": "Der Imposter sieht \"Du bist raus\"", "The imposter sees a different, close word": "Der Imposter sieht ein anderes, ähnliches Wort",
    "Private room": "Privater Raum", "A room with a code. Everyone sees their word on their own phone.": "Ein Raum mit Code. Jeder sieht sein Wort auf dem eigenen Handy.",
    "Create a room": "Raum erstellen", "Join with code": "Mit Code beitreten", "Players": "Spieler",
    "Public room": "Öffentlicher Raum", "closes in": "schließt in", "min": "Min", "Leave room": "Raum verlassen",
    "Send the code to your friends": "Schick den Code deinen Freunden", "Share link": "Link teilen", "Copy code": "Code kopieren",
    "Waiting for the host": "Warte auf den Host", "Ready": "Bereit", "Start": "Starten", "Game": "Spiel",
    "Category": "Kategorie", "Roles": "Rollen", "Needs at least 3 players": "Mindestens 3 Spieler nötig",
    "World - play with someone": "Welt - spiele mit jemandem", "Open rooms right now - a room name and a player count only.": "Offene Räume gerade - ein Raumname und eine Spielerzahl, mehr nicht.",
    "Nobody available right now.": "Gerade ist niemand da.", "Refresh": "Aktualisieren", "Back": "Zurück",
    "Every public room has a time limit and closes when the host leaves. Talking is preset phrases only.": "Jeder öffentliche Raum hat ein Zeitlimit und schließt, wenn der Host geht. Geredet wird nur mit fertigen Sätzen.",
    "The imposter sees \"you are out\"": "Der Imposter sieht „du bist raus“",
    "Could not open a room": "Ich kann keinen Raum öffnen",
    "Lost the server connection": "Die Serververbindung ist weg",
    "A player left, back to the lobby": "Ein Spieler ist raus — zurück zur Lobby",
    "Guess Who needs exactly 2 players": "Wer ist es? ist ein Spiel für zwei",
    "Needs at least one player": "Mindestens ein Spieler nötig",
    "Could not start Millionaire": "Millionär lässt sich nicht starten",
    "Oops! needs at least 2 players": "Ups! mindestens 2 Spieler nötig",
    "Could not start Oops!": "Ups! lässt sich nicht starten",
    "This mode is not wired into the preview yet - pick the imposter, Guess Who or Oops!": "Dieser Modus ist in der Vorschau noch nicht angeschlossen — wähle Imposter, Wer ist es? oder Ups!",
    "The Joker needs at least 4 players": "Für den Joker braucht es mindestens 4 Spieler",
    "Twins need at least 6 players": "Für den Zwilling braucht es mindestens 6 Spieler",
    "Could not connect": "Ich kann mich nicht verbinden",
    "You cannot join this room": "Du darfst diesen Raum nicht betreten",
    "Connection lost": "Die Verbindung ist weg",
    "Cannot reach the room": "Ich komme nicht in den Raum",
    "Joker needs 4 players": "Joker braucht 4 Spieler",
    "Twins need 6 players": "Zwilling braucht 6 Spieler",
    "The Joker wants to be voted out, the Twins win with the crew.": "Der Joker will rausgewählt werden, die Zwillinge gewinnen mit der Crew.",
    "Host": "Host",
    "I am ready": "Ich bin bereit",
    "The imposter sees \"you are out\"": "Der Imposter sieht „du bist raus“",
    "Host settings": "Host-Einstellungen",
    "Millionaire runs one player at a time - everyone else waits their turn": "Beim Millionär spielt man einer nach dem anderen — die anderen warten",
    "Waiting for the host to start": "Warte, bis der Host startet",
    "You do not see the word. Listen and bluff.": "Du siehst das Wort nicht. Hör zu und bluffe.",
    "You are the Joker": "Du bist der Joker",
    "Get yourself voted out and you win.": "Dein Ziel: rausgewählt werden — fliegst du raus, gewinnst du.",
    "You are a Twin": "Du bist der Zwilling",
    "Tap to see your word, alone": "Tippe, um dein Wort zu sehen — allein",
    "Round": "Runde",
    "Seen": "haben ihr Wort gesehen",
    "Seen it ✔": "gesehen ✔",
    "Do not look at anyone else’s phone": "Schau nicht auf das Handy der anderen",
    "Ask in this order": "Fragt der Reihe nach",
    "Start voting": "Abstimmung starten",
    "votes": "Stimme",
    "A tie! Re-vote between the tied players only.": "Gleichstand! nur die Gleichauf liegenden stimmen neu ab",
    "Vote": "Abstimmen",
    "Your vote is in ✔": "Deine Stimme ist gespeichert ✔",
    "Millionaire already started": "Das Millionärsspiel hat ohne dich begonnen",
    "Wait for the next round, or leave and come back.": "Warte auf die nächste Runde oder geh raus und komm wieder.",
    "Draw a card": "Zieh eine Karte",
    "Your character": "Deine Figur",
    "against": "du spielst gegen",
    "You win! 🏆": "Gewonnen! 🏆",
    "You lost": "du hast verloren",
    "The other character was": "Die Figur deines Gegners war",
    "New round": "Neue Runde",
    "asked": "hat gefragt",
    "No ✘": "Nein ✘",
    "asks": "fragt",
    "Yes": "Ja",
    "is thinking… 🤔": "denkt nach… 🤔",
    "You asked": "du hast gefragt",
    "Your turn - ask a question": "Du bist dran — stell eine Frage",
    "Guess it is ": "du rätst: ",
    "Tap the character you think is theirs": "Tippe auf die Figur, die dein Gegner hat",
    "Guess 🎯": "Raten 🎯",
    "Faces you still have": "Gesichter, die du noch hast",
    "Tap a face to cross it out, tap again to bring it back": "Tippe auf ein Gesicht, um es zu streichen, nochmal tippen macht es rückgängig",
    "The imposter was": "Der Imposter war",
    "Word": "Wort",
    "Type your name": "Schreib deinen Namen",
    "The code is 5 characters": "Der Code hat 5 Buchstaben",
    "Come play Imposter Squad — room code: ": "Spiel mit bei Imposter Squad — Raumcode: ",
    "Player": "Spieler", "you": "du", "You": "Du", "You are the imposter 🕵️": "Du bist der Imposter 🕵️", "Your name": "Dein Name", "Room code": "Raumcode",
    "Room not found, check the code": "Raum nicht gefunden — prüfe den Code", "Connecting to the room…": "Verbinde mit dem Raum…",
    "Joker": "Joker", "Twin": "Zwilling", "none": "keine", "All": "Alle", "Done": "Fertig", "On": "An", "Off": "Aus",
    "Roles dealt this round": "Rollen in dieser Runde",
    "Ready ✔": "Bereit ✔", "Show my word": "Mein Wort zeigen", "Who do you suspect?": "Wen verdächtigst du?",
    "Guess Who": "Wer ist es?", "wins! 🏆": "gewinnt! 🏆", "guessed": "hat geraten",
    "correct guess ✔": "richtig geraten ✔", "wrong guess ✘": "falsch geraten ✘", "Guessed": "Geraten",
    "Yes ✔": "Ja ✔", "No": "Nein", "Turn": "Zug", "Turn ": "Zug ", "Your turn": "Du bist dran", "waiting": "wartet",
    "Confirm guess": "Tipp bestätigen", "Cancel": "Abbrechen", "Votes": "Stimmen",
    "Tie - nobody is out, the imposter survives": "Gleichstand — niemand fliegt raus, der Imposter überlebt",
    "The Joker wins!": "Der Joker gewinnt!"
  };
  function L(a, e) {
    try {
      if (LANG4 === 'ar') return a;
      if (LANG4 === 'fr') return RFR[e] || e;
      if (LANG4 === 'de') return RDE[e] || e;
      if (LANG4 === 'tr') return (window.TRE && window.TRE[e]) || e;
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
      /* the seat takes its own vote and its "seen" mark with it: a vote left behind
         kept counting in the tally, and a missing one kept the round waiting for a
         player who is not here any more */
      try { delete N.votes[seat.id]; } catch (e) {}
      try { delete N.seen[seat.id]; } catch (e) {}
      N.order = (N.order || []).filter(function (x) { return x !== seat.id; });
      /* the imposter leaving ends the round: there is nobody left to catch */
      if (N.game === 'imp' && N.impId === seat.id && (N.ph === 'deal' || N.ph === 'ask' || N.ph === 'vote')) {
        N.impLeft = String(seat.name || '');
        N.outId = null; N.caught = false; N.tied = false; N.jokerOut = false;
        N.ph = 'reveal';
      } else if (N.ph !== 'lobby' && N.ph !== 'reveal' && activePs().length < minP(N.game)) {
        /* every mode has its own minimum, so Oops keeps going with two while
           Imposter, which is built for three, goes back to the lobby */
        N.ph = 'lobby';
        setErr(L('لاعب خرج — رجعنا للوبي', 'A player left, back to the lobby'));
      } else if (N.ph === 'deal' && allSeen()) {
        /* the player who had not seen their card is the one who left, so the round
           moves on instead of sitting on the deal screen */
        N.ph = 'ask';
      } else if (N.ph === 'vote' && allVoted()) {
        /* their vote went with them, so the tally is complete now */
        tally();
        return;
      }
      bcast();
    }, 12000);
  }

  function onHostData(id, m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'join') {
      var nm = String(m.name || '').slice(0, 20).trim();
      var base = ar() ? 'لاعب' : ((typeof LANG4!=='undefined'&&LANG4==='tr') ? 'Oyuncu' : 'Player');
      var generic = !nm || nm === 'لاعب' || nm === 'Player' || nm === 'Oyuncu';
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
        /* the name this device carries wins on a reconnect, so a seat that came back with
           a typed name stops showing the generic one; a client that sends no name at all
           still keeps the name the seat already has */
        if (nm) back.name = nm;
        /* the same device must not keep two seats */
        if (pid) N.ps = N.ps.filter(function (p) { return p === back || p.pid !== pid; });
      } else if (!N.ps.some(function (p) { return p.id === id; })) {
        N.ps.push({ id: id, name: freeName(generic ? base : nm), ready: false, score: 0, pid: pid });
      }
      sendTo(id, { t: 'welcome', id: id, code: N.code });
      /* hand a returning player the round that is already running */
      if (N.word && (N.ph === 'deal' || N.ph === 'ask' || N.ph === 'vote')) sendTo(id, secretFor(id));
      bcast();
      if (N.gw && N.ph === 'gwplay') gwPush();
    } else if (m.t === 'name') {
      var nn = String(m.name || '').slice(0, 20).trim();
      if (!nn) return;
      for (var qi2 = 0; qi2 < N.ps.length; qi2++) { if (N.ps[qi2].id === id) { N.ps[qi2].name = nn; break; } }
      bcast();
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
    return [['imp', '\ud83d\udd75\ufe0f \u0627\u0644\u0625\u0645\u0628\u0648\u0633\u062a\u0631'], ['gw', '\ud83c\udfad \u062e\u0645\u0651\u0646 \u0627\u0644\u0634\u062e\u0635\u064a\u0629'], ['oops', '\ud83c\udccf \u0623\u0648\u0628\u0633'], ['mil', '\ud83d\udcb0 \u0627\u0644\u0645\u0644\u064a\u0648\u0646']];
  }
  function modeLabel(k) { var out = k; modes().forEach(function (x) { if (x[0] === k) out = x[1]; }); return out; }
  /* the chips used to take their words from the Arabic-only mode list, so a French or
     German room showed "أوبس" beside translated chips. Each mode now has its own name in
     every language, the same ones the World screen uses. */
  var MODE_NAME = {
    imp: { ar: 'الإمبوستر', en: 'Imposter', fr: 'Imposteur', de: 'Imposter' },
    gw: { ar: 'خمّن الشخصية', en: 'Guess Who', fr: 'Devine le personnage', de: 'Wer ist es?' },
    oops: { ar: 'أوبس', en: 'Oops!', fr: 'Oups !', de: 'Ups!' },
    mil: { ar: 'المليون', en: 'Millionaire', fr: 'Le Million', de: 'Millionär' }
  };
  function modeName(k) {
    var e = MODE_NAME[k];
    if (!e) return modeLabelClean(k);
    try { return e[LANG4] || e.en; } catch (x) { return e.en; }
  }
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
  /* World lists Guess Who and Oops. A room in any other mode has nowhere to be
     found, so it offers no public switch instead of a switch that publishes a
     room nobody can ever see. */
  function pubOk(k) { return k === 'gw' || k === 'oops' || k === 'mil'; }
  /* how many players each mode is built for, so the online screen says the right
     number instead of asking every mode for the same three players */
  function minP(k) {
    try { if (typeof OLLIM !== 'undefined' && OLLIM && OLLIM[k]) return OLLIM[k][0]; } catch (e) {}
    return 3;
  }
  function maxP(k) {
    try { if (typeof OLLIM !== 'undefined' && OLLIM && OLLIM[k]) return OLLIM[k][1]; } catch (e) {}
    return 10;
  }

  /* the correct option used to travel to every guest inside the state, so the answer
     was readable in devtools before anybody had answered. Guests get the question and
     the options without the flag; the flag goes out only with the reveal. */
  function milState() {
    var st = null;
    try { st = window.MILROOM && window.MILROOM.state ? window.MILROOM.state() : null; } catch (e) { st = null; }
    if (!st) return null;
    if (st.phase !== 'rev' && st.phase !== 'over') {
      st.opts = (st.opts || []).map(function (o) { return { t: o.t }; });
      st.qs = (st.qs || []).map(function (q) { return { q: q.q, flag: q.flag, emoji: q.emoji }; });
    }
    return st;
  }

  function pub() {
    return {
      ph: N.ph, code: N.code, round: N.round, game: N.game, cat: N.cat, diff: !!N.diff,
      roles: N.roles, roleOf: (N.ph === 'reveal' ? N.roleOf : {}),
      op: (N.ph === 'oopsplay' && window.OOPSROOM) ? window.OOPSROOM.state() : null,
      mil: (N.ph === 'milplay' && window.MILROOM) ? milState() : null,
      ps: N.ps.map(function (p) { return { id: p.id, name: p.name, ready: !!p.ready, score: p.score || 0 }; }),
      order: N.order, votes: N.votes,
      seenCount: Object.keys(N.seen).filter(function (k) { return N.seen[k]; }).length,
      impId: N.ph === 'reveal' ? N.impId : '',
      impLeft: N.impLeft || '',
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
    /* his rule (Dec 16, "صلح"): a tie goes to one more vote between the tied players
       only, and only a second tie ends the round with nobody out */
    if (top.length > 1 && !N.revoted) {
      N.revoted = true;
      N.tieIds = top.slice();
      N.votes = {};
      N.ph = 'vote';
      return bcast();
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
    var g = { turn: ps[0], secrets: {}, boards: {}, asked: {}, last: {}, pending: null, winner: null, over: false, revealed: null };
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
        lastMine: (N.gw.last && N.gw.last[p.id]) || null,
        lastOpp: (N.gw.last && N.gw.last[gwOther(p.id)]) || null,
        revealed: N.gw.over ? (N.gw.revealed || null) : null,
        names: N.ps.map(function (x) { return { id: x.id, name: x.name }; })
      };
      if (p.id === 'h') { N.gwv = view; render(); }
      else if (p.bot) { /* nothing to send: the bot has no device */ }
      else sendTo(p.id, { t: 'gwstate', s: view });
    });
    render();
    botStep();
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
    /* keep the question and its answer on screen, the way the offline round does */
    if (!g.last) g.last = {};
    g.last[asker] = { qid: qid, v: !!v };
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
    g.revealed = { guess: idx, correct: ok, by: guesser };
    gwPush();
    try { if (ok) JZ.play('sparkle'); else JZ.play('roundend'); } catch (e) {}
  }

  /* ---------------- the bot opponent (World fallback) ----------------
     No label on screen: his call, after he was told it would carry one. What stays is
     that the bot never claims to be a person, and the simplest way to guarantee that is
     that it never types a single chat line. It plays its turns and answers questions. */
  var BOT_NAMES = ['سلمى', 'يوسف', 'نور', 'كريم', 'مريم', 'عمر', 'هنا', 'زياد'];
  function botSeat() {
    if (!N.ps || N.ps.length !== 1) return;
    var nm = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
    N.ps.push({ id: 'bot', name: nm, ready: true, score: 0, bot: 1 });
  }
  function botLater(fn, ms) { setTimeout(function () { try { fn(); } catch (e) {} }, ms); }
  function botStep() {
    var g = N.gw;
    if (!g || g.over) return;
    /* the human asked something: answer it honestly about the bot's own character */
    if (g.pending && g.pending.asker !== 'bot') {
      botLater(function () {
        var gg = N.gw;
        if (!gg || gg.over || !gg.pending || gg.pending.asker === 'bot') return;
        var q = gwQs()[gg.pending.qid];
        var ch = gwChars()[gg.secrets['bot']];
        var v = false;
        try { v = !!(q && ch && q[2](ch)); } catch (e) { v = false; }
        gwAnswer('bot', v);
      }, 1100 + Math.random() * 1200);
      return;
    }
    if (g.turn !== 'bot' || g.pending) return;
    botLater(function () {
      var gg = N.gw;
      if (!gg || gg.over || gg.turn !== 'bot' || gg.pending) return;
      var chars = gwChars(), qs = gwQs();
      var board = gg.boards['bot'] || [];
      var left = [];
      for (var i = 0; i < chars.length; i++) if (board.indexOf(i) < 0) left.push(i);
      if (left.length <= 1) { gwGuess('bot', left.length ? left[0] : 0); return; }
      var asked = gg.asked['bot'] || [];
      var pickQ = -1, k, j, yes;
      /* a question is only worth asking if it splits what the bot still has left */
      for (k = 0; k < qs.length && pickQ < 0; k++) {
        if (asked.indexOf(k) >= 0) continue;
        yes = 0;
        for (j = 0; j < left.length; j++) { try { if (qs[k][2](chars[left[j]])) yes++; } catch (e) {} }
        if (yes > 0 && yes < left.length) pickQ = k;
      }
      if (pickQ < 0) { for (k = 0; k < qs.length; k++) if (asked.indexOf(k) < 0) { pickQ = k; break; } }
      if (pickQ < 0) { gwGuess('bot', left[0]); return; }
      gwAsk('bot', pickQ);
    }, 1500 + Math.random() * 1400);
  }
  /* Oops: the host holds the board, so the bot's turn is played here. It draws like
     anybody, then takes the best of the legal moves the engine offers it. */
  function botOopsStep() {
    try {
      if (N.game !== 'oops' || N.ph !== 'oopsplay') return;
      /* a stuck flag used to leave the bot's turn frozen on the board; it now expires */
      if (N.botBusy && (Date.now() - (N.botBusyAt || 0)) < 6000) return;
      var st = window.OOPSROOM && window.OOPSROOM.state ? window.OOPSROOM.state() : null;
      if (!st || st.winner) return;
      if (st.ids[st.turn] !== 'bot') return;
      N.botBusy = true; N.botBusyAt = Date.now();
      botLater(function () {
        try {
          var s2 = window.OOPSROOM.state();
          if (!s2 || s2.winner || s2.ids[s2.turn] !== 'bot') { N.botBusy = false; return; }
          if (s2.phase === 'draw') { window.OOPSROOM.draw(); bcast(); }
          botLater(function () {
            try {
              var s3 = window.OOPSROOM.state();
              if (!s3 || s3.winner || s3.ids[s3.turn] !== 'bot') { N.botBusy = false; return; }
              if (s3.phase === 'pick') {
                var mv = window.OOPSROOM.moves('bot', s3.card) || [];
                var best = 0, bestScore = -1e9;
                for (var i = 0; i < mv.length; i++) {
                  var m = mv[i], sc;
                  if (m.k === 'oo') sc = 60;
                  else if (m.k === 'sw') sc = 25;
                  else sc = (m.np < 0) ? -20 : m.np;
                  if (sc > bestScore) { bestScore = sc; best = i; }
                }
                if (mv.length) { window.OOPSROOM.pick(best); bcast(); }
              }
            } catch (e) {}
            N.botBusy = false;
          }, 800 + Math.random() * 700);
        } catch (e) { N.botBusy = false; }
      }, 1100 + Math.random() * 800);
    } catch (e) { N.botBusy = false; }
  }

  /* Millionaire: the engine already plays everybody on the same question, so the bot
     just takes its turn on its own clock. 60 percent right: a decent player usually
     wins, and a bad round still loses. */
  var BOT_MIL_P = 0.6;
  function botMilStep() {
    try {
      if (N.game !== 'mil' || N.ph !== 'milplay') return;
      if (N.botBusy && (Date.now() - (N.botBusyAt || 0)) < 6000) return;
      var st = window.MILROOM && window.MILROOM.state ? window.MILROOM.state() : null;
      if (!st || st.phase !== 'q' || st.winner) return;
      if (!st.ids || st.ids.indexOf('bot') < 0) return;
      if (st.answers && st.answers['bot'] != null) return;
      var qIndex = st.i;
      N.botBusy = true; N.botBusyAt = Date.now();
      botLater(function () {
        try {
          var s2 = window.MILROOM.state();
          if (!s2 || s2.phase !== 'q' || s2.i !== qIndex) { N.botBusy = false; return; }
          if (s2.answers && s2.answers['bot'] != null) { N.botBusy = false; return; }
          var opts = s2.opts || [], right = [], wrong = [];
          for (var i = 0; i < opts.length; i++) { (opts[i].ok ? right : wrong).push(i); }
          var pickI;
          if (right.length && Math.random() < BOT_MIL_P) pickI = right[Math.floor(Math.random() * right.length)];
          else if (wrong.length) pickI = wrong[Math.floor(Math.random() * wrong.length)];
          else pickI = 0;
          window.MILROOM.answer('bot', pickI);
          try { window.MILROOM.tick(); } catch (e) {}
          bcast();
        } catch (e) {}
        N.botBusy = false;
      }, 2000 + Math.random() * 4000);
    } catch (e) { N.botBusy = false; }
  }

  /* World found nobody: open a private room with one bot and start at once */
  window.r2bot = function (game) {
    game = (game === 'oops') ? 'oops' : (game === 'mil' ? 'mil' : 'gw');
    var n = '';
    try { n = (JSON.parse(localStorage.getItem('isq_name') || '""') || '') || store('r2name') || ''; } catch (e) {}
    if (!n) n = L('لاعب', (typeof LANG4!=='undefined'&&LANG4==='tr')?'Oyuncu':'Player');
    reset();
    N.me = { id: 'h', name: n };
    N.holdRender = true;      /* no room screen, no lobby flash: the search stays on screen */
    hostOpen();
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (N.open || tries > 40) {
        clearInterval(iv);
        N.game = game;
        botSeat();
        N.holdRender = false;
        hostStart();
        try { if (N.botWatch) clearInterval(N.botWatch); } catch (e) {}
        /* a watchdog: if a render is ever missed the bot still takes its turn */
        N.botWatch = setInterval(function () {
          try {
            if (N.game === 'oops') botOopsStep();
            else if (N.game === 'mil') botMilStep();
          } catch (e) {}
        }, 1600);
      }
    }, 200);
    return true;
  };

  function secretFor(id) {
    var isImp = id === N.impId;
    /* the imposter's payload carries no crew word: with "different word" on he gets his own
       word, otherwise nothing at all. The card hid it either way, but the payload still
       shipped the crew word to his device where devtools could read it. */
    var w = isImp ? (N.oddWord || '') : N.word;
    var role = (N.roleOf && N.roleOf[id]) || 'crew';
    var tw = (N.twinOf && N.twinOf[id]) ? nameOf(N.twinOf[id]) : '';
    return { t: 'secret', word: w, imp: isImp, role: role, twin: tw };
  }
  function hostStart() {
    /* "New round" on a finished Guess Who board used to do nothing at all: the phase was
       still gwplay, so the start was refused and the button looked dead. */
    var milOver = false;
    try { var ms = window.MILROOM && window.MILROOM.state ? window.MILROOM.state() : null; milOver = !!(ms && ms.phase === 'over'); } catch (e) {}
    if (N.ph !== 'lobby' && N.ph !== 'reveal' && !(N.ph === 'gwplay' && N.gw && N.gw.over) && !(N.ph === 'milplay' && milOver)) return;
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
    N.votes = {}; N.seen = {}; N.caught = null; N.tied = false; N.err = ''; N.impLeft = '';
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
      else if (d.t === 'secret') { N.mySecret = { word: d.word, imp: !!d.imp, role: d.role || (d.imp ? 'imp' : 'crew'), twin: d.twin || '' }; render(); }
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
    if (N.holdRender) return;   /* the bot room sets itself up behind the searching screen */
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
  /* a joiner with no name of their own gets a distinct one: "لاعب", then "لاعب 2",
     "لاعب 3" ... so the lobby, the ask order, the vote and the reveal never show two
     identical names */
  function freeName(base) {
    var used = N.ps.map(function (p) { return String(p.name || ''); });
    if (used.indexOf(base) < 0) return base;
    var i = 2;
    while (used.indexOf(base + ' ' + i) >= 0) i++;
    return base + ' ' + i;
  }

  function playerRows() {
    return N.ps.map(function (p) {
      var me = p.id === N.me.id;
      return '<div class="row" style="font-size:15px"><b>' + (p.ready ? '🟢' : '⚪') + ' ' + esc2(p.name) + (me ? ' (' + L('أنت', 'you') + ')' : '') + '</b>' +
        '<span style="color:var(--mute)">' + (p.score || 0) + ' ★</span></div>';
    }).join('');
  }

  /* typing a name in the lobby renames your own seat, host or guest */
  window.r2rename = function () {
    var f = document.getElementById('r2my');
    var n = f ? String(f.value || '').slice(0, 20).trim() : '';
    if (!n) return;
    try { store('r2name', n); } catch (e) {}
    N.me.name = n;
    if (N.role === 'host') {
      for (var i = 0; i < N.ps.length; i++) { if (N.ps[i].id === N.me.id) N.ps[i].name = n; }
      try { bcast(); } catch (e) {}
      try { render(); } catch (e) {}
    } else {
      try { N.ws.send(JSON.stringify({ t: 'name', name: n })); } catch (e) {}
      try { render(); } catch (e) {}
    }
  };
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
    /* World lists Millionaire, Guess Who and Oops rooms only, so an Imposter room has
       nowhere to be found: no public toggle there, rather than a switch that publishes
       a room nobody can ever see */
    if (!pubOk(N.game)) return '';
    var out = '<div class="wrap r2set">' +
      (isHost ? '<button class="r2chip ' + (on ? 'on' : '') + '" onclick="r2pubToggle()">' +
        '<span class="ic">🌍</span><span class="tx">' + L('غرفة عامة', 'Public room') + '</span>' +
        '<b class="st">' + (on ? L('مفتوحة', 'Open') : L('مقفولة', 'Private')) + '</b></button>' : '') + '</div>';
    if (!on) return out;
    var mins = Math.max(0, Math.round((N.pub.until - Date.now()) / 60000));
    out += '<p class="m s">' + L('غرفة عامة', 'Public room') + ': ' + esc2(N.pub.name) + ' · ' +
      L('بتقفل بعد', 'closes in') + ' ' + mins + ' ' + L('دقيقة', 'min') + '</p>';
    out += '<div class="wrap">' + presetList().map(function (p2) {
      return '<button class="chip2" onclick="r2pubSay(\'' + p2 + '\')">' + p2 + '</button>';
    }).join('') + '</div>';
    if (N.says && N.says.length) {
      out += '<div class="wrap">' + N.says.map(function (m) {
        var who = (m.from === 'h') ? L('الهوست', 'Host') : (nameOf(m.from) || '');
        return '<span class="chip2">' + esc2(who) + ': ' + esc2(presetShow(m.text)) + '</span>';
      }).join('') + '</div>';
    }
    out += '<div class="wrap">' +
      [['bad', T4('لغة وحشة','Bad language','Langage grossier','Beleidigungen')], ['bully', T4('تنمر','Bullying','Harcèlement','Mobbing')], ['cheat', T4('غش','Cheating','Triche','Cheat')], ['other', T4('تاني','Other','Autre','Andere')]].map(function (r) {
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
      (isHost ? '<p class="m">' + L('ابعت الكود لصحابك', 'Send the code to your friends') + '</p>' : '') +
      '<h1 class="big" dir="ltr" style="letter-spacing:6px">' + esc2(N.code || '·····') + '</h1>' +
      '<div class="wrap">' +
      /* the invite is the host's: a guest gets the code to read and one thing to do */
      (isHost
        ? '<button class="b g" onclick="r2share()">' + (typeof ICO!=='undefined'?ICO.phone:'📲') + ' ' + L('ابعت اللينك', 'Share link') + '</button>' +
          '<button class="b" onclick="r2copy()">📋 ' + L('نسخ الكود', 'Copy code') + '</button>'
        : '<button class="b ' + (mine.ready ? '' : 'bl') + '" onclick="r2ready()">' + (mine.ready ? L('جاهز ✔', 'Ready ✔') : L('أنا جاهز', 'I am ready')) + '</button>') +
      '</div>' +
      /* players and Start sit above the settings: on a 360px screen the room used to
         open with the list and the Start button both below the fold */
      '<p class="m s">' + L('جاهزين', 'Ready') + ': <span dir="ltr" style="unicode-bidi:isolate">' + readyCount + ' / ' + N.ps.length + '</span></p>' +
      playerRows() +
      (isHost ? (typeof btn === 'function' ? btn(L('ابدأ', 'Start'), 'r2start()', 'bl') : '') +
        (N.ps.length < minP(N.game)
          ? '<p class="m s">' + L('محتاج ' + minP(N.game) + ' لاعبين على الأقل',
              'Needs at least ' + minP(N.game) + ' players') + '</p>'
          : '')
        : '<p class="m s">' + L('مستني الهوست يبدأ', 'Waiting for the host to start') + '</p>') +
      '<p class="m">' + L('اللعبة', 'Game') + '</p>' +
      (isHost
        ? '<div class="wrap">' + modes().map(function (m) {
            return '<button class="chip2 ' + (N.game === m[0] ? 'on' : '') + '" onclick="r2game(\'' + m[0] + '\')">' + modeIcon(m[0]) + modeName(m[0]) + '</button>';
          }).join('') + '</div>'
        : '<p style="font-weight:800">' + modeIcon(N.game) + modeName(N.game) + '</p>') +
      (isHost
        ? '<div class="wrap">' + cats().map(function (c) {
            return '<button class="chip2 ' + (N.cat === c ? 'on' : '') + '" onclick="r2cat(\'' + c + '\')">' + c + '</button>';
          }).join('') + '</div>' +
          '<div class="wrap r2set">' +
            (N.game === 'imp'
              ? '<button class="r2chip ' + (N.diff ? 'on' : '') + '" onclick="r2diff(' + (N.diff ? 'false' : 'true') + ')">' +
                  '<span class="ic">🔀</span><span class="tx">' + L('الامبوستر ياخد كلمة مختلفة', 'Imposter gets a different word') + '</span>' +
                  '<b class="st">' + (N.diff ? L('شغال', 'On') : L('مقفول', 'Off')) + '</b></button>'
              : '') +
            '<button class="r2chip ' + (rolesOn() ? 'on' : '') + '" onclick="r2rolesOpen()">' +
              '<span class="ic">🎭</span><span class="tx">' + T4('الأدوار','Roles','Rôles','Rollen') + '</span>' +
              '<b class="st">' + rolesSummary() + '</b></button>' +
          '</div>' +
          (N.roleMenu ? rolesMenu() : '') +
          (N.game === 'imp' ? '<p class="m s">' + (N.diff ? L('الامبوستر بيشوف كلمة تانية قريبة', 'The imposter sees a different, close word') : L('الامبوستر بيشوف «أنت برّه»', 'The imposter sees "you are out"')) + '</p>' : '')
        : '<p class="m">' + L('الفئة', 'Category') + ': ' + esc2(N.cat) + '</p>' +
          (rolesOn() && N.game !== 'gw' ? '<p class="m s">' + L('إعدادات الهوست', 'Host settings') + ': ' + L('الأدوار', 'Roles') + ': ' + rolesSummary() + '</p>' : '')) +
      '<div class="wrap" style="gap:6px;align-items:center"><input type="text" id="r2my" maxlength="20" value="' + esc2(N.me.name || '') + '" style="max-width:200px;text-align:center"><button class="t" onclick="r2rename()">' + T4('غيّر الاسم', 'Change name', 'Changer de nom', 'Namen ändern') + '</button></div>' +
      pubBox() +
      (N.err ? '<p class="e">' + esc2(N.err) + '</p>' : '') +
      (N.game === 'mil' && N.ps.length > 1
        ? '<p class="m s">' + L('المليون بتتلعب واحد واحد — اللي مش دوره بيستنى الجولة',
            'Millionaire runs one player at a time - everyone else waits their turn') + '</p>'
        : '') +
      (N.ps.length > maxP(N.game)
        ? '<p class="m s">' + L('المود ده لـ ' + maxP(N.game) + ' لاعبين — اللي زيادة بيتفرج الجولة دي',
            'This mode is for ' + maxP(N.game) + ' players - anyone extra watches this round') + '</p>'
        : '') +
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
      /* the twin's name comes from another phone: escape it before it lands in the card */
      var twNm = esc2(sec.twin || '?');
      tip = L('شريكك: ' + twNm + ' — متصوّتش عليه.', 'Your twin: ' + twNm + ' - never vote for them.');
    } else {
      cardHtml = '<div class="card">' + esc2(sec.word || '') + '</div>';
    }
    var body = seen ? cardHtml
      : '<div class="card" style="font-size:22px">' + L('دوس عشان تشوف كلمتك — وحدك', 'Tap to see your word, alone') + '</div>';
    V(head() +
      '<p class="m">' + L('الجولة', 'Round') + ' ' + N.round + ' · ' + L('شافوا كلمتهم', 'Seen') + ': <span dir="ltr" style="unicode-bidi:isolate">' + (N.seenCount || 0) + ' / ' + N.ps.length + '</span>' + '</p>' +
      body +
      (seen && tip ? '<p class="m s" style="max-width:340px">' + tip + '</p>' : '') +
      (!seen ? '<button class="b bl" onclick="r2reveal()">' + L('اعرض كلمتي', 'Show my word') + '</button>'
        : '<button class="b" onclick="r2seen()">' + L('شفتها ✔', 'Seen it ✔') + '</button>') +
      '<p class="m s">' + L('متبصش على موبايل حد تاني', 'Do not look at anyone else’s phone') + '</p>');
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
      '<p class="m">' + L('صوّت', 'Vote') + ' · <span dir="ltr" style="unicode-bidi:isolate">' + Object.keys(N.votes).length + ' / ' + N.ps.length + '</span></p>' +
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
    botLater(botMilStep, 250);
    var st = null;
    try { st = window.MILROOM.state(); } catch (e) {}
    if (!st) return viewLobby();
    /* a guest's id lives on N.me, not on N.id, so this used to look up undefined and
       tell a player who was really in the round that it had started without him */
    var me = (N.role === 'host') ? 'h' : (N.id || N.me.id);
    /* the reveal sounds the offline screen makes: a rising one for a right answer, a
       falling one for a wrong one. Once per question. */
    try {
      if (st.phase === 'rev' && N.milRev !== st.i) {
        N.milRev = st.i;
        var myA = st.answers ? st.answers[me] : null;
        var right = (myA != null) && st.opts && st.opts[myA] && st.opts[myA].ok;
        if (typeof msnd === 'function') msnd(right ? 'ok' : 'bad');
      }
      if (st.phase === 'q' && N.milRev !== st.i) N.milRev = -1;
    } catch (e) {}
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
    botLater(botOopsStep, 200);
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
    /* the round says who it is against: the opponent's name was only visible while they
       were asking, so at the start of a round there was no name on screen at all */
    var who = '<p class="m">' + L('شخصيتك', 'Your character') + ': <b>' + esc2(mine) + '</b>' +
      (oppName ? ' · ' + L('بتلعب ضد', 'against') + ' <b>' + esc2(oppName) + '</b>' : '') + '</p>';

    if (v.over) {
      /* the offline trophy screen: the winner, the guess that ended it, then the two
         characters side by side */
      var won = v.winner === me;
      var oppChar = (v.oppSecret !== null && chars[v.oppSecret]) ? chars[v.oppSecret].n : '';
      var rev = v.revealed || {};
      var gName = (rev.guess !== null && rev.guess !== undefined && chars[rev.guess]) ? chars[rev.guess].n : '';
      var guesser = rev.by ? (rev.by === me ? L('انت', 'You') : esc2(nameOf(rev.by))) : '';
      var winLine = won ? L('كسبت! 🏆', 'You win! 🏆') : (esc2(nameOf(v.winner)) + ' ' + L('كسب! 🏆', 'wins! 🏆'));
      V('<div class="og" style="--oc:#8B5CF6;color:#fff;padding:22px 12px">' +
        '<h1 class="big bn">🏆</h1><h2>' + winLine + '</h2>' +
        (gName ? '<p style="font-size:14px">' + guesser + ' ' + L('خمّن', 'guessed') + ' ' + esc2(gName) + ' — ' +
          (rev.correct ? L('تخمين صح ✔', 'correct guess ✔') : L('تخمين غلط ✘', 'wrong guess ✘')) + '</p>' : '') +
        '</div>' +
        '<div class="gwgs">' +
        (gName ? '<div><small>' + L('اللي اتخمّن', 'Guessed') + '</small><div class="gwt big"><div class="f">' + gwAv(rev.guess) + '<span>' + esc2(gName) + '</span></div></div></div>' : '') +
        '<div><small>' + T4('شخصية الخصم', 'Their character', 'Son personnage', 'Seine Figur') + '</small><div class="gwt big"><div class="f">' + gwAv(v.oppSecret) + '<span>' + esc2(oppChar) + '</span></div></div></div>' +
        '</div>' +
        '<div class="wrap">' + (N.role === 'host' ? (typeof btn === 'function' ? btn(L('جولة جديدة', 'New round'), 'r2start()', 'bl') : '') : '<p class="m s">' + L('مستني الهوست', 'Waiting for the host') + '</p>') + '</div>');
      return;
    }

    var kept = '';
    if (v.lastOpp && qs[v.lastOpp.qid]) {
      kept = '<div class="gwqb">' + esc2(oppName) + ' ' + L('سأل', 'asked') + ': ' + esc2(qs[v.lastOpp.qid][1]) +
        '<b class="' + (v.lastOpp.v ? 'y' : 'n') + '">' + (v.lastOpp.v ? L('أيوه ✔', 'Yes ✔') : L('لأ ✘', 'No ✘')) + '</b></div>';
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
      body = '<p class="m">' + esc2(oppName) + ' ' + L('بيفكر… 🤔', 'is thinking… 🤔') + '</p>' +
        '<p class="m s">' + L('سألت', 'You asked') + ': <b>' + esc2(qs[v.pending.qid] ? qs[v.pending.qid][1] : '') + '</b></p>';
    } else if (myTurn) {
      var asked = v.asked || [];
      /* the questions come grouped by category, like the offline sheet */
      var cats = [], byCat = {};
      qs.forEach(function (q, i) {
        var key = String(q[0]).split('.')[0];
        if (!byCat[key]) { byCat[key] = []; cats.push(key); }
        byCat[key].push(i);
      });
      if (!N.gwCat || !byCat[N.gwCat]) N.gwCat = cats[0];
      var catLabel = function (key) {
        try {
          var c = (typeof GWC !== 'undefined' ? GWC : []).filter(function (x) { return x.id === key; })[0];
          if (c && c.l) return c.l;
        } catch (e) {}
        var q0 = qs[byCat[key][0]];
        return q0 ? String(q0[1]).split(':')[0] : key;
      };
      var catChips = cats.map(function (key) {
        return '<button class="chip2 ' + (N.gwCat === key ? 'on' : '') + '" style="font-size:13px" onclick="r2gwCat(\'' + key + '\')">' + esc2(catLabel(key)) + '</button>';
      }).join('');
      var chips = (byCat[N.gwCat] || []).map(function (i) {
        if (asked.indexOf(i) >= 0) return '';
        return '<button class="chip2" style="font-size:14px" onclick="r2gwAsk(' + i + ')">' + esc2(qs[i][1]) + '</button>';
      }).join('');
      body = '<h2>' + L('دورك — اسأل سؤال', 'Your turn - ask a question') + '</h2>' +
        '<div class="wrap" style="max-height:8vh;overflow:auto">' + catChips + '</div>' +
        '<div class="wrap" style="max-height:30vh;overflow:auto">' + chips + '</div>';
    } else {
      body = '<p class="m">' + L('دور', 'Turn') + ': ' + esc2(oppName) + ' — ' + L('مستني', 'waiting') + '</p>';
    }

    var board = v.board || [];
    /* the same face grid the offline game draws: same art, same names, same dimming */
    var grid = '';
    try { grid = gwGrid('gwgrid', '').replace(/gwTap\(/g, 'r2gwTap('); } catch (e) { grid = ''; }
    if (!grid) {
      grid = '<div class="wrap" style="max-height:26vh;overflow:auto">' + chars.map(function (c, i) {
        return board.indexOf(i) >= 0 ? '' : '<button class="chip2" style="font-size:13px;padding:6px 10px" onclick="r2gwTap(' + i + ')">' + esc2(c.n) + '</button>';
      }).join('') + '</div>';
    }
    var offCount = 0;
    var offs = {};
    for (var bi = 0; bi < board.length; bi++) offs[board[bi]] = 1;
    for (var oi in offs) { if (offs[oi]) offCount++; }
    for (var mi in (N.gwOff || {})) { if (N.gwOff[mi] && !offs[mi]) offCount++; }
    var bar = '';
    if (N.gwConf != null && chars[N.gwConf]) {
      bar = '<p style="width:100%;font-weight:800">' + L('تخمّن إنها ', 'Guess it is ') + esc2(chars[N.gwConf].n) + '؟</p>' +
        '<button class="b g" onclick="r2gwConfirm()">' + L('تأكيد التخمين', 'Confirm guess') + '</button>' +
        '<button class="t" onclick="r2gwGuessMode(false)">' + L('إلغاء', 'Cancel') + '</button>';
    } else if (N.gwGuess) {
      bar = '<p class="m s">' + L('دوس على الشخصية اللي تظن إنها شخصية خصمك', 'Tap the character you think is theirs') + '</p>' +
        '<button class="t" onclick="r2gwGuessMode(false)">' + L('رجوع', 'Back') + '</button>';
    } else if (myTurn) {
      bar = '<button class="b bl" onclick="r2gwGuessMode(true)">' + L('خمّن 🎯', 'Guess 🎯') + '</button>';
    }
    /* the offline board, piece for piece: the coloured board, the top bar with whose turn it
       is and your own character, the question bubble, then the full face grid */
    var barTxt = v.over ? '' : (myTurn ? L('دورك', 'Your turn') : L('دور ', 'Turn ') + esc2(oppName));
    V('<div class="gwb" style="background:var(--card)">' +
      '<div class="gwh"><b>' + barTxt + '</b>' +
      /* both players sit in the header, like the offline round shows who it is against:
         your own character card, then the opponent's name with their initial */
      '<span class="gwside">' +
      '<span class="gwme"><span class="gwmf">' + (v.secret != null ? gwAv(v.secret) : '') + '</span>' + esc2(mine) + '</span>' +
      (oppName ? '<span class="gwme gwop"><span class="gwmf gwoi">' + esc2(String(oppName).trim().charAt(0)) + '</span><span class="gwnm">' + esc2(oppName) + '</span></span>' : '') +
      '</span></div>' +
      '<div id="gwq" class="gwq">' + kept + '</div>' +
      grid +
      '<p class="m s">' + L('الوجوه اللي فاضلة عندك', 'Faces you still have') + ': ' + (chars.length - offCount) + '</p>' +
      (N.gwGuess ? '' : '<p class="m s">' + L('دوس على وش عشان تشيله، ودوس تاني عشان يرجعه', 'Tap a face to cross it out, tap again to bring it back') + '</p>') +
      body + bar + '</div>' +
      '<p class="m s">🎭 ' + L('خمّن الشخصية', 'Guess Who') + ' · <b dir="ltr">' + esc2(N.code) + '</b></p>');
    try {
      var mineOff = N.gwOff || {};
      var gridEl = document.getElementById('gwgrid');
      [].slice.call(document.querySelectorAll('#gwgrid .gwt')).forEach(function (e, k) {
        if (offs[k] || mineOff[k]) e.classList.add('off');
        if (N.gwGuess) e.classList.add('gs');
      });
      /* whose turn it is, on the board itself: the offline round tints the board per player */
      if (gridEl) gridEl.classList.toggle('theirturn', !myTurn && !v.over);
    } catch (e) {}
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
      '<h1 class="big" style="color:var(--red)">' + esc2(N.impLeft || nameOf(N.impId)) + '</h1>' +
      '<p>' + L('الكلمة', 'Word') + ': <b>' + esc2(N.word) + '</b></p>' +
      '<div class="jzt"><div class="jzt-h">' + L('التصويت', 'Votes') + '</div>' + rows + '</div>' +
      (N.role === 'host' ? (typeof btn === 'function' ? btn(L('جولة جديدة', 'New round'), 'r2start()', 'bl') : '') : '<p class="m s">' + L('مستني الهوست', 'Waiting for the host') + '</p>'));
    try { JZ.play('roundend'); } catch (e) {}
  }

  function viewWait() {
    V(head() +
      (N.err ? '<p class="e">' + esc2(N.err) + '</p>' : '<p class="m">' + L('بنحاول نوصل للغرفة…', 'Connecting to the room…') + '</p>') +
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
    /* all four modes start a round; the old "not wired into the preview" line was
       still telling hosts that Oops and Millionaire do not work */
    N.err = '';
    /* a public room is listed under the game it is playing: re-publish on every change,
       or the World filter keeps hiding it under the tag it was first opened with.
       Imposter has no World, so switching to it takes the room off the list. */
    try {
      if (N.pub && N.pub.on) {
        if (N.game === 'imp') pubSet(false, '');
        else lobbyOpen(N.code, N.pub.name, N.ps.length, N.game);
      }
    } catch (e) {}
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
  /* tapping a face: cross it out (the player's own marks, never the result), or in
     guess mode pick it and ask for confirmation, the way the offline round does */
  window.r2gwTap = function (i) {
    if (!N.gw || N.gw.over) return;
    if (N.gwGuess) { N.gwConf = i; render(); return; }
    if (!N.gwOff) N.gwOff = {};
    if (N.gwOff[i]) delete N.gwOff[i]; else N.gwOff[i] = 1;
    beep(520, 0.03); buzz(6);
    render();
  };
  window.r2gwCat = function (k) { N.gwCat = k; render(); };
  window.r2gwGuessMode = function (on) {
    N.gwGuess = !!on;
    if (!on) N.gwConf = null;
    render();
  };
  window.r2gwConfirm = function () {
    var i = N.gwConf;
    N.gwGuess = false; N.gwConf = null;
    if (i != null) r2gwGuess(i);
  };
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
    try { if (N.botWatch) { clearInterval(N.botWatch); N.botWatch = null; } } catch (e) {}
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
  window.r2pubToggle = function () {
    if (N.role !== 'host') return;
    var names = (function () {
      try {
        if (LANG4 === 'fr') return ['Salon de la bande', 'Salon rapide', 'Salon des rires', 'Salon défi', 'Salon des amis', 'Salon de nuit'];
        if (LANG4 === 'de') return ['Crew-Raum', 'Schneller Raum', 'Lachraum', 'Herausforderungs-Raum', 'Freundes-Raum', 'Nachtraum'];
        if (LANG4 === 'tr') return ['Ekip odası', 'Hızlı oda', 'Kahkaha odası', 'Meydan okuma odası', 'Arkadaş odası', 'Gece odası'];
        if (LANG4 !== 'ar') return ['Squad room', 'Quick room', 'Laugh room', 'Challenge room', 'Friends room', 'Night room'];
      } catch (e) {}
      return ['غرفة الشلة', 'غرفة سريعة', 'غرفة الضحك', 'غرفة التحدي', 'غرفة الأصحاب', 'غرفة الليل'];
    })();
    pubSet(!N.pub.on, N.pub.name || names[Math.floor(Math.random() * names.length)]);
  };
  window.r2pubSay = function (t2) { pubSay(t2); };
  window.r2pubRep = function (r) { pubReport(r); try { if (window.JZ2) JZ2.cue('coin'); } catch (e) {} };
  window.r2pubBlock = function (id) { pubBlock(id); };
  window.R2PUB = { set: pubSet, say: pubSay, block: pubBlock, report: pubReport, list: lobbyList, presets: PRESETS, isPublic: function () { return !!N.pub.on; } };

  /* ------------------------------------------------------------ public rooms */
  function lobbyOpen(code, name, count, game) {
    try { fetch(LOBBY + '/lobby/open', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code, name: name, count: count, game: game || N.game || 'imp' }) }).catch(function () {}); } catch (e) {}
  }
  function lobbyBeat(code, count) {
    try { fetch(LOBBY + '/lobby/beat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code, name: '', count: count }) }).catch(function () {}); } catch (e) {}
  }
  function lobbyClose(code) {
    try { fetch(LOBBY + '/lobby/close', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code }) }).catch(function () {}); } catch (e) {}
  }
  /* Register the room in the lobby and confirm it is actually listed. A write the
     relay drops on the first press would otherwise leave a room that looks public
     but is invisible to everybody else, so the press retries on its own instead of
     asking the host to toggle twice. */
  function lobbyHas(rooms, code) {
    for (var i = 0; i < rooms.length; i++) { if (rooms[i] && rooms[i].code === code) return true; }
    return false;
  }
  function pubOpenNow(tries) {
    tries = tries || 0;
    if (!N.pub || !N.pub.on || N.role !== 'host') return;
    lobbyOpen(N.code, N.pub.name, N.ps.length, N.game);
    setTimeout(function () {
      if (!N.pub || !N.pub.on || N.role !== 'host') return;
      lobbyList(function (rooms) {
        if (!N.pub || !N.pub.on || N.role !== 'host') return;
        if (lobbyHas(rooms, N.code)) return;
        if (tries < 2) { pubOpenNow(tries + 1); return; }
        /* still not listed: the relay is not taking writes right now. The 20s
           heartbeat re-registers on its own, so the host does nothing. */
      });
    }, 900 + tries * 500);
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
        /* every third beat, make sure the room is still in the listing: a dropped
           registration heals without the host noticing anything */
        N.beatN = (N.beatN || 0) + 1;
        if (N.beatN % 3 === 0) {
          lobbyList(function (rooms) {
            if (!N.pub.on || N.role !== 'host') return;
            if (!lobbyHas(rooms, N.code)) lobbyOpen(N.code, N.pub.name, N.ps.length, N.game);
          });
        }
        lobbyBeat(N.code, N.ps.length);
      } catch (e) {}
    }, 20000);
  }

  /* the host makes the room public, or takes it back to private */
  function pubSet(on, name) {
    if (N.role !== 'host') return;
    if (on && !pubOk(N.game)) return;
    if (!N.pub) N.pub = { on: false, name: '', until: 0 };
    N.pub = { on: !!on, name: on ? (name || N.pub.name || 'غرفة') : '', until: on ? (Date.now() + PUB_MAX) : 0 };
    if (on) pubOpenNow(0); else lobbyClose(N.code);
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
      // a link with a code joins straight away, but only with a name this device typed
      var nm = '';
      try { nm = store('r2name') || JSON.parse(localStorage.getItem('isq_name') || '""') || ''; } catch (e) {}
      /* with no name saved here, the room screen opens with the code already filled so the
         player types a name first: auto-joining with nothing put every link guest in the
         room as "لاعب"/"Player" and the seat kept that name for the rest of the round */
      if (!nm) { try { roomsHome(); } catch (e) {} return; }
      try { guestJoin(q, nm); } catch (e) { roomsHome(); }
    }, 700);
  } catch (e) {}

  try { window.R2DEBUG = N; } catch (e) {}
  try { loadBlocks(); } catch (e) {}
})();
