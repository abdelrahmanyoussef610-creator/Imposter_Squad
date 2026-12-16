/* store2.js - the checkout screen that opens when the player taps a coin pack.
   The pack list itself is untouched: this only replaces what a pack tap does.
   Structure follows the checkout page he sent: the chosen item row with its price on
   the right, a "choose how to pay" section with a two-segment switch, the accepted
   payment marks, one large green button and a short terms line.
   Paymob (card / mobile wallet) is the provider. The account is not ready, so the
   final step is inert: no charge, no fake success, an honest "coming soon" state. */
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

  var PAY = 'card';
  var cur = null;

  function price(p) { return ar() ? (p.price + ' جنيه') : ('EGP ' + p.price + '.00'); }

  function marks() {
    return '<div class="s2-marks">' +
      '<span class="s2-mk visa">VISA</span>' +
      '<span class="s2-mk mc"><i></i><i></i></span>' +
      '<span class="s2-mk meeza">meeza</span>' +
      '<span class="s2-mk vf">vodafone\ncash</span>' +
      '<span class="s2-more">' + T('وأكتر', 'and more') + '</span></div>';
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
      '<p class="s2-help">' + T('تقدر تدفع بالكارت أو بالمحفظة على الموبايل، والاتنين عن طريق Paymob.', 'You can pay by card or with your mobile wallet, both through Paymob.') + '</p>' +
      '<div class="s2-seg" role="tablist">' +
        '<button class="s2-segbtn' + (PAY === 'card' ? ' on' : '') + '" onclick="s2pay(\'card\')" role="tab">💳 ' + T('بطاقة', 'Card') + '</button>' +
        '<button class="s2-segbtn' + (PAY === 'wallet' ? ' on' : '') + '" onclick="s2pay(\'wallet\')" role="tab">📱 ' + T('محفظة موبايل', 'Mobile wallet') + '</button>' +
      '</div>' +
      '<div class="s2-box">' +
        '<p class="s2-boxline">' + (PAY === 'card'
          ? T('ادفع بكارت Visa أو Mastercard أو Meeza.', 'Pay with Visa, Mastercard or Meeza.')
          : T('ادفع من Vodafone Cash أو أي محفظة موبايل.', 'Pay from Vodafone Cash or any mobile wallet.')) + '</p>' +
        marks() +
        '<button class="s2-go' + (live() ? '' : ' soon') + '" onclick="s2go()">' +
          (live() ? T('المتابعة بالدفع عبر Paymob', 'Continue with Paymob') : T('الدفع قريبًا', 'Paying opens soon')) +
        '</button>' +
        '<p class="s2-terms">' + T('الدفع لسه مش متاح. أول ما يفتح هتكمل على صفحة Paymob الآمنة وترجع للعبة على طول.',
                                     'Paying is not open yet. Once it opens you will finish on Paymob\'s secure page and come straight back to the game.') + '</p>' +
      '</div>';
    try { V(head + strip + item + pay); } catch (e) {}
  }

  window.s2pay = function (k) { PAY = (k === 'wallet') ? 'wallet' : 'card'; view(); };
  window.s2go = function () {
    try { coinToast(T('الدفع لسه مش متاح — قريبًا', 'Paying is not open yet - coming soon')); } catch (e) {}
  };
  window.storeCheckout = function (id) {
    var p = packs().filter(function (x) { return x.id === id; })[0];
    if (!p) { try { storeOpen(); } catch (e) {} return; }
    cur = p; PAY = 'card'; view();
  };

  /* a pack tap opens the checkout instead of doing nothing */
  try {
    window.storeBuy = function (id) { window.storeCheckout(id); };
  } catch (e) {}
})();
