/* store2.js - the coin store checkout, laid out like the checkout page he sent:
   a pack list with the price on the right, a "choose how to pay" section with a
   two-segment switch, the accepted-payment marks, one big green button and a terms
   line. Payment is NOT connected: the button never charges, never shows success, and
   says plainly that paying opens soon. Bilingual AR/EN, one column at 390px. */
(function () {
  'use strict';
  if (window.__STORE2) return;
  window.__STORE2 = 1;

  function ar() { try { return LANG4 === 'ar'; } catch (e) { return true; } }
  function en() { return !ar(); }
  function T(a, e) { return ar() ? a : e; }
  function esc2(s) { try { return esc(String(s)); } catch (e) { return String(s).replace(/[&<>"]/g, ''); } }
  function packs() { try { return STORE_PACKS || []; } catch (e) { return []; } }
  function live() { try { return !!STORE_LIVE; } catch (e) { return false; } }
  function coins() { try { return COINS; } catch (e) { return 0; } }
  function nf(n) { try { return Number(n).toLocaleString('en-US'); } catch (e) { return String(n); } }

  var PAY = 'card';   // card | wallet
  /* every word that depends on his decision sits here, so a change is one line */
  var CFG2 = {
    provider: '',                       // the payment provider name - empty until he confirms one
    segA: { ar: 'بطاقة', en: 'Card' },  // toggle labels, pending
    segB: { ar: 'محفظة', en: 'Wallet' },
    cta: { ar: 'كمّل الدفع', en: 'Continue to payment' },
    note: { ar: 'الدفع لسه مش متاح.', en: 'Paying is not open yet.' }
  };

  function price(p) {
    return en() ? ('EGP ' + p.price + '.00') : (p.price + ' جنيه');
  }

  function packRow(p) {
    var tag = p.tag ? '<span class="s2-tag">' + T('أفضل قيمة', 'Best value') + '</span>' : '';
    return '<button class="s2-row' + (p.tag ? ' best' : '') + '" onclick="s2pick(\'' + p.id + '\')" data-pack="' + p.id + '">' +
      '<span class="s2-ico">🪙</span>' +
      '<span class="s2-main">' +
        '<span class="s2-name">' + nf(p.coins) + ' ' + T('كوين', 'coins') + tag + '</span>' +
        '<span class="s2-sub">' + T('تتضاف لرصيدك على طول', 'added to your balance right away') + '</span>' +
      '</span>' +
      '<span class="s2-price">' +
        '<b>' + price(p) + '</b>' +
        '<small>' + T('مرة واحدة', 'one-time') + '</small>' +
      '</span></button>';
  }

  function marks() {
    return '<div class="s2-marks">' +
      '<span class="s2-mk visa">VISA</span>' +
      '<span class="s2-mk mc"><i></i><i></i></span>' +
      '<span class="s2-mk meeza">meeza</span>' +
      '<span class="s2-mk vf">vodafone\ncash</span>' +
      '<span class="s2-more">' + T('وأكتر', 'and more') + '</span>' +
      '</div>';
  }

  function page() {
    var list = packs();
    var sel = sel || null;
    var chosen = sel ? list.filter(function (p) { return p.id === sel; })[0] : null;
    var body =
      '<div class="s2-head">' +
        '<button class="s2-back" onclick="shopOpen()" aria-label="' + T('رجوع', 'Back') + '">←</button>' +
        '<h1>' + T('الدفع', 'Checkout') + '</h1>' +
      '</div>' +
      '<div class="s2-note">🪙 ' + T('رصيدك الحالي', 'Your balance') + ': <b>' + nf(coins()) + '</b> ' + T('كوين', 'coins') + '</div>' +
      '<div class="s2-list">' + list.map(packRow).join('') + '</div>' +
      '<h2 class="s2-h2">' + T('اختار طريقة الدفع', 'Choose how to pay') + '</h2>' +
      '<p class="s2-help">' + (CFG2.provider
        ? T('تقدر تدفع بالكارت أو بالمحفظة على الموبايل، كله عن طريق ' + CFG2.provider + '.', 'You can pay by card or with your mobile wallet, all through ' + CFG2.provider + '.')
        : T('تقدر تدفع بالكارت أو بالمحفظة على الموبايل.', 'You can pay by card or with your mobile wallet.')) + '</p>' +
      '<div class="s2-seg" role="tablist">' +
        '<button class="s2-segbtn' + (PAY === 'card' ? ' on' : '') + '" onclick="s2pay(\'card\')" role="tab">💳 ' + T(CFG2.segA.ar, CFG2.segA.en) + '</button>' +
        '<button class="s2-segbtn' + (PAY === 'wallet' ? ' on' : '') + '" onclick="s2pay(\'wallet\')" role="tab">📱 ' + T(CFG2.segB.ar, CFG2.segB.en) + '</button>' +
      '</div>' +
      '<div class="s2-box">' +
        '<p class="s2-boxline">' + (PAY === 'card'
          ? T('ادفع بكارت Visa أو Mastercard أو Meeza.', 'Pay with Visa, Mastercard or Meeza.')
          : T('ادفع من محفظة Vodafone Cash أو غيرها.', 'Pay from Vodafone Cash or another wallet.')) + '</p>' +
        marks() +
        '<button class="s2-go' + (live() ? '' : ' soon') + '" onclick="s2go()">' +
          (chosen
            ? T(CFG2.cta.ar + ' — ' + price(chosen), CFG2.cta.en + ' — ' + price(chosen))
            : T('اختار باقة الأول', 'Pick a pack first')) +
        '</button>' +
        '<p class="s2-terms">' + T(CFG2.note.ar + ' أول ما يفتح، هتكمل على صفحة دفع آمنة وترجع للعبة على طول.',
                                     CFG2.note.en + ' Once it opens you will finish on a secure payment page and come straight back to the game.') + '</p>' +
      '</div>';
    return body;
  }

  var sel = null;

  function render() {
    try { V(page()); } catch (e) {}
  }

  window.s2pick = function (id) { sel = id; render(); };
  window.s2pay = function (k) { PAY = (k === 'wallet') ? 'wallet' : 'card'; render(); };
  window.s2go = function () {
    /* never charges, never fakes success */
    try {
      if (!sel) { coinToast(T('اختار باقة الأول', 'Pick a pack first')); return; }
      coinToast(T('الدفع لسه مش متاح — قريبًا', 'Paying is not open yet - coming soon'));
    } catch (e) {}
  };

  /* take over the store page */
  try {
    window.storeOpen = function () { sel = null; PAY = 'card'; render(); };
  } catch (e) {}
})();
