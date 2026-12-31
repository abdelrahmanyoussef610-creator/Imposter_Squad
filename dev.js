/* Developer panel. Nothing here decides who sees it: the page asks the server, the server
   checks the signed-in account's verified token, and only then answers with data. If the
   answer is not "ok", no panel is created and no data exists in the page. */
(function () {
  'use strict';
  var PANEL = null, TEXT = null, MSG = null, LOG = null, TIMER = null, BUSY = false, TOKEN = null;

  function build() {
    if (PANEL && PANEL.parentNode) return PANEL;
    PANEL = document.createElement('div');
    PANEL.id = 'devpanel';
    PANEL.setAttribute('role', 'status');
    PANEL.style.cssText = [
      'position:fixed', 'z-index:2147483000', 'left:8px', 'bottom:8px',
      'max-width:min(320px,calc(100vw - 16px))',
      'background:rgba(8,12,26,.94)', 'color:#EEF1FB', 'border:1px solid rgba(255,213,74,.55)',
      'border-radius:12px', 'padding:9px 11px', 'font:12px/1.45 ui-monospace,Menlo,monospace',
      'box-shadow:0 10px 30px rgba(0,0,0,.5)', 'direction:ltr', 'text-align:left',
      'white-space:pre-wrap'
    ].join(';');

    TEXT = document.createElement('div');
    PANEL.appendChild(TEXT);

    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:6px;margin-top:8px;align-items:center';
    var inp = document.createElement('input');
    inp.type = 'number'; inp.min = '1'; inp.max = '100000'; inp.value = '500';
    inp.setAttribute('aria-label', 'coins to add');
    inp.style.cssText = 'width:74px;padding:3px 5px;border-radius:7px;border:1px solid rgba(255,213,74,.5);background:#0b1020;color:inherit;font:inherit';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '+ coins';
    btn.style.cssText = 'padding:4px 9px;border-radius:7px;border:1px solid rgba(255,213,74,.6);background:rgba(255,213,74,.15);color:inherit;font:inherit;cursor:pointer';
    btn.onclick = function () { addCoins(Number(inp.value) || 0, btn); };
    row.appendChild(inp); row.appendChild(btn);
    PANEL.appendChild(row);

    /* Coins for another player, by their username. The username is turned into the
       player's account id here, with this signed-in browser's own Firestore read (the
       same lookup the friends screen uses); the server then records the grant against
       that id. Nothing about the lookup is trusted by the server beyond the id shape. */
    var row2 = document.createElement('div');
    row2.style.cssText = 'display:flex;gap:6px;margin-top:6px;align-items:center';
    var who = document.createElement('input');
    who.type = 'text'; who.maxLength = '16'; who.placeholder = 'username';
    who.setAttribute('aria-label', 'player username');
    who.style.cssText = 'flex:1;min-width:0;padding:3px 5px;border-radius:7px;border:1px solid rgba(255,213,74,.5);background:#0b1020;color:inherit;font:inherit;text-transform:lowercase';
    var amt = document.createElement('input');
    amt.type = 'number'; amt.min = '1'; amt.max = '100000'; amt.value = '500';
    amt.setAttribute('aria-label', 'coins to give');
    amt.style.cssText = 'width:70px;padding:3px 5px;border-radius:7px;border:1px solid rgba(255,213,74,.5);background:#0b1020;color:inherit;font:inherit';
    var give = document.createElement('button');
    give.type = 'button';
    give.textContent = 'give';
    give.style.cssText = btn.style.cssText;
    give.onclick = function () { giveCoins(who.value, Number(amt.value) || 0, give); };
    row2.appendChild(who); row2.appendChild(amt); row2.appendChild(give);
    PANEL.appendChild(row2);

    MSG = document.createElement('div');
    MSG.style.cssText = 'margin-top:6px;color:#9AA3B2;min-height:1em';
    PANEL.appendChild(MSG);

    LOG = document.createElement('div');
    LOG.style.cssText = 'margin-top:4px;color:#7f8896;font-size:11px';
    PANEL.appendChild(LOG);

    document.body.appendChild(PANEL);
    return PANEL;
  }

  /* The panel is for the owner's own checks. It never sits over a room or a round:
     while one is on screen it steps out of the way, for everyone including the owner,
     and comes back when the player is out of the game again. */
  var PLAY_SEL = '#app .mpill, #app .qcard, #app .jzt, #app #opawns, #app .r2set, #app .r3world';
  function inPlay() {
    try { return !!document.querySelector(PLAY_SEL); } catch (e) { return false; }
  }
  function syncPlay() {
    try {
      if (PANEL) PANEL.style.display = inPlay() ? 'none' : '';
      var dl = document.getElementById('devcheckline');
      if (dl) dl.style.display = inPlay() ? 'none' : '';
    } catch (e) {}
  }
  var OBS = null;
  function watchPlay() {
    try {
      if (OBS) return;
      var app = document.getElementById('app');
      if (!app) return;
      OBS = new MutationObserver(function () { syncPlay(); });
      OBS.observe(app, { childList: true, subtree: true });
      syncPlay();
    } catch (e) {}
  }

  function paint(d) {
    var imp = (typeof window.__devImp === 'function') ? window.__devImp() : null;
    var lines = [];
    lines.push('DEV  ' + (d.who && d.who.name ? d.who.name : 'owner'));
    lines.push('imposter: ' + (imp && imp.name ? imp.name + ' (' + imp.where + ')' : '-'));
    lines.push('online: ' + (d.online && d.online.players != null ? d.online.players + ' players / ' + d.online.rooms + ' rooms' : 'n/a'));
    lines.push('visits: ' + (d.visits && d.visits.today != null ? d.visits.today + ' today / ' + d.visits.total + ' total' : 'n/a'));
    build();
    TEXT.textContent = lines.join('\n');
    watchPlay();
    syncPlay();
  }

  function hide() {
    if (PANEL && PANEL.parentNode) PANEL.parentNode.removeChild(PANEL);
    PANEL = null; TEXT = null; MSG = null; LOG = null;
  }

  function say(msg, colour) {
    try { if (!MSG) build(); MSG.textContent = String(msg); MSG.style.color = colour || '#9AA3B2'; } catch (e) {}
  }

  /* The username is the only player name that is unique, so it is what a grant is aimed
     at. handles/{username} holds {uid}; that document is readable by any signed-in
     browser (the friends screen reads it the same way). */
  async function handleUid(h) {
    try {
      if (typeof fbReady === 'function') await fbReady();
      var db = (typeof FBDB !== 'undefined') ? FBDB : null;
      if (!db) return null;
      var snap = await db.collection('handles').doc(h).get();
      if (!snap || !snap.exists) return null;
      var d = snap.data() || {};
      return String(d.uid || '') || null;
    } catch (e) { return null; }
  }

  async function giveCoins(name, n, btn) {
    var h = String(name == null ? '' : name).trim().toLowerCase().replace(/^@/, '');
    if (!h) { say('type the player username first', '#FFB4B4'); return; }
    if (!/^[a-z0-9_]{3,16}$/.test(h)) { say('usernames are 3-16 letters, numbers or _', '#FFB4B4'); return; }
    if (!(n > 0)) { say('amount must be more than 0', '#FFB4B4'); return; }
    if (!TOKEN) { say('not signed in', '#FFB4B4'); return; }
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = '...';
    try {
      var uid = await handleUid(h);
      if (!uid) { say('no player has the username "' + h + '"', '#FFB4B4'); return; }
      var r = await fetch('/dev/give', {
        method: 'POST',
        headers: { authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json' },
        body: JSON.stringify({ add: n, uid: uid, handle: h })
      });
      var d = await r.json();
      if (d && d.ok) {
        say('gave ' + d.added + ' to ' + h + (d.waiting > 0 ? ' (' + d.waiting + ' waiting for their next open)' : ''), '#9BE3A6');
        loadGrants();
      } else {
        say('refused: ' + ((d && d.err) || ('http ' + r.status)), '#FFB4B4');
      }
    } catch (e) {
      say('failed: ' + (e && e.name ? e.name : 'error'), '#FFB4B4');
    } finally {
      btn.disabled = false; btn.textContent = old;
    }
  }

  /* The last few grants, so a wrong entry can be seen. An asterisk means the player has
     not opened the game since, so the coins are still waiting for them. */
  async function loadGrants() {
    if (!TOKEN) return;
    try {
      var r = await fetch('/dev/give', { headers: { authorization: 'Bearer ' + TOKEN }, cache: 'no-store' });
      if (!r.ok) return;
      var d = await r.json();
      if (!d || !d.ok) return;
      if (!LOG) build();
      var list = d.grants || [];
      if (!list.length) { if (LOG) LOG.textContent = 'no coins given yet'; return; }
      if (LOG) LOG.textContent = 'last: ' + list.map(function (g) {
        return (g.handle || '?') + ' +' + g.amount + (g.claimed ? '' : '*');
      }).join(', ');
    } catch (e) {}
  }

  async function token() {
    try {
      var u = (typeof window.fbUser === 'function') ? window.fbUser() : null;
      if (!u) return null;
      return await u.getIdToken();
    } catch (e) { return null; }
  }

  async function addCoins(n, btn) {
    if (!(n > 0) || !TOKEN) return;
    var old = btn.textContent;
    btn.disabled = true; btn.textContent = '...';
    try {
      var r = await fetch('/dev/coins', {
        method: 'POST',
        headers: { authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json' },
        body: JSON.stringify({ add: n })
      });
      var d = await r.json();
      if (d && d.ok) {
        if (typeof window.__devSetCoins === 'function') window.__devSetCoins(d.coins);
        btn.textContent = '+' + d.added + ' ok';
      } else {
        btn.textContent = 'refused';
      }
    } catch (e) {
      btn.textContent = 'failed';
    } finally {
      setTimeout(function () { btn.disabled = false; btn.textContent = old; }, 1800);
    }
  }

  /* Sign-in is restored a moment after the page loads, so the first check usually runs
     with no user yet. While there is no signed-in user we look again every three seconds
     instead of waiting for the half-minute tick; once a user exists the normal cadence
     takes over and a refused answer is not retried faster than before. */
  var FAST = null;
  function fastOn() { if (!FAST) FAST = setInterval(tick, 3000); }
  function fastOff() { if (FAST) { clearInterval(FAST); FAST = null; } }

  async function tick() {
    if (BUSY) return;
    BUSY = true;
    try {
      TOKEN = await token();
      if (!TOKEN) { hide(); fastOn(); return; }
      var r = await fetch('/dev/status', { headers: { authorization: 'Bearer ' + TOKEN }, cache: 'no-store' });
      if (!r.ok) { hide(); fastOff(); return; }
      var d = await r.json();
      if (!d || !d.ok) { hide(); fastOff(); return; }
      paint(d);
      if (!LOG || !LOG.textContent) loadGrants();
      fastOff();
    } catch (e) {
      hide();
    } finally {
      BUSY = false;
    }
  }

  function start() {
    if (TIMER) clearInterval(TIMER);
    watchPlay();
    tick();
    TIMER = setInterval(tick, 30000);
  }


  /* devcheck — preview diagnostic only. With ?devcheck=1 in the URL this prints one
     short grey line saying why the panel is or is not there: whether the page has a
     signed-in user, the HTTP status of /dev/status, and the body's ok/err. It prints
     no token and no email, it never creates the panel, and with no such parameter the
     page behaves exactly as before. */
  var DCQ = /(?:^|[?&])devcheck=1(?:&|$)/.test(location.search);
  var DCTRY = 0, DCDONE = false;

  function dcEl() {
    var el = document.getElementById('devcheckline');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'devcheckline';
    el.style.cssText = [
      'position:fixed', 'z-index:2147483000', 'left:8px', 'right:8px', 'bottom:6px',
      'font:11px/1.45 ui-monospace,Menlo,monospace', 'color:#9AA3B2',
      'background:rgba(8,12,26,.88)', 'border:1px solid rgba(255,255,255,.14)',
      'border-radius:8px', 'padding:5px 8px', 'direction:ltr', 'text-align:left',
      'white-space:pre-wrap', 'pointer-events:none'
    ].join(';');
    document.body.appendChild(el);
    return el;
  }

  function dcSafe(v) {
    return String(v == null ? '' : v).replace(/[^\s@]+@[^\s@]+/g, '<email>').slice(0, 48);
  }

  function dcWrite(s) { try { dcEl().textContent = 'devcheck  ' + s; } catch (e) {} }

  async function dcRun() {
    if (!DCQ) return;
    DCTRY++;
    var u = null;
    try { u = (typeof window.fbUser === 'function') ? window.fbUser() : null; } catch (e) { u = null; }
    if (!u) {
      dcWrite('user: no  |  /dev/status: not called (no user)  |  try ' + DCTRY);
      return;
    }
    var tk = null;
    try { tk = await u.getIdToken(); } catch (e) {
      dcWrite('user: yes  |  token: failed (' + dcSafe(e && e.code || e && e.name || 'error') + ')  |  try ' + DCTRY);
      return;
    }
    if (!tk) { dcWrite('user: yes  |  token: empty  |  try ' + DCTRY); return; }
    try {
      var r = await fetch('/dev/status', { headers: { authorization: 'Bearer ' + tk }, cache: 'no-store' });
      var body = 'ok=-';
      try { var d = await r.json(); body = 'ok=' + String(d && d.ok) + (d && d.err ? ' err=' + dcSafe(d.err) : ''); }
      catch (e) { body = 'body: not json'; }
      dcWrite('user: yes  |  token: ok  |  /dev/status: ' + r.status + '  ' + body + '  |  try ' + DCTRY);
      DCDONE = true;
    } catch (e) {
      dcWrite('user: yes  |  token: ok  |  /dev/status: request failed (' + dcSafe(e && e.name || 'error') + ')  |  try ' + DCTRY);
    }
  }

  function dcStart() {
    if (!DCQ) return;
    dcRun();
    var t = setInterval(function () {
      if (DCDONE || DCTRY >= 10) { clearInterval(t); if (!DCDONE) setInterval(dcRun, 30000); return; }
      dcRun();
    }, 3000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dcStart);
  else dcStart();
})();
