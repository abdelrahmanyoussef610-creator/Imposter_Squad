/* مساعد إمبوستر سكواد — واجهة المحادثة */
(function () {
  'use strict';

  var API = 'https://isq-ai.abdelrahmanyoussef610-d05.workers.dev';

  var T = {
    ar: {
      dir: 'rtl', code: 'AR',
      title: 'كاثرين',
      sub: 'مساعدة إمبوستر سكواد — نفس اللي جوه اللعبة',
      placeholder: 'اكتب سؤالك هنا…',
      send: 'إرسال',
      label: 'اكتب رسالتك',
      back: 'رجوع للعبة',
      newChat: 'محادثة جديدة',
      lang: 'تغيير اللغة',
      foot: 'ردود ذكاء اصطناعي وممكن تغلط. مفيش رسايل بتتسجل ومفيش كوكيز.',
      hello: 'أهلاً! أنا كاثرين 🤖 مساعدة إمبوستر سكواد، نفس المساعدة اللي جوه اللعبة. اسأليني عن أي حاجة في اللعبة — القواعد، الكوينز، الأونلاين، الأصحاب — أو أي سؤال تاني: شرح درس، كود، أفكار فيديوهات.',
      chips: ['إزاي ألعب إمبوستر سكواد؟', 'إيه الفرق بين الأمبوستر والقنبلة؟', 'إزاي أجيب كوينز؟', 'اكتبلي كابشن تيك توك للعبة'],
      thinking: 'بيفكر…',
      copy: 'نسخ',
      copied: 'اتنسخ ✓',
      errRate: 'استنى شوية بين الرسايل. جرّب تاني بعد دقيقة.',
      errQuota: 'المساعد وصل لحد الرسايل بتاع النهاردة. جرّب تاني بكرة إن شاء الله.',
      errBusy: 'المساعد مشغول دلوقتي. جرّب تاني بعد شوية.',
      errNet: 'مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني.',
      errLong: 'الرسالة طويلة أوي. اختصرها شوية.',
      errEmpty: 'اكتب حاجة الأول.'
    },
    en: {
      dir: 'ltr', code: 'EN',
      title: 'Catherine',
      sub: 'Imposter Squad assistant — the same one inside the game',
      placeholder: 'Type your question…',
      send: 'Send',
      label: 'Type your message',
      back: 'Back to the game',
      newChat: 'New chat',
      lang: 'Change language',
      foot: 'AI answers can be wrong. Nothing you type is stored, no cookies.',
      hello: "Hey! I'm Catherine 🤖 the Imposter Squad assistant, the same one inside the game. Ask me anything about the game (rules, coins, online, friends) or anything else: explain a topic, code, video ideas.",
      chips: ['How do I play Imposter Squad?', "What's the difference between Imposter and Bomb?", 'How do I get coins?', 'Write a TikTok caption for the game'],
      thinking: 'Thinking…',
      copy: 'Copy',
      copied: 'Copied ✓',
      errRate: 'Give it a moment between messages. Try again in a minute.',
      errQuota: "The assistant has hit today's message limit. Try again tomorrow.",
      errBusy: 'The assistant is busy right now. Try again in a bit.',
      errNet: "Can't reach the server. Check your connection and try again.",
      errLong: 'That message is too long. Shorten it a bit.',
      errEmpty: 'Type something first.'
    },
    tr: {
      dir: 'ltr', code: 'TR',
      title: 'Catherine',
      sub: 'Imposter Squad yardımcısı — oyunun içindekiyle aynı',
      placeholder: 'Sorunu buraya yaz…',
      send: 'Gönder',
      label: 'Mesajını yaz',
      back: 'Oyuna dön',
      newChat: 'Yeni sohbet',
      lang: 'Dili değiştir',
      foot: 'Yapay zekâ yanıtları yanlış olabilir. Yazdıkların kaydedilmez, çerez yok.',
      hello: "Merhaba! Ben Catherine 🤖 Imposter Squad yardımcısı, oyunun içindekiyle aynıyım. Bana oyunla ilgili her şeyi sor (kurallar, altın, çevrimiçi, arkadaşlar) ya da başka bir şey: bir konuyu anlat, kod, video fikirleri.",
      chips: ['Imposter Squad nasıl oynanır?', 'Hilekâr ile Bomba arasındaki fark ne?', 'Nasıl altın kazanırım?', 'Oyun için bir TikTok açıklaması yaz'],
      thinking: 'Düşünüyor…',
      copy: 'Kopyala',
      copied: 'Kopyalandı ✓',
      errRate: 'Mesajlar arasında biraz bekle. Bir dakika sonra tekrar dene.',
      errQuota: 'Yardımcı bugünkü mesaj sınırına ulaştı. Yarın tekrar dene.',
      errBusy: 'Yardımcı şu anda meşgul. Birazdan tekrar dene.',
      errNet: 'Sunucuya ulaşılamıyor. Bağlantını kontrol edip tekrar dene.',
      errLong: 'Bu mesaj çok uzun. Biraz kısalt.',
      errEmpty: 'Önce bir şey yaz.'
    }
  };

  var MAXLEN = 800, MAXTURNS = 8, TIMEOUT = 45000;

  var log = document.getElementById('log');
  var chips = document.getElementById('chips');
  var form = document.getElementById('composer');
  var input = document.getElementById('in');
  var sendBtn = document.getElementById('send');
  var langBtn = document.getElementById('langBtn');
  var newBtn = document.getElementById('newChat');

  var lang = 'ar';
  try { var _al = localStorage.getItem('isq_ai_lang'); if (_al === 'en' || _al === 'tr') lang = _al; } catch (e) {}
  var history = [];
  var busy = false;
  var t = T[lang];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function applyLang(next) {
    lang = next;
    t = T[lang];
    try { localStorage.setItem('isq_ai_lang', lang); } catch (e) {}
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
    document.getElementById('t-title').textContent = t.title;
    document.getElementById('t-sub').textContent = t.sub;
    document.getElementById('t-foot').textContent = t.foot;
    document.getElementById('lbl-in').textContent = t.label;
    document.getElementById('back').setAttribute('aria-label', t.back);
    document.getElementById('newChat').setAttribute('aria-label', t.newChat);
    document.getElementById('newChat').title = t.newChat;
    langBtn.setAttribute('aria-label', t.lang);
    langBtn.title = t.lang;
    langBtn.textContent = t.code;
    input.placeholder = t.placeholder;
    input.setAttribute('aria-label', t.label);
    sendBtn.textContent = t.send;
    renderChips();
    var hint = document.querySelector('.row.ai .bubble[data-hello]');
    if (hint) hint.textContent = t.hello;
    var th = document.querySelector('.row.ai .thinking-label');
    if (th) th.textContent = t.thinking;
    document.querySelectorAll('.copy').forEach(function (b) { b.textContent = t.copy; });
  }

  function renderChips() {
    chips.innerHTML = '';
    if (history.length) { chips.hidden = true; return; }
    chips.hidden = false;
    t.chips.forEach(function (text) {
      var b = el('button', null, text);
      b.type = 'button';
      b.addEventListener('click', function () {
        input.value = text;
        autosize();
        submit();
      });
      chips.appendChild(b);
    });
  }

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function addUser(text) {
    var row = el('div', 'row me');
    var b = el('div', 'bubble', text);
    b.setAttribute('dir', 'auto');
    row.appendChild(b);
    log.appendChild(row);
    scrollDown();
  }

  function addAI(text) {
    var row = el('div', 'row ai');
    row.dataset.ai = '1';
    var b = el('div', 'bubble', text);
    b.setAttribute('dir', 'auto');
    row.appendChild(b);
    var meta = el('div', 'meta');
    var cp = el('button', 'copy', t.copy);
    cp.type = 'button';
    cp.addEventListener('click', function () {
      var done = function () { cp.textContent = t.copied; setTimeout(function () { cp.textContent = t.copy; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(b.textContent).then(done, function () {});
      } else {
        var r = document.createRange();
        r.selectNodeContents(b);
        var s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
        try { document.execCommand('copy'); done(); } catch (e) {}
        s.removeAllRanges();
      }
    });
    meta.appendChild(cp);
    row.appendChild(meta);
    log.appendChild(row);
    scrollDown();
    return { row: row, bubble: b };
  }

  function addError(text) {
    var row = el('div', 'row ai');
    var b = el('div', 'bubble err', text);
    b.setAttribute('dir', 'auto');
    row.appendChild(b);
    log.appendChild(row);
    scrollDown();
  }

  function addTyping() {
    var row = el('div', 'row ai');
    row.dataset.typing = '1';
    var b = el('div', 'bubble');
    b.appendChild(el('span', 'thinking-label', t.thinking));
    var d = el('span', 'dots');
    d.appendChild(el('i')); d.appendChild(el('i')); d.appendChild(el('i'));
    b.appendChild(document.createTextNode(' '));
    b.appendChild(d);
    row.appendChild(b);
    log.appendChild(row);
    scrollDown();
    return row;
  }

  function autosize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  }

  function errText(code) {
    if (code === 'rate') return t.errRate;
    if (code === 'quota') return t.errQuota;
    if (code === 'long') return t.errLong;
    if (code === 'busy') return t.errBusy;
    return t.errBusy;
  }

  function submit() {
    if (busy) return;
    var text = input.value.replace(/\s+$/, '');
    if (!text.trim()) { input.focus(); return; }
    if (text.length > MAXLEN) { addError(t.errLong); return; }

    input.value = '';
    autosize();
    addUser(text);
    history.push({ role: 'user', content: text });
    if (history.length > MAXTURNS) history = history.slice(-MAXTURNS);
    renderChips();

    busy = true;
    sendBtn.disabled = true;
    var typing = addTyping();

    var ctrl = (window.AbortController) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, TIMEOUT);

    fetch(API + '/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history, lang: lang }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      return res.json().then(function (data) { return { ok: res.ok, status: res.status, data: data }; },
        function () { return { ok: res.ok, status: res.status, data: {} }; });
    }).then(function (r) {
      clearTimeout(timer);
      if (typing.parentNode) typing.parentNode.removeChild(typing);
      if (r.ok && r.data && typeof r.data.reply === 'string' && r.data.reply) {
        addAI(r.data.reply);
        history.push({ role: 'assistant', content: r.data.reply });
        if (history.length > MAXTURNS) history = history.slice(-MAXTURNS);
      } else {
        addError(errText(r.data && r.data.error));
        if (history.length && history[history.length - 1].role === 'user') history.pop();
      }
    }).catch(function () {
      clearTimeout(timer);
      if (typing.parentNode) typing.parentNode.removeChild(typing);
      addError(t.errNet);
      if (history.length && history[history.length - 1].role === 'user') history.pop();
    }).then(function () {
      busy = false;
      sendBtn.disabled = false;
      input.focus();
    });
  }

  function reset() {
    log.innerHTML = '';
    history = [];
    var row = el('div', 'row ai');
    var b = el('div', 'bubble', t.hello);
    b.setAttribute('dir', 'auto');
    b.dataset.hello = '1';
    row.appendChild(b);
    log.appendChild(row);
    renderChips();
    input.focus();
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      submit();
    }
  });
  input.addEventListener('input', function () {
    autosize();
    if (input.value.length > MAXLEN) input.value = input.value.slice(0, MAXLEN);
  });

  langBtn.addEventListener('click', function () { applyLang(lang === 'ar' ? 'en' : (lang === 'en' ? 'tr' : 'ar')); });
  newBtn.addEventListener('click', function () { if (!busy) reset(); });

  applyLang(lang);
  reset();
})();
