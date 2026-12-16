/* store2.js - the checkout screen that opens when the player taps a coin pack.
   The pack list itself is untouched: this only replaces what a pack tap does.
   Structure follows the checkout page he sent: the chosen item row with its price on
   the right, a "choose how to pay" section with a two-segment switch, the accepted
   payment marks, one large green button and a short terms line.
   XPay is the provider: its hosted checkout is reached by one payment link per pack
   (https://checkout.xpay.app/p/plink_...). The account does not exist yet, so every
   link below is empty and the final step stays inert: no charge, no fake success,
   an honest "coming soon" state. */
(function () {
  'use strict';
  if (window.__STORE2) return;
  window.__STORE2 = 1;

  function ar() { try { return LANG4 === 'ar'; } catch (e) { return true; } }
  function T(a, e) { return ar() ? a : e; }
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s).replace(/[&<>"]/g, ''); } }
  function packs() { try { return STORE_PACKS || []; } catch (e) { return []; } }
  function live() { try { return !!STORE_LIVE; } catch (e) { return false; } }
  function coins() { try { return COINS; } catch (e) { return 0; } }
  function nf(n) { try { return Number(n).toLocaleString('en-US'); } catch (e) { return String(n); } }

  /* XPay payment links, one per coin pack.
     Where a real link comes from: the XPay dashboard, Products, the pack, "Payment
     link" - it looks like https://checkout.xpay.app/p/plink_XXXXXXXX. Paste it into
     the matching id below and nothing else has to change. An empty string keeps that
     pack's button inert with an honest message instead of a dead link. */
  var XPAY_LINKS = {
    c200: '',
    c450: '',
    c1000: '',
    c2200: '',
    c5000: ''
  };

  var PAY = 'card';
  var cur = null;

  function price(p) { return ar() ? (p.price + ' جنيه') : ('EGP ' + p.price); }

  function marks() {
    return '<div class="s2-marks">' +
      '<span class="s2-mk meeza">meeza</span>' +
      '<span class="s2-mk visa">VISA</span>' +
      '<span class="s2-mk et">etisalat\ncash</span>' +
      '<span class="s2-mk vf">vodafone\ncash</span>' +
      '</div>';
  }

  function view() {
    var p = cur;
    if (!p) { try { storeOpen(); } catch (e) {} return; }
    var head =
      '<div class="s2-head">' +
        '<button class="s2-back" onclick="storeOpen()" aria-label="' + T('رجوع', 'Back') + '">←</button>' +
        '<h1>' + T('الدفع', 'Checkout') + '</h1>' +
      '</div>';
    var strip = '<div class="s2-strip">🪙 ' + T('رصيدك الحالي', 'Your balance') + ': <b>' + nf(coins()) + '</b> ' + T('كوين', 'coins') + '</div>';
    var item =
      '<div class="s2-item">' +
        '<span class="s2-ico">🪙</span>' +
        '<span class="s2-main">' +
          '<span class="s2-name">' + nf(p.coins) + ' ' + T('كوين', 'coins') + (p.tag ? '<span class="s2-tag">' + T('أفضل قيمة', 'Best value') + '</span>' : '') + '</span>' +
          '<span class="s2-sub">' + T('تتضاف لرصيدك على طول', 'added to your balance right away') + '</span>' +
        '</span>' +
        '<span class="s2-price"><b>' + price(p) + '</b><small>' + T('مرة واحدة', 'one-time') + '</small></span>' +
      '</div>' +
      '<div class="s2-bullets">' +
        '<div><i></i>' + T('دفعة واحدة، من غير تجديد', 'One payment, no renewal') + '</div>' +
        '<div><i></i>' + T('الكوينز بتوصل على طول بعد الدفع', 'Coins arrive right after payment') + '</div>' +
      '</div>';
    var pay =
      '<h2 class="s2-h2">' + T('اختار طريقة الدفع', 'Choose how to pay') + '</h2>' +
      '<p class="s2-help">' + T('تقدر تدفع بالكارت أو بالمحفظة على الموبايل، والاتنين عن طريق XPay.', 'You can pay by card or with your mobile wallet, both through XPay.') + '</p>' +
      '<div class="s2-seg" role="tablist">' +
        '<button class="s2-segbtn' + (PAY === 'card' ? ' on' : '') + '" onclick="s2pay(\'card\')" role="tab">💳 ' + T('ميزة / فيزا', 'Meeza / Visa') + '</button>' +
        '<button class="s2-segbtn' + (PAY === 'wallet' ? ' on' : '') + '" onclick="s2pay(\'wallet\')" role="tab">📱 ' + T('اتصالات / فودافون كاش', 'Etisalat / Vodafone Cash') + '</button>' +
      '</div>' +
      '<div class="s2-box">' +
        '<p class="s2-boxline">' + (PAY === 'card'
          ? T('ادفع بكارت ميزة أو فيزا.', 'Pay with Meeza or Visa.')
          : T('ادفع باتصالات كاش أو فودافون كاش.', 'Pay with Etisalat Cash or Vodafone Cash.')) + '</p>' +
        marks() +
        '<button class="s2-go' + (link() ? '' : ' soon') + '" onclick="s2go()">' +
          (link() ? T('المتابعة للدفع عبر XPay', 'Continue to pay with XPay') : T('الدفع قريبًا', 'Paying opens soon')) +
        '</button>' +
        '<p class="s2-terms">' + (link()
          ? T('هتكمل على صفحة XPay الآمنة وترجع للعبة على طول. الدفع لسه بيتجرب.',
              'You will finish on XPay\'s secure page and come straight back to the game. Payment is still being tested.')
          : T('الدفع لسه مش متاح. أول ما يفتح هتكمل على صفحة XPay الآمنة وترجع للعبة على طول.',
              'Paying is not open yet. Once it opens you will finish on XPay\'s secure page and come straight back to the game.')) + '</p>' +
      '</div>';
    try { V(head + strip + item + pay); } catch (e) {}
  }

  function link() {
    if (!cur) return '';
    try { return (live() && XPAY_LINKS[cur.id]) ? String(XPAY_LINKS[cur.id]) : ''; } catch (e) { return ''; }
  }

  window.s2pay = function (k) { PAY = (k === 'wallet') ? 'wallet' : 'card'; view(); };
  window.s2go = function () {
    var u = link();
    if (u) { try { location.href = u; return; } catch (e) {} }
    try { coinToast(T('الدفع لسه مش متاح — قريبًا', 'Paying is not open yet - coming soon')); } catch (e) {}
  };
  window.storeCheckout = function (id) {
    var p = packs().filter(function (x) { return x.id === id; })[0];
    if (!p) { try { storeOpen(); } catch (e) {} return; }
    cur = p; PAY = 'card'; view();
  };

  /* the pack list itself is rendered by the game with a disabled "coming soon"
     button while STORE_LIVE is false, so nothing there is tappable. This makes each
     pack card open the checkout screen instead: presentation only, no coin logic and
     no charge. */
  function bindCards() {
    try {
      var all = [].slice.call(document.querySelectorAll('#app .dchc'));
      if (!all.length) return;
      /* .dchc is also the class the in-game shop uses, so only take the group of
         cards that sits together and carries the pack coin counts - that is the
         coin store grid, not a shop section */
      var byParent = {}, best = null;
      all.forEach(function (c) {
        var k = c.parentElement;
        if (!k) return;
        var key = all.indexOf(k) + ':' + (k.className || '');
        byParent[key] = byParent[key] || { parent: k, cards: [] };
        byParent[key].cards.push(c);
      });
      Object.keys(byParent).forEach(function (k) {
        var g = byParent[k];
        var hits = g.cards.filter(function (c) {
          var m = (c.innerText || '').match(/([0-9][0-9,]{1,})/);
          var n = m ? parseInt(m[1].replace(/,/g, ''), 10) : 0;
          return packs().some(function (x) { return Number(x.coins) === n; });
        }).length;
        if (hits >= 3 && (!best || hits > best.hits)) best = { cards: g.cards, hits: hits, parent: g.parent };
      });
      var cards = best ? best.cards : [];
      if (!cards.length) return;
      try { best.parent.classList.add('s2grid'); } catch (e) {}
      cards.forEach(function (card) {
        if (card.__s2) return;
        /* match the card to its pack by the coin count printed on it, never by
           position: the list can hold other cards (a toast, an extra tile) */
        var m = (card.innerText || '').match(/([0-9][0-9,]{1,})/);
        var coins = m ? parseInt(m[1].replace(/,/g, ''), 10) : 0;
        var p = packs().filter(function (x) { return Number(x.coins) === coins; })[0];
        if (!p) return;
        card.__s2 = 1;
        card.style.cursor = 'pointer';
        var b = card.querySelector('button');
        if (b) {
          b.disabled = false;
          b.removeAttribute('aria-disabled');
          b.style.opacity = '1';
          b.style.cursor = 'pointer';
          b.textContent = T('شوف الباكيت', 'View pack');
          b.addEventListener('click', function (ev) {
            if (ev) ev.stopPropagation();
            window.storeCheckout(p.id);
          });
        }
        card.addEventListener('click', function () { window.storeCheckout(p.id); });
      });
    } catch (e) {}
  }

  /* run the binding after every store list render */
  try {
    var _storeOpen = window.storeOpen;
    if (typeof _storeOpen === 'function') {
      window.storeOpen = function () {
        var r = _storeOpen.apply(this, arguments);
        setTimeout(bindCards, 0);
        return r;
      };
    }
  } catch (e) {}

  /* a pack tap opens the checkout instead of doing nothing */
  try {
    window.storeBuy = function (id) { window.storeCheckout(id); };
  } catch (e) {}
})();
