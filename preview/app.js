(function () {
  var CFG = window.APP_CONFIG || {};
  var TOPICS = window.TOPICS || [];
  var CURR = window.CURRICULUM || null;
  var app = document.getElementById('app');
  var state = { q: '' };
  /* زرار الشعار اللي بيتحط في هيدر كل شاشة ويرجّع للرئيسية */
  var LOGO_HTML = '<button class="logo logo-sm" id="logo-home" data-go="#/" aria-label="الرئيسية">' +
    '<span>إتعلم</span><span class="en">English</span></button>';

  /* splash: light page, ~2s progress bar, then a continue button.
     The app is already rendered underneath, so the wait costs nothing. */
  (function () {
    var sp = document.getElementById('splash');
    if (!sp) return;
    var bar = document.getElementById('sp-bar');
    var go = document.getElementById('sp-go');
    var tipEl = document.getElementById('sp-tip');
    var tips = window.SPLASH_TIPS || [];
    var verEl = document.getElementById('sp-ver');
    var DUR = 2000;

    if (verEl && CFG.version) verEl.textContent = 'v' + CFG.version;

    if (tipEl && tips.length) {
      /* shuffle bag: a random order of the whole pool, drawn one per launch,
         so no tip repeats until the pool is used up, and never twice in a row */
      var i = 0;
      try {
        var bag = JSON.parse(localStorage.getItem('sp_bag') || '[]');
        var last = parseInt(localStorage.getItem('sp_tip'), 10);
        if (!bag || !bag.length) {
          bag = [];
          for (var k = 0; k < tips.length; k++) bag.push(k);
          for (var m = bag.length - 1; m > 0; m--) {
            var r = Math.floor(Math.random() * (m + 1));
            var tmp = bag[m]; bag[m] = bag[r]; bag[r] = tmp;
          }
          if (bag.length > 1 && bag[bag.length - 1] === last) {
            var sw = bag[0]; bag[0] = bag[bag.length - 1]; bag[bag.length - 1] = sw;
          }
        }
        i = bag.pop();
        localStorage.setItem('sp_bag', JSON.stringify(bag));
        localStorage.setItem('sp_tip', String(i));
      } catch (e) {
        i = Math.floor(Math.random() * tips.length);
      }
      var tip = tips[i];
      if (typeof tip === 'string') tip = { ar: tip };
      function tipLine(cls, txt, ltr) {
        var d = document.createElement('div');
        d.className = cls;
        d.textContent = txt;
        if (ltr) d.setAttribute('dir', 'ltr');
        tipEl.appendChild(d);
      }
      tipEl.innerHTML = '';
      if (tip.ar) tipLine('sp-tip-ar', tip.ar, false);
      if (tip.en) tipLine('sp-tip-en', tip.en, true);
      if (tip.enAr) tipLine('sp-tip-enar', tip.enAr, false);
    }

    if (bar) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { bar.style.width = '100%'; });
      });
    }
    setTimeout(function () { if (go) go.classList.add('show'); }, DUR + 120);

    function hide() {
      sp.classList.add('hide');
      setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 340);
    }
    if (go) go.addEventListener('click', hide);
  })();

  /* ١.١٨: شاشة موافقة على سياسة الخصوصية — بتظهر أول مرة بس (ملاحظة مراجع هواوي) */
  (function () {
    var KEY = 'pp_ok_118';
    try { if (localStorage.getItem(KEY) === '1') return; } catch (e) { return; }
    var ov = document.createElement('div');
    ov.id = 'pp-gate';
    ov.innerHTML =
      '<div class="pp-card">' +
        '<div class="pp-ico"><svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 0 0-5 5v2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm0 2a3 3 0 0 1 3 3v2H9V7a3 3 0 0 1 3-3zm0 9a2 2 0 0 1 1 3.73V19a1 1 0 0 1-2 0v-2.27A2 2 0 0 1 12 13z"/></svg></div>' +
        '<h1>قبل ما تبدأ</h1>' +
        '<div class="pp-sub">سياسة الخصوصية — إتعلم English</div>' +
        '<ul>' +
          '<li>التطبيق مش بيجمع أي بيانات شخصية عنك، ومش بيطلب منك حساب.</li>' +
          '<li>مفيش إحصائيات ولا تتبّع ولا إعلانات.</li>' +
          '<li>التطبيق شغال أوفلاين. الإنترنت بيتستخدم بس عشان يسأل لو فيه نسخة أحدث.</li>' +
          '<li>أي حاجة بتتحفظ على جهازك، زي آخر موضوع فتحته، مش بتتبعت لأي مكان.</li>' +
        '</ul>' +
        '<button id="pp-ok">موافق</button>' +
        '<a class="pp-link" href="privacy.html">اقرأ السياسة الكاملة</a>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector('#pp-ok').addEventListener('click', function () {
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      /* إذن الإشعارات (أندرويد ١٣+) — في الويب مش موجود، فالسطر ده مش بيعمل حاجة */
      try { if (window.AndroidNotify && typeof window.AndroidNotify.requestPermission === 'function') window.AndroidNotify.requestPermission(); } catch (e) {}
      ov.classList.add('hide');
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 280);
    });
  })();

  var SPEAKER = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5a1 1 0 0 0 1 1h3l4.3 3.4a1 1 0 0 0 1.7-.8V5.9a1 1 0 0 0-1.7-.8L8 8.5H5a1 1 0 0 0-1 1z"/><path d="M17.2 8.4a1 1 0 0 1 1.4 0 5 5 0 0 1 0 7.1 1 1 0 0 1-1.4-1.4 3 3 0 0 0 0-4.3 1 1 0 0 1 0-1.4z"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24"><path d="M9.3 5.3a1 1 0 0 1 0 1.4L4.4 11.6H20a1 1 0 0 1 0 2H4.4l4.9 4.9a1 1 0 1 1-1.4 1.4l-6.3-6.3a1 1 0 0 1 0-1.4l6.3-6.3a1 1 0 0 1 1.4 0z" transform="scale(-1,1) translate(-24,0)"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function topicWords(t) {
    if (!t) return 0;
    if (t.groups) {
      var n = 0;
      for (var i = 0; i < t.groups.length; i++) n += t.groups[i].items.length;
      return n;
    }
    return t.items.length * (t.pair ? 2 : 1);
  }

  function currWords() {
    if (!CURR || !CURR.grades) return 0;
    var n = 0;
    for (var i = 0; i < CURR.grades.length; i++) n += CURR.grades[i].items.length;
    return n;
  }

  function topicsCount() {
    return TOPICS.length + (CURR ? 1 : 0);
  }

  function gradeById(id) {
    if (!CURR || !CURR.grades) return null;
    for (var i = 0; i < CURR.grades.length; i++) if (CURR.grades[i].id === id) return CURR.grades[i];
    return null;
  }

  function totalWords() {
    var n = currWords();
    for (var i = 0; i < TOPICS.length; i++) {
      if (TOPICS[i].id === 'core300') continue; /* كلمات مكررة من مواضيعها */
      n += topicWords(TOPICS[i]);
    }
    return n;
  }

  /* ============ ١.١٨: أي شيت بيتقفل بـX أو بالضغط بره أو بزر الرجوع ============ */
  var sheetStack = [];
  function openSheet(el) {
    if (!el || el.classList.contains('show')) return;
    el.classList.add('show');
    sheetStack.push(el);
    try { history.pushState({ italamSheet: 1 }, ''); } catch (e) {}
  }
  function closeSheet(el, skipHistory) {
    if (!el) return;
    el.classList.remove('show');
    var i = sheetStack.indexOf(el);
    if (i > -1) sheetStack.splice(i, 1);
    if (skipHistory) {
      /* الشيت بيتقفل عشان الصفحة بتتغيّر، فمش محتاجين نرجّع الهيستوري */
      try { if (history.state && history.state.italamSheet) history.replaceState(null, ''); } catch (e) {}
    } else {
      try { if (history.state && history.state.italamSheet) history.back(); } catch (e) {}
    }
  }
  function closeAllSheets(skipHistory) {
    while (sheetStack.length) closeSheet(sheetStack[sheetStack.length - 1], skipHistory);
  }
  window.addEventListener('popstate', function () {
    if (sheetStack.length) closeAllSheets(true);
  });

  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2000);
  }

  function speak(text, btn) {
    if (btn) {
      btn.classList.add('playing');
      setTimeout(function () { btn.classList.remove('playing'); }, 650);
    }
    if (window.AndroidTTS && typeof window.AndroidTTS.speak === 'function') {
      try { window.AndroidTTS.speak(text); return; } catch (e) {}
    }
    if (window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US'; u.rate = 0.9;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  function playWord(row, btn) {
    if (!row) return;
    var audio = row.getAttribute('data-audio') || '';
    if (btn) {
      btn.classList.add('playing');
      setTimeout(function () { btn.classList.remove('playing'); }, 650);
    }
    if (window.ITA) {
      var t = (location.hash || '#/').replace(/^#/, '');
      ITA.event('word_play', { topic: t, word: (row.getAttribute('data-speak') || row.textContent || '').trim().slice(0, 40) });
    }
    if (audio && window.AndroidAudio && typeof window.AndroidAudio.play === 'function') {
      try {
        if (window.AndroidAudio.play(audio)) return;
      } catch (e) {}
    }
    speak(row.getAttribute('data-speak') || '', null);
  }

  function openSocial(kind) {
    var url = (CFG.social || {})[kind] || '';
    if (!url) { toast('الرابط هيتضاف قريبًا'); return; }
    window.location.href = url;
  }

  /* ١.١٨: المواضيع المدموجة صوتها متولّد في مجلد المعاينة، والباقي بيقرا من مجلد الصوت الأصلي */
  var LOCAL_AUDIO = { 'sent-daily-all': 1, 'sent-kids-all': 1, 'sent-work-all': 1, 'sent-shop-all': 1,
                      'sent-travel-all': 1, 'sent-family-all': 1, 'sent-health-all': 1, 'sent-restaurant': 1 };
  function audioBase(topicId, index) {
    if (topicId == null || index == null) return '';
    var dir = LOCAL_AUDIO[topicId] ? 'audio/' : '../audio/';
    return dir + topicId + '/' + ('00' + index).slice(-3);
  }

  /* ============ ١.١٨: حفظ الكلمة والمحفوظات (تخزين محلي على الجهاز بس) ============ */
  var SAVED_KEY = 'italam_saved_118';
  var STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6L3.2 9.6l6.1-.9z"/></svg>';
  var SHARE = '<svg viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>';

  function loadSaved() {
    try { var a = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'); return (a && a.length !== undefined) ? a : []; }
    catch (e) { return []; }
  }
  function storeSaved(a) { try { localStorage.setItem(SAVED_KEY, JSON.stringify(a)); } catch (e) {} }
  function savedKey(tid, idx, side) { return String(tid) + '|' + idx + '|' + (side || ''); }
  function audioFor(tid, idx, side) {
    var b = audioBase(tid, idx);
    return b ? b + (side === 'b' ? 'b' : '') + '.mp3' : '';
  }
  function isSaved(k) {
    var a = loadSaved();
    for (var i = 0; i < a.length; i++) if (a[i] && a[i].k === k) return true;
    return false;
  }
  function toggleSavedRec(rec) {
    var a = loadSaved(), i;
    for (i = 0; i < a.length; i++) if (a[i] && a[i].k === rec.k) { a.splice(i, 1); storeSaved(a); return false; }
    a.push(rec); storeSaved(a); return true;
  }
  function updateFavCount() {
    var el = document.getElementById('fav-count');
    if (!el) return;
    var n = loadSaved().length;
    el.textContent = n ? String(n) : '';
    if (n) el.classList.remove('hide'); else el.classList.add('hide');
  }
  function favHtml(rec) {
    return '<button class="fav' + (isSaved(rec.k) ? ' on' : '') + '" data-fav="' + esc(JSON.stringify(rec)) + '" aria-label="حفظ الكلمة">' + STAR + '</button>';
  }
  function shrHtml(rec) {
    return '<button class="shr" data-share="' + esc(JSON.stringify(rec)) + '" aria-label="شارك الكلمة كصورة">' + SHARE + '</button>';
  }
  function playRec(rec, btn) {
    if (!rec) return;
    if (btn) {
      btn.classList.add('playing');
      setTimeout(function () { btn.classList.remove('playing'); }, 650);
    }
    if (rec.au && window.AndroidAudio && typeof window.AndroidAudio.play === 'function') {
      try { if (window.AndroidAudio.play(rec.au, rec.s || rec.w)) return; } catch (e) {}
    }
    speak(rec.s || rec.w || '', null);
  }

  /* ============ ١.١٨: مشاركة الكلمة كصورة (الكارت بيتولّد على الجهاز) ============ */
  var CARD_FONT = '"Cairo","Noto Sans Arabic","Noto Naskh Arabic","Segoe UI",Roboto,sans-serif';
  /* الخط لازم يكون متحمّل قبل رسم الكارت على الـcanvas، وإلا الكارت بيطلع بخط تاني */
  function ensureCardFont() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var weights = [500, 600, 700, 800], i, jobs = [];
    for (i = 0; i < weights.length; i++) {
      try { jobs.push(document.fonts.load(weights[i] + ' 40px "Cairo"', 'إتعلم English')); } catch (e) {}
    }
    jobs.push(document.fonts.load('400 20px "Cairo"', 'opportunity فرصة'));
    return Promise.all(jobs).catch(function () {});
  }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
    c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
    c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r);
    c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r);
    c.closePath();
  }
  function wrapLines(c, text, maxW, maxLines) {
    var words = String(text).split(/\s+/), lines = [], line = '', i;
    for (i = 0; i < words.length; i++) {
      if (!words[i]) continue;
      var test = line ? line + ' ' + words[i] : words[i];
      if (c.measureText(test).width > maxW && line) {
        lines.push(line);
        line = words[i];
        if (lines.length >= maxLines) { line = ''; break; }
      } else {
        line = test;
      }
    }
    if (line && lines.length < maxLines) lines.push(line);
    return lines;
  }
  function cardName(rec) {
    var base = String(rec && rec.w ? rec.w : 'word').replace(/[^\w\u0600-\u06FF-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24);
    return 'italam-english-' + (base || 'word') + '.png';
  }
  function buildWordCard(rec) {
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#12A79B'); g.addColorStop(1, '#08554F');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.06)';
    c.beginPath(); c.arc(W - 30, 80, 250, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(10, H - 50, 290, 0, Math.PI * 2); c.fill();

    var x = 72, y = 150, w = W - 144, h = 1050;
    c.save();
    c.shadowColor = 'rgba(3,30,28,.30)'; c.shadowBlur = 46; c.shadowOffsetY = 18;
    roundRect(c, x, y, w, h, 56); c.fillStyle = '#FFFFFF'; c.fill();
    c.restore();

    var cx = W / 2, innerW = w - 130;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';

    /* اسم الموضوع فوق */
    var label = rec.tp ? String(rec.tp) : 'كلمة إنجليزي';
    if (label.length > 48) label = label.slice(0, 47) + '…';
    c.direction = 'rtl';
    c.fillStyle = '#0E8F86';
    c.font = '700 33px ' + CARD_FONT;
    var lab = wrapLines(c, label, innerW, 1);
    c.fillText(lab[0] || '', cx, y + 104);

    /* قياس الكتل قبل الرسم */
    var word = String(rec.w || '');
    c.direction = 'ltr';
    var ws = word.length <= 10 ? 100 : word.length <= 18 ? 84 : word.length <= 30 ? 66 : 52;
    c.font = '800 ' + ws + 'px ' + CARD_FONT;
    var wlines = wrapLines(c, word, innerW, 3);
    var wLineH = ws * 1.2;

    var ar = String(rec.a || '');
    c.direction = 'rtl';
    var as = ar.length <= 22 ? 64 : ar.length <= 46 ? 52 : 44;
    c.font = '700 ' + as + 'px ' + CARD_FONT;
    var alines = wrapLines(c, ar, innerW, 3);
    var aLineH = as * 1.35;

    var pron = rec.t || '';
    var plines = [];
    if (pron) {
      c.font = '600 36px ' + CARD_FONT;
      plines = wrapLines(c, pron, innerW, 2);
    }
    var hint = rec.h || '';

    var gapWD = 46;
    var gapDA = 46;
    var gapAP = 26;
    var gapAH = 40;
    var blockH = wlines.length * wLineH + gapWD + 3 + gapDA + alines.length * aLineH;
    if (plines.length) blockH += gapAP + plines.length * 50;
    if (hint) blockH += gapAH + 34;

    var fy = y + h - 190;
    var top = y + 180, bottom = fy - 60;
    var cur = top + Math.max(0, (bottom - top - blockH) / 2);

    /* الكلمة الإنجليزية */
    c.direction = 'ltr';
    c.font = '800 ' + ws + 'px ' + CARD_FONT;
    c.fillStyle = '#12232B';
    for (var i = 0; i < wlines.length; i++) {
      c.fillText(wlines[i], cx, cur + wLineH * 0.78 + i * wLineH);
    }
    cur += wlines.length * wLineH;

    /* فاصل */
    cur += gapWD;
    c.strokeStyle = '#E6ECEF'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(cx - innerW / 2, cur); c.lineTo(cx + innerW / 2, cur); c.stroke();
    cur += 3 + gapDA;

    /* المعنى العربي */
    c.direction = 'rtl';
    c.font = '700 ' + as + 'px ' + CARD_FONT;
    c.fillStyle = '#3C5560';
    for (var j = 0; j < alines.length; j++) {
      c.fillText(alines[j], cx, cur + aLineH * 0.8 + j * aLineH);
    }
    cur += alines.length * aLineH;

    /* سطر النطق بالحروف */
    if (plines.length) {
      cur += gapAP;
      c.font = '600 36px ' + CARD_FONT;
      c.fillStyle = '#0E8F86';
      for (var k = 0; k < plines.length; k++) c.fillText(plines[k], cx, cur + 36 + k * 50);
      cur += plines.length * 50;
    }

    /* سطر المثال */
    if (hint) {
      cur += gapAH;
      c.direction = 'ltr';
      c.font = '500 30px ' + CARD_FONT;
      c.fillStyle = '#7B8D95';
      c.fillText(String(hint).slice(0, 60), cx, cur + 30);
    }

    /* اسم التطبيق تحت */
    c.strokeStyle = '#EDF2F3'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + 60, fy); c.lineTo(x + w - 60, fy); c.stroke();

    c.font = '800 62px ' + CARD_FONT;
    c.direction = 'rtl';
    var wAr = c.measureText('إتعلم').width;
    c.direction = 'ltr';
    c.font = '800 56px ' + CARD_FONT;
    var wEn = c.measureText('English').width;
    var gap = 22;
    var total = wAr + gap + wEn;
    var left = cx - total / 2;
    c.textAlign = 'left';
    c.fillStyle = '#C99A2E';
    c.fillText('English', left, fy + 112);
    c.direction = 'rtl';
    c.font = '800 62px ' + CARD_FONT;
    c.fillStyle = '#0B6F68';
    c.fillText('إتعلم', left + total, fy + 116);
    c.textAlign = 'center';
    c.direction = 'rtl';
    c.font = '500 30px ' + CARD_FONT;
    c.fillStyle = '#8A9BA3';
    c.fillText('تعلّم ترجمة الكلمات وطريقة النطق الصحيحة', cx, fy + 172);

    return cv.toDataURL('image/png');
  }

  function dataUrlToFile(url, name) {
    var parts = String(url).split(',');
    var mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/png';
    var bin = atob(parts[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new File([arr], name, { type: mime });
  }
  function downloadCard(rec, url) {
    try {
      var a = document.createElement('a');
      a.href = url; a.download = cardName(rec);
      document.body.appendChild(a); a.click();
      setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 900);
      toast('اتنزّلت الصورة');
    } catch (e) { toast('مش قادر أنزّل الصورة'); }
  }
  function shareCard(rec, url) {
    var name = cardName(rec);
    var line = (rec.w || '') + ' — ' + (rec.a || '');
    if (window.AndroidShare && typeof window.AndroidShare.shareImage === 'function') {
      try { if (window.AndroidShare.shareImage(url, line)) { toast('جاري المشاركة...'); return; } } catch (e) {}
    }
    var file = null;
    try { file = dataUrlToFile(url, name); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      try {
        var p = navigator.share({ files: [file], title: (CFG.appName || 'إتعلم English') });
        if (p && p.catch) p.catch(function () {});
        return;
      } catch (e) {}
    }
    downloadCard(rec, url);
  }
  function showShareCard(rec) {
    ensureCardFont().then(function () { drawShareCard(rec); });
  }
  function drawShareCard(rec) {
    var url;
    try { url = buildWordCard(rec); } catch (e) { toast('مش قادر أعمل الكارت'); return; }
    var m = document.getElementById('shm');
    if (!m) {
      m = document.createElement('div');
      m.id = 'shm'; m.className = 'sharemodal';
      m.innerHTML = '<div class="sm-bg"></div><div class="sm-sheet">' +
        '<button class="sheet-x" id="sm-x" aria-label="إغلاق">' +
          '<svg viewBox="0 0 24 24"><path d="M18.3 5.7a1 1 0 0 0-1.4 0L12 10.6 7.1 5.7a1 1 0 0 0-1.4 1.4l4.9 4.9-4.9 4.9a1 1 0 1 0 1.4 1.4l4.9-4.9 4.9 4.9a1 1 0 0 0 1.4-1.4L13.4 12l4.9-4.9a1 1 0 0 0 0-1.4z"/></svg>' +
        '</button>' +
        '<div class="menu-grab"></div>' +
        '<div class="sm-title">كارت الكلمة جاهز</div>' +
        '<img class="sm-img" alt="كارت الكلمة">' +
        '<div class="sm-acts">' +
          '<button class="sm-btn sm-primary" id="sm-share">مشاركة</button>' +
          '<button class="sm-btn sm-second" id="sm-save">تنزيل الصورة</button>' +
        '</div>' +
        '<div class="sm-note">على الموبايل بيفتح شيت المشاركة وتختار واتساب أو أي تطبيق. الكارت فيه اسم «إتعلم English».</div>' +
      '</div>';
      document.body.appendChild(m);
      m.querySelector('.sm-bg').addEventListener('click', function () { closeSheet(m); });
      m.querySelector('#sm-x').addEventListener('click', function () { closeSheet(m); });
    }
    m.querySelector('.sm-img').src = url;
    openSheet(m);
    m.querySelector('#sm-share').onclick = function () { shareCard(rec, url); };
    m.querySelector('#sm-save').onclick = function () { downloadCard(rec, url); };
  }

  /* ============ ١.١٨: كلمة اليوم ============ */
  var WOTD_KEY = 'italam_wotd_118';
  var wotdPoolCache = null;
  function wotdSettings() {
    var d = { on: false, h: 9, m: 0 };
    try {
      var s = JSON.parse(localStorage.getItem(WOTD_KEY) || 'null');
      if (s && typeof s === 'object') {
        d.on = !!s.on;
        if (typeof s.h === 'number') d.h = s.h;
        if (typeof s.m === 'number') d.m = s.m;
      }
    } catch (e) {}
    return d;
  }
  function saveWotdSettings(d) {
    try { localStorage.setItem(WOTD_KEY, JSON.stringify(d)); } catch (e) {}
    try {
      if (window.AndroidNotify && typeof window.AndroidNotify.schedule === 'function') {
        window.AndroidNotify.schedule(!!d.on, d.h, d.m);
      }
    } catch (e) {}
  }
  /* كلمة اليوم بتتختار من موضوع «كلمات أساسية» بس (٣٠٠ كلمة مختارة) */
  function wotdPool() {
    if (wotdPoolCache) return wotdPoolCache;
    var out = [], i, j, it, src = window.CORE_TOPIC;
    if (src && src.groups) {
      for (i = 0; i < src.groups.length; i++) {
        var g = src.groups[i].items;
        for (j = 0; j < g.length; j++) {
          it = g[j];
          if (!it || !it.w || !it.a) continue;
          out.push({ w: it.w, a: it.a, t: it.t || '', h: it.h || '', s: it.s || it.w,
                     au: it.au || '', k: it.k || '', tp: src.title });
        }
      }
    }
    if (!out.length) {
      /* احتياطي: لو ملف كلمات أساسية مش موجود لأي سبب */
      for (i = 0; i < TOPICS.length; i++) {
        var t = TOPICS[i];
        if (!t || t.id === 'letters' || t.id === 'core300') continue;
        var items = [];
        if (t.groups) { for (j = 0; j < t.groups.length; j++) items = items.concat(t.groups[j].items); }
        else if (t.items) { items = t.items; }
        for (j = 0; j < items.length; j++) {
          it = items[j];
          if (!it || !it.w || !it.a) continue;
          if (String(it.w).replace(/\s/g, '').length < 2) continue;
          if (String(it.w).length > 26 || String(it.w).split(/\s+/).length > 4) continue;
          out.push({ w: it.w, a: it.a, t: it.t || '', h: it.h || '', s: it.s || it.w,
                     tid: t.id, idx: j, tp: t.title || '' });
        }
      }
    }
    wotdPoolCache = out;
    return out;
  }
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  /* ============ ١.١٨: كلمة اليوم من قايمة مرتّبة (بالتابع، مش عشوائي) ============ */
  /* ٢٦ ديسمبر ٢٠٢٦ = يوم ١ في القايمة، وبعد آخر عنصر بنرجع للأول */
  var WOTD_START = new Date(2026, 11, 26);
  var wotdAudioMapCache = null;
  function wotdAudioMap() {
    if (wotdAudioMapCache) return wotdAudioMapCache;
    var m = {}, i, j, items, it, key;
    for (i = 0; i < TOPICS.length; i++) {
      var t = TOPICS[i];
      if (!t || t.id === 'letters') continue;
      items = [];
      if (t.groups) {
        var wi = 0;
        for (j = 0; j < t.groups.length; j++) {
          var g = t.groups[j];
          for (var k = 0; k < g.items.length; k++, wi++) items.push([g.items[k], wi]);
        }
      } else if (t.items) {
        for (j = 0; j < t.items.length; j++) items.push([t.items[j], j]);
      }
      for (j = 0; j < items.length; j++) {
        it = items[j][0];
        if (!it || !it.w) continue;
        key = String(it.w).toLowerCase();
        if (m[key]) continue;
        m[key] = {
          au: it.au || audioFor(t.id, items[j][1], ''),
          k: it.k || savedKey(t.id, items[j][1], ''),
          tp: t.title || ''
        };
      }
    }
    wotdAudioMapCache = m;
    return m;
  }
  var wotdRecsCache = null;
  function wotdRecs() {
    if (wotdRecsCache) return wotdRecsCache;
    var list = (window.WOTD_LIST && window.WOTD_LIST.length) ? window.WOTD_LIST : [];
    var map = wotdAudioMap();
    var out = [], i, w, a, hit;
    for (i = 0; i < list.length; i++) {
      w = list[i] && list[i][0];
      a = list[i] && list[i][1];
      if (!w || !a) continue;
      hit = map[String(w).toLowerCase()];
      out.push({
        w: w, a: a, t: '', h: '', s: w,
        au: hit ? hit.au : '',
        k: hit ? hit.k : ('wotd|' + String(w).toLowerCase()),
        tp: (hit && hit.tp) ? hit.tp : 'كلمة اليوم'
      });
    }
    if (!out.length) out = wotdPool(); /* احتياطي لو ملف القايمة مش موجود */
    wotdRecsCache = out;
    return out;
  }
  function wotdToday() {
    var p = wotdRecs();
    if (!p.length) return null;
    var now = new Date();
    var midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var start = new Date(WOTD_START.getFullYear(), WOTD_START.getMonth(), WOTD_START.getDate()).getTime();
    var days = Math.round((midnight - start) / 86400000);
    var n = p.length;
    var idx = ((days % n) + n) % n;
    return p[idx];
  }
  function todayLabel() {
    var d = new Date();
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()];
  }
  function wotdCard() {
    var rec = wotdToday();
    if (!rec) return '';
    return '<div class="wotd" id="wotd-card" data-go="#/today" data-speak="' + esc(rec.s || rec.w) + '" data-audio="' + esc(rec.au || '') + '">' +
      '<div class="wotd-head"><span class="wi">☀️</span><span>كلمة اليوم</span><span class="wd">' + esc(todayLabel()) + '</span></div>' +
      '<div class="wotd-body">' +
        '<div class="txt">' +
          '<div class="en">' + esc(rec.w) + '</div>' +
          '<div class="ar">' + esc(rec.a) + '</div>' +
          (rec.t ? '<div class="tr">' + esc(rec.t) + '</div>' : '') +
        '</div>' +
        '<div class="wacts">' + favHtml(rec) + shrHtml(rec) +
          '<button class="spk" data-speak-btn="1" aria-label="اسمع النطق">' + SPEAKER + '</button>' +
        '</div>' +
      '</div>' +
      (rec.tp ? '<div class="wotd-foot">من موضوع: ' + esc(rec.tp) + '</div>' : '') +
    '</div>';
  }

  /* ============ ١.١٨: شاشة المحفوظات ============ */
  function savedRow(rec) {
    return '<div class="word" data-speak="' + esc(rec.s || rec.w) + '" data-audio="' + esc(rec.au || '') + '">' +
      '<div class="txt">' +
        '<div class="en">' + esc(rec.w) + '</div>' +
        '<div class="ar">' + esc(rec.a) + '</div>' +
        (rec.t ? '<div class="tr">' + esc(rec.t) + '</div>' : '') +
        (rec.h ? '<div class="hint">' + esc(rec.h) + '</div>' : '') +
        (rec.tp ? '<div class="res-topic">' + esc(rec.tp) + '</div>' : '') +
      '</div>' +
      '<div class="wacts">' + favHtml(rec) + shrHtml(rec) +
        '<button class="spk" data-speak-btn="1" aria-label="اسمع النطق">' + SPEAKER + '</button>' +
      '</div>' +
    '</div>';
  }

  function renderSaved() {
    var a = loadSaved();
    var html = '<div class="thead">' +
      '<button class="back" data-go="#/" aria-label="رجوع">' + BACK + '</button>' +
      '<div><div class="tt">المحفوظات</div><div class="st">' +
        (a.length ? a.length + ' كلمة محفوظة على جهازك' : 'لسه مفيش كلمات محفوظة') +
      '</div></div>' +
      '</div>';
    if (!a.length) {
      html += '<div class="empty-saved">' +
        '<div class="es-ico">' + STAR + '</div>' +
        '<div class="es-t">مفيش كلمات محفوظة لسه</div>' +
        '<div class="es-s">دوس على النجمة اللي جنب أي كلمة أو جملة، وهتلاقيها هنا تراجعها في أي وقت.</div>' +
        '<button class="revbtn2" data-go="#/">اختار كلمة وابدأ</button>' +
      '</div>';
    } else {
      html += '<div class="savedtop">' +
        '<button class="revbtn" data-rev="start">' +
          '<svg viewBox="0 0 24 24"><path d="M12 5V2.5L7.4 6.5 12 10.5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>' +
          '<span>مراجعة الكلمات (' + a.length + ')</span>' +
        '</button>' +
        '<div class="savednote">المراجعة بتعرض الكلمات واحدة واحدة بترتيب عشوائي مع النطق.</div>' +
      '</div>' +
      '<div class="words">';
      for (var i = 0; i < a.length; i++) html += savedRow(a[i]);
      html += '</div><div class="tip">دوس على النجمة تاني عشان تزيل الكلمة من المحفوظات</div>';
    }
    app.innerHTML = html;
  }

  /* ============ ١.١٨: شاشة المراجعة ============ */
  var revState = null;
  function startReview() {
    var a = loadSaved().slice();
    var i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    revState = { list: a, pos: 0, removed: 0 };
    var h = (location.hash || '').replace(/^#/, '');
    if (h === '/review') renderReview();
    else location.hash = '#/review';
  }
  function renderReview() {
    if (!revState) { startReview(); return; }
    var st = revState;
    if (st.pos >= st.list.length) {
      app.innerHTML = '<div class="thead">' +
        '<button class="back" data-go="#/saved" aria-label="رجوع">' + BACK + '</button>' +
        '<div><div class="tt">مراجعة المحفوظات</div><div class="st">خلصت المراجعة</div></div>' +
        '</div>' +
        '<div class="revdone">' +
          '<div class="rd-ico"><svg viewBox="0 0 24 24"><path d="M9.6 16.8 5 12.2l1.5-1.5 3.1 3.1 7.9-7.9L19 7.4z"/></svg></div>' +
          '<div class="rd-t">خلصت مراجعة ' + st.list.length + ' كلمة</div>' +
          '<div class="rd-s">' + (st.removed ? 'اتعملت إزالة ' + st.removed + ' كلمة من المحفوظات. ' : '') +
            'المحفوظات فيها دلوقتي ' + loadSaved().length + ' كلمة.</div>' +
          '<div class="revacts">' +
            '<button class="revnext" data-rev="again">راجع تاني</button>' +
            '<button class="revdel" data-go="#/saved">المحفوظات</button>' +
          '</div>' +
        '</div>';
      return;
    }
    var rec = st.list[st.pos];
    var pct = Math.round(((st.pos + 1) / st.list.length) * 100);
    var html = '<div class="thead">' +
      '<button class="back" data-go="#/saved" aria-label="رجوع">' + BACK + '</button>' +
      '<div><div class="tt">مراجعة المحفوظات</div><div class="st">كلمة واحدة كل مرة</div></div>' +
      '</div><div class="revwrap">' +
      '<div class="revprog"><span>' + (st.pos + 1) + ' من ' + st.list.length + '</span><span>' + pct + '%</span></div>' +
      '<div class="revbar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="revcard">' +
        '<div class="ren">' + esc(rec.w) + '</div>' +
        '<div class="rar">' + esc(rec.a) + '</div>' +
        (rec.t ? '<div class="rtr">' + esc(rec.t) + '</div>' : '') +
        (rec.h ? '<div class="rhint">' + esc(rec.h) + '</div>' : '') +
        '<div class="revbtns">' +
          '<button class="spk" data-playrec="' + esc(JSON.stringify(rec)) + '" aria-label="اسمع النطق">' + SPEAKER + '</button>' +
          '<button class="revshr" data-share="' + esc(JSON.stringify(rec)) + '" aria-label="شارك الكلمة كصورة">' + SHARE + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="revacts">' +
        '<button class="revprev"' + (st.pos === 0 ? ' disabled' : '') + ' data-rev="prev">السابق</button>' +
        '<button class="revnext" data-rev="next">' + (st.pos >= st.list.length - 1 ? 'خلصت' : 'التالي') + '</button>' +
      '</div>' +
      '<button class="revdel" data-rev="del">إزالة من المحفوظات</button>' +
      '</div>';
    app.innerHTML = html;
    var card = app.querySelector('.revcard');
    if (card) playRec(rec, card.querySelector('.spk'));
  }
  function onRev(btn) {
    var act = btn.getAttribute('data-rev');
    if (act === 'start' || act === 'again') { startReview(); return; }
    if (!revState) { startReview(); return; }
    var st = revState;
    if (act === 'next') { st.pos++; renderReview(); return; }
    if (act === 'prev') { if (st.pos > 0) { st.pos--; renderReview(); } return; }
    if (act === 'del') {
      var rec = st.list[st.pos];
      if (rec) {
        var a = loadSaved(), i;
        for (i = 0; i < a.length; i++) if (a[i] && a[i].k === rec.k) { a.splice(i, 1); storeSaved(a); break; }
        st.removed++;
        updateFavCount();
        toast('اتعملت الإزالة من المحفوظات');
      }
      st.pos++;
      renderReview();
    }
  }

  function onFavClick(btn) {
    var rec;
    try { rec = JSON.parse(btn.getAttribute('data-fav')); } catch (e) { return; }
    var now = toggleSavedRec(rec);
    btn.classList.toggle('on', now);
    updateFavCount();
    toast(now ? 'اتحفظت في المحفوظات' : 'اتعملت الإزالة من المحفوظات');
    var h = (location.hash || '').replace(/^#/, '');
    if (h === '/saved' && !now) renderSaved();
    if (h === '/today') renderToday();
  }

  /* ============ ١.١٨: شاشة كلمة اليوم (بتفتح من الإشعار في التطبيق) ============ */
  function renderToday() {
    var rec = wotdToday();
    if (!rec) { location.hash = '#/'; return; }
    var on = isSaved(rec.k);
    var html = '<div class="thead">' +
      '<button class="back" data-go="#/" aria-label="رجوع">' + BACK + '</button>' +
      '<div><div class="tt">كلمة اليوم</div><div class="st">' + esc(todayLabel()) + '</div></div>' +
      '</div><div class="revwrap">' +
      '<div class="revcard">' +
        '<div class="ren">' + esc(rec.w) + '</div>' +
        '<div class="rar">' + esc(rec.a) + '</div>' +
        (rec.t ? '<div class="rtr">' + esc(rec.t) + '</div>' : '') +
        (rec.h ? '<div class="rhint">' + esc(rec.h) + '</div>' : '') +
        '<button class="spk" data-playrec="' + esc(JSON.stringify(rec)) + '" aria-label="اسمع النطق">' + SPEAKER + '</button>' +
      '</div>' +
      '<div class="revacts">' +
        '<button class="revnext" data-fav="' + esc(JSON.stringify(rec)) + '">' + (on ? 'محفوظة ✓' : 'احفظ الكلمة') + '</button>' +
        '<button class="revsec" data-share="' + esc(JSON.stringify(rec)) + '">مشاركة كصورة</button>' +
      '</div>' +
      (rec.tp ? '<div class="savednote">من موضوع: ' + esc(rec.tp) + '</div>' : '') +
      '</div>';
    app.innerHTML = html;
  }

  /* ============ ١.١٨: إعدادات إشعار كلمة اليوم ============ */
  function renderWotd() {
    var s = wotdSettings();
    var rec = wotdToday();
    var hh = ('0' + s.h).slice(-2) + ':' + ('0' + s.m).slice(-2);
    var html = '<div class="thead">' +
      '<button class="back" data-go="#/" aria-label="رجوع">' + BACK + '</button>' +
      '<div><div class="tt">إشعار كلمة اليوم</div><div class="st">كلمة جديدة كل يوم على موبايلك</div></div>' +
      '</div>' +
      '<div class="setcard">' +
        '<div class="setrow">' +
          '<div class="sl"><b>إشعار يومي</b><span>إشعار بكلمة جديدة، تدوس عليه تفتح الكلمة على طول.</span></div>' +
          '<label class="switch"><input type="checkbox" id="wotd-on"' + (s.on ? ' checked' : '') + '><span class="tr"></span></label>' +
        '</div>' +
        '<div class="setrow">' +
          '<div class="sl"><b>ميعاد الإشعار</b><span>كل يوم في نفس الوقت.</span></div>' +
          '<input type="time" class="timein" id="wotd-time" value="' + hh + '">' +
        '</div>' +
      '</div>' +
      '<div class="setnote">الإشعار بيشتغل في تطبيق الأندرويد. هنا في نسخة الويب الكلمة بتظهر في الصفحة الرئيسية كل يوم.</div>';
    if (rec) {
      html += '<div class="setprev">' +
        '<div class="lbl">كلمة النهاردة</div>' +
        '<div class="w">' + esc(rec.w) + '</div>' +
        '<div class="a">' + esc(rec.a) + '</div>' +
      '</div>';
    }
    app.innerHTML = html;
    var on = document.getElementById('wotd-on');
    var tm = document.getElementById('wotd-time');
    function commit() {
      var parts = ((tm && tm.value) || '09:00').split(':');
      var d = { on: !!(on && on.checked), h: parseInt(parts[0], 10) || 0, m: parseInt(parts[1], 10) || 0 };
      saveWotdSettings(d);
      var bridge = !!(window.AndroidNotify && typeof window.AndroidNotify.schedule === 'function');
      if (!d.on) { toast('الإشعار اتقفل'); return; }
      if (bridge) {
        try { if (window.AndroidNotify.requestPermission) window.AndroidNotify.requestPermission(); } catch (e) {}
        toast('الإشعار اتظبط الساعة ' + ('0' + d.h).slice(-2) + ':' + ('0' + d.m).slice(-2));
      } else {
        toast('الاختيار اتحفظ — الإشعار بيوصل في تطبيق الأندرويد');
      }
    }
    if (on) on.addEventListener('change', commit);
    if (tm) tm.addEventListener('change', commit);
  }

  function wordRow(item, topicName, topicId, index, tpTitle) {
    var audio = item.au || audioFor(topicId, index, '');
    var rec = {
      k: item.k || savedKey(topicId, index, ''),
      w: item.w, a: item.a, t: item.t || '', h: item.h || '',
      s: item.s || item.w, au: audio, tp: tpTitle || ''
    };
    return '<div class="word" data-speak="' + esc(item.s || item.w) + '" data-audio="' + audio + '">' +
      '<div class="txt">' +
        '<div class="en">' + esc(item.w) + '</div>' +
        '<div class="ar">' + esc(item.a) + '</div>' +
        (item.t ? '<div class="tr">' + esc(item.t) + '</div>' : '') +
        (item.h ? '<div class="hint">' + esc(item.h) + '</div>' : '') +
        (topicName ? '<div class="res-topic">' + esc(topicName) + '</div>' : '') +
      '</div>' +
      '<div class="wacts">' + favHtml(rec) + shrHtml(rec) +
        '<button class="spk" data-speak-btn="1" aria-label="اسمع النطق">' + SPEAKER + '</button>' +
      '</div>' +
    '</div>';
  }

  function pairRow(item, topicId, index, topicName, tpTitle) {
    var base = audioBase(topicId, index);
    function side(en, ar, audio, sd) {
      var rec = {
        k: savedKey(topicId, index, sd), w: en, a: ar, t: '', h: '', s: en,
        au: audio || '', tp: tpTitle || ''
      };
      return '<div class="pside" data-speak="' + esc(en) + '" data-audio="' + audio + '">' +
        '<div class="txt">' +
          '<div class="en">' + esc(en) + '</div>' +
          '<div class="ar">' + esc(ar) + '</div>' +
        '</div>' +
        '<div class="wacts">' + favHtml(rec) +
          '<button class="spk" data-speak-btn="1" aria-label="اسمع النطق">' + SPEAKER + '</button>' +
        '</div>' +
      '</div>';
    }
    return '<div class="word pair">' +
      '<div class="prow">' +
        side(item.w, item.a, base ? base + '.mp3' : '', '') +
        '<div class="psep">↔</div>' +
        side(item.o, item.oa, base ? base + 'b.mp3' : '', 'b') +
      '</div>' +
      (topicName ? '<div class="res-topic">' + esc(topicName) + '</div>' : '') +
    '</div>';
  }

  /* توحيد الحروف العربية قبل البحث: أ إ آ ا / ة ه / ى ي / بدون تشكيل أو تطويل */
  var AR_MAP = { '\u0623': '\u0627', '\u0625': '\u0627', '\u0622': '\u0627',
                 '\u0671': '\u0627', '\u0629': '\u0647', '\u0649': '\u064A',
                 '\u0624': '\u0648', '\u0626': '\u064A' };
  function normSearch(s) {
    if (s === null || s === undefined) return '';
    s = String(s).toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    var out = '', i, c;
    for (i = 0; i < s.length; i++) { c = s.charAt(i); out += (AR_MAP[c] || c); }
    return out.replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }

  /* ١.١٨: «ال» التعريف في أول الكلمة بتتجاهل وقت المقارنة، فـ«بنك» و«البنك» يبقوا نفس الحاجة */
  function stripAl(s) {
    if (!s) return '';
    var parts = String(s).split(' '), out = [];
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      out.push((w.length > 3 && w.slice(0, 2) === '\u0627\u0644') ? w.slice(2) : w);
    }
    return out.join(' ');
  }

  function renderHome() {
    var q = normSearch(state.q);
    var qA = stripAl(q);
    var html = '' +
      '<div class="appbar">' +
        '<button class="logo" id="logo-home" data-go="#/" aria-label="الرئيسية"><span>إتعلم</span><span class="en">English</span></button>' +
        '<button class="menu-btn" id="menu-btn" aria-label="المزيد">' +
          '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>' +
        '</button>' +
      '</div>' +
      '<header class="hero">' +
        '<div class="tag">' + esc(CFG.tagline || '') + '</div>' +
        '<div class="hero-stats">' +
          '<div><b>' + topicsCount() + '</b>موضوع</div>' +
          '<div><b>' + totalWords() + '</b>كلمة وجملة</div>' +
          '<div><b>100%</b>بدون إنترنت</div>' +
        '</div>' +
      '</header>' +
      '<div class="search">' +
        '<svg viewBox="0 0 24 24"><path d="M10 4a6 6 0 1 0 3.7 10.7l4.3 4.3a1 1 0 0 0 1.4-1.4l-4.3-4.3A6 6 0 0 0 10 4zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/></svg>' +
        '<input id="q" type="text" inputmode="search" placeholder="ابحث عن كلمة بالعربي أو الإنجليزي" value="' + esc(state.q) + '">' +
      '</div>';

    if (q) {
      var hits = [];
      for (var i = 0; i < TOPICS.length; i++) {
        var t = TOPICS[i];
        if (t.id === 'core300') continue;
        var tflat = t.items, tlab = null;
        if (t.groups) {
          tflat = []; tlab = [];
          for (var tg = 0; tg < t.groups.length; tg++)
            for (var ti = 0; ti < t.groups[tg].items.length; ti++) {
              tflat.push(t.groups[tg].items[ti]);
              tlab.push(t.title + ' · ' + t.groups[tg].title);
            }
        }
        for (var j = 0; j < tflat.length; j++) {
          var it = tflat[j];
          var w = normSearch(it.w), ar = normSearch(it.a), arS = stripAl(ar);
          var hay = w + ' ' + ar + ' ' + normSearch(it.h || '')
                  + ' ' + normSearch(it.o || '') + ' ' + normSearch(it.oa || '');
          if (hay.indexOf(q) === -1) continue;
          var wWhole = (' ' + w + ' ').indexOf(' ' + q + ' ') !== -1;
          var arWhole = (' ' + arS + ' ').indexOf(' ' + qA + ' ') !== -1;
          var score = w === q ? 0
                    : w.indexOf(q) === 0 ? 1
                    : wWhole ? 2
                    : arS === qA ? 3
                    : arWhole ? 4
                    : arS.indexOf(qA) === 0 ? 5 : 6;
          hits.push({ item: it, topic: (tlab ? tlab[j] : t.title), score: score, i: i, j: j, tid: t.id, idx: j, pair: !!t.pair });
        }
      }
      if (CURR) {
        for (var gi = 0; gi < CURR.grades.length; gi++) {
          var gr = CURR.grades[gi];
          for (var gj = 0; gj < gr.items.length; gj++) {
            var g = gr.items[gj];
            var gw = normSearch(g.w), ga = normSearch(g.a), gaS = stripAl(ga);
            if ((gw + ' ' + ga).indexOf(q) === -1) continue;
            var gwWhole = (' ' + gw + ' ').indexOf(' ' + q + ' ') !== -1;
            var gaWhole = (' ' + gaS + ' ').indexOf(' ' + qA + ' ') !== -1;
            var gs = gw === q ? 0
                   : gw.indexOf(q) === 0 ? 1
                   : gwWhole ? 2
                   : gaS === qA ? 3
                   : gaWhole ? 4
                   : gaS.indexOf(qA) === 0 ? 5 : 6;
            hits.push({ item: g, topic: gr.title, score: gs + 0.5, i: TOPICS.length + gi, j: gj, tid: gr.id, idx: gj, pair: false });
          }
        }
      }
      hits.sort(function (x, y) {
        return x.score - y.score || x.i - y.i || x.j - y.j;
      });
      html += '<div class="section-head"><h2 class="th-home" data-gohome="1">نتايج البحث</h2><span>' + hits.length + ' كلمة</span></div>';
      if (!hits.length) {
        html += '<div class="empty">مفيش كلمة بالبحث ده.<br>جرّب تكتب أول حرفين بس.</div>';
      } else {
        html += '<div class="words">';
        for (var k = 0; k < hits.length && k < 80; k++) {
          html += hits[k].pair
            ? pairRow(hits[k].item, hits[k].tid, hits[k].idx, hits[k].topic, hits[k].topic)
            : wordRow(hits[k].item, hits[k].topic, hits[k].tid, hits[k].idx, hits[k].topic);
        }
        html += '</div>';
      }
    } else {
      html += wotdCard();
      html += '<div class="section-head"><h2>المواضيع</h2><span>من الحروف لحد الكلام اليومي</span></div><div class="grid">';
      if (CURR) {
        html += '<div class="tcard curr" data-go="#/t/' + CURR.id + '">' +
          '<div class="ico">' + CURR.icon + '</div>' +
          '<div class="t">' + esc(CURR.title) + '</div>' +
          '<div class="s">' + esc(CURR.en) + '</div>' +
          '<div class="c">' + currWords() + ' كلمة</div>' +
        '</div>';
      }
      for (var m = 0; m < TOPICS.length; m++) {
        var tp = TOPICS[m];
        html += '<div class="tcard" data-go="#/t/' + tp.id + '">' +
          '<div class="ico">' + tp.icon + '</div>' +
          '<div class="t">' + esc(tp.title) + '</div>' +
          '<div class="s">' + esc(tp.en) + '</div>' +
          '<div class="c">' + topicWords(tp) + ' ' + (tp.unit || 'كلمة') + '</div>' +
        '</div>';
      }
      html += '</div><div class="tip">دوس على أي كلمة تسمع نطقها الصحيح</div>';
    }

    app.innerHTML = html;
    var input = document.getElementById('q');
    if (input) {
      input.addEventListener('input', function () {
        state.q = input.value;
        var pos = input.selectionStart;
        renderHome();
        var again = document.getElementById('q');
        if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) {} }
      });
    }
  }

  function renderGrades() {
    var html = '<div class="thead">' +
      '<button class="back" data-go="#/" aria-label="رجوع">' + BACK + '</button>' +
      '<div><div class="tt">' + esc(CURR.title) + '</div>' +
      '<div class="st">' + CURR.grades.length + ' صف · ' + currWords() + ' كلمة من كتب الوزارة</div></div>' +
      '</div>' +
      '<div class="currnote">كلمات كل صف من كتاب الوزارة الرسمي، من غير إضافة كلمات من صف تاني. سطر المصدر في صفحة كل صف بيوضح الترم والصفحات اللي اتقريت.</div>' +
      '<div class="grid grades">';
    for (var i = 0; i < CURR.grades.length; i++) {
      var g = CURR.grades[i];
      html += '<div class="tcard gcard" data-go="#/t/' + g.id + '">' +
        '<div class="gnum">' + (i + 1) + '</div>' +
        '<div class="t">' + esc(g.title) + '</div>' +
        '<div class="s">' + esc(g.en) + '</div>' +
        '<div class="c">' + g.items.length + ' كلمة</div>' +
      '</div>';
    }
    html += '</div><div class="tip">اختار الصف وابدأ تسمع النطق الصحيح لكل كلمة</div>';
    app.innerHTML = html;
  }

  function renderGrade(g) {
    var html = '<div class="thead">' +
      '<button class="back" data-go="#/t/' + CURR.id + '" aria-label="رجوع">' + BACK + '</button>' +
      '<div><div class="tt">' + esc(g.title) + '</div>' +
      '<div class="st">المناهج الدراسية · ' + g.items.length + ' كلمة</div></div>' +
      '</div>' +
      '<div class="currnote">' + (/^(طبعة|كتاب)/.test(g.src||'') ? esc(g.title) + ' · ' + esc(g.src) : 'من كتاب الوزارة 2025/2026، ' + esc(g.title) + ' · ' + esc(g.src || '')) + '</div>' +
      '<div class="words">';
    for (var j = 0; j < g.items.length; j++) html += wordRow(g.items[j], '', g.id, j, g.title);
    html += '</div><div class="tip">دوس على أي كلمة أو على أيقونة السماعة تسمع النطق</div>';
    app.innerHTML = html;
  }

  function renderTopic(id) {
    if (CURR && id === CURR.id) { renderGrades(); return; }
    var g0 = gradeById(id);
    if (g0) { renderGrade(g0); return; }
    var topic = null;
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) topic = TOPICS[i];
    if (!topic) { location.hash = '#/'; return; }
    var html = '<div class="thead">' +
      '<button class="back" data-go="#/" aria-label="رجوع">' + BACK + '</button>' +
      '<div><div class="tt">' + esc(topic.title) + '</div>' +
      '<div class="st">إتعلم English · ' + topicWords(topic) + ' ' + (topic.unit || 'كلمة') + '</div></div>' +
      '</div>';
    if (topic.groups) {
      var wi = 0;
      for (var gk = 0; gk < topic.groups.length; gk++) {
        var grp = topic.groups[gk];
        html += '<div class="section-head"><h2>' + esc(grp.title) + '</h2><span>' + grp.items.length + ' ' + (topic.unit || 'كلمة') + '</span></div><div class="words">';
        for (var gj = 0; gj < grp.items.length; gj++) {
          html += wordRow(grp.items[gj], '', topic.id, wi, topic.title);
          wi++;
        }
        html += '</div>';
      }
    } else {
      html += '<div class="words">';
      for (var j = 0; j < topic.items.length; j++) {
        html += topic.pair ? pairRow(topic.items[j], topic.id, j, '', topic.title) : wordRow(topic.items[j], '', topic.id, j, topic.title);
      }
      html += '</div>';
    }
    html += '<div class="tip">دوس على أي كلمة أو على أيقونة السماعة تسمع النطق</div>';
    app.innerHTML = html;
  }

  function copyText(text) {
    if (window.AndroidTTS && typeof window.AndroidTTS.copy === 'function') {
      try { window.AndroidTTS.copy(text); toast('تم نسخ الرقم'); return; } catch (e) {}
    }
    toast('الرقم: ' + text);
  }

  function renderSupport() {
    var s = CFG.support || {};
    var phone = s.phone || '';
    var extra = [];
    if (s.instapay && s.instapay !== phone) extra.push({ k: 'إنستا باي', v: s.instapay, icon: '🏦' });
    if (s.vodafoneCash && s.vodafoneCash !== phone) extra.push({ k: 'فودافون كاش', v: s.vodafoneCash, icon: '💳' });

    var body;
    if (phone) {
      body = '<div class="numbox">' +
          '<div class="lbl">رقم الدعم</div>' +
          '<div class="num" dir="ltr">' + esc(phone) + '</div>' +
          '<button class="copybtn" data-copy="' + esc(phone) + '">نسخ الرقم</button>' +
        '</div>' +
        '<div class="methods">' +
          '<span class="chip">🏦 إنستا باي</span>' +
          '<span class="chip">💳 فودافون كاش</span>' +
        '</div>' +
        '<div class="note">التحويل على نفس الرقم من إنستا باي أو محفظة فودافون كاش.</div>';
      for (var i = 0; i < extra.length; i++) {
        body += '<div class="pay"><div class="ico2">' + extra[i].icon + '</div><div class="k">' + esc(extra[i].k) + '</div>' +
                '<div class="v">' + esc(extra[i].v) + '</div></div>';
      }
    } else {
      body = '<div class="soon">بيانات الدعم هتظهر هنا قريبًا.</div>';
    }

    var html = '<div class="thead">' +
      '<button class="back" data-go="#/" aria-label="رجوع">' + BACK + '</button>' +
      '<div><div class="tt">دعم مطور التطبيق</div><div class="st">إتعلم English</div></div>' +
      '</div><div class="sup"><div class="supcard">' +
        '<div class="big"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.3-9A5.4 5.4 0 0 1 12 6.2 5.4 5.4 0 0 1 21.3 12c-1.8 4.4-9.3 9-9.3 9z"/></svg></div>' +
        '<h3>ادعم استمرار التطبيق</h3>' +
        '<p>التطبيق مجاني وبيتطور باستمرار. لو استفدت منه، أي مبلغ بسيط بيساعد إننا نضيف مواضيع وكلمات جديدة كل فترة.</p>' +
        body +
      '</div></div>';
    app.innerHTML = html;
  }


  var DOCS = {
    privacy: {
      title: 'سياسة الخصوصية',
      sub: 'إتعلم English',
      html:
        '<h4>الخلاصة</h4><p>تطبيق إتعلم English مش بيجمع أي بيانات عنك، ومش بيطلب منك حساب، ومفيهوش إحصائيات ولا إعلانات.</p>' +
        '<h4>مفيش جمع بيانات ولا حسابات</h4><p>مش بتسجّل حساب، والتطبيق مش بياخد اسمك ولا إيميلك ولا رقم موبايلك، ولا بيطلب صلاحية جهات الاتصال ولا الصور ولا الملفات ولا الموقع ولا الكاميرا ولا الميكروفون. مفيش أي بيانات شخصية بتتبعت من التطبيق لأي مكان.</p>' +
        '<h4>مفيش إحصائيات ولا تتبّع</h4><p>مفيش أي أداة تحليل أو تتبّع جوه التطبيق، ومفيش عدّاد لعدد الفتحات أو الشاشات.</p>' +
        '<h4>مفيش إعلانات</h4><p>مفيش إعلانات ولا شبكات إعلانية، ومفيش بيانات بتتشارك أو بتتباع لأي حد.</p>' +
        '<h4>التطبيق شغال أوفلاين</h4><p>الكلمات والمعاني وملفات النطق كلها جوه التطبيق، فتقدر تستخدمه من غير إنترنت.</p>' +
        '<h4>الإنترنت: الصلاحية الوحيدة وليه</h4><p>الصلاحية الوحيدة اللي التطبيق بيطلبها هي الإنترنت، وبتُستخدم عشان يسأل لو فيه نسخة أحدث وينزّلها لو لقى، وبعدها أندرويد بيسألك تسمح بتثبيتها. زي أي طلب على الإنترنت، السيرفر اللي عليه ملف الإصدار بيشوف عنوان الإنترنت (IP) وقت الطلب عشان يبعت الرد، وإحنا مش بنسجّله ولا بنحتفظ بيه ومفيش بيانات تانية بتتبعت.</p>' +
        '<h4>التخزين على جهازك</h4><p>التطبيق ممكن يحتفظ بحاجات بسيطة على جهازك، زي آخر موضوع فتحته وإعداداتك. دي بتفضل على جهازك ومش بتتبعت لأي مكان، وبتتمسح لما تمسح التطبيق أو بياناته.</p>' +
        '<h4>الروابط الخارجية</h4><p>لو فتحت رابط من التطبيق، زي فيسبوك أو يوتيوب أو تيك توك، الموقع أو التطبيق الخارجي بيتعامل مع بياناتك حسب سياسة الخصوصية بتاعته.</p>' +
        '<h4>لو كلّمت المطوّر بنفسك</h4><p>لو بعتّ إيميل أو رسالة أو اتصلت، انت اللي بتدي البيانات اللي بتبعت، وبنستخدمها للرد على سؤالك بس، من غير مشاركة ولا استخدام في إعلانات.</p>' +
        '<h4>التواصل</h4><p>لأي سؤال عن الخصوصية: gimypop2@gmail.com أو 01011003605.</p>' +
        '<p class="doc-meta">الإصدار 1.18 | ديسمبر 2026</p>'
    },
    terms: {
      title: 'اتفاقية الاستخدام',
      sub: 'إتعلم English',
      html:
        '<h4>استخدام التطبيق</h4>' +
        '<p>إتعلم English تطبيق مجاني لتعلم ترجمة الكلمات الإنجليزية وطريقة النطق الصحيحة. استخدامك للتطبيق معناه إنك موافق على الشروط دي.</p>' +
        '<h4>المحتوى</h4>' +
        '<p>المواضيع والكلمات والمعاني وملفات الصوت بتتحدث باستمرار، بس مش مضمون إنها شاملة كل كلمات اللغة أو خالية تمامًا من الخطأ. المحتوى للتعلم والاستعانة، ويفضل ترجع لمصادر تانية أو لمدرس عند الحاجة.</p>' +
        '<h4>الملكية</h4>' +
        '<p>الكلمات والمعاني وملفات الصوت والتطبيق نفسه ملك صفحة إتعلم English. مسموح تستخدمهم في التعلم الشخصي، وممنوع إعادة نشر ملفات الصوت أو المحتوى أو بيعه أو تحطه في تطبيق تاني على إنه منتجك.</p>' +
        '<h4>التحديثات</h4>' +
        '<p>ممكن نضيف مواضيع وكلمات جديدة، أو نغيّر شكل التطبيق، أو نوقف جزء منه في أي وقت.</p>' +
        '<h4>حدود المسؤولية</h4>' +
        '<p>التطبيق بيتقدم «زي ما هو» من غير أي ضمان. إحنا مش مسؤولين عن أي خسارة أو مشكلة تنتج عن استخدام التطبيق أو الاعتماد على محتواه في موقف حرج زي امتحان أو مراسلة رسمية.</p>' +
        '<h4>الدعم</h4>' +
        '<p>الدعم اختياري بالكامل. لو حبيت تدعم استمرار التطبيق، صفحة الدعم فيها الوسيلة، ومفيش أي التزام عليك.</p>' +
        '<p class="doc-meta">آخر تحديث: ديسمبر 2026</p>'
    },
    about: {
      title: 'معلومات عنا',
      sub: 'إتعلم English',
      html:
        '<div class="ab-hero">' +
          '<img class="ab-logo" src="logo.png" alt="إتعلم English">' +
          '<div class="ab-name">إتعلم English</div>' +
          '<div class="ab-tag">تعلّم ترجمة الكلمات وطريقة النطق الصحيحة</div>' +
          '<div class="ab-ver">الإصدار <span dir="ltr">' + esc(CFG.version || '') + '</span></div>' +
        '</div>' +
        '<div class="dev-card">' +
          '<div class="k">التطبيق من تصميم وتطوير</div>' +
          '<div class="n">جمال عبدالحميد هاشم</div>' +
          '<div class="r">متخصص تكنولوجيا المعلومات</div>' +
        '</div>' +
        '<div class="info-card">' +
          '<h4>إحنا مين</h4>' +
          '<p>إتعلم English صفحة تعليمية بتنشر كلمات وجمل إنجليزية بمعناها العربي ونطقها الصحيح. التطبيق ده النسخة الكاملة اللي بتجمع المواضيع كلها في مكان واحد.</p>' +
          '<h4>التطبيق فيه إيه</h4>' +
          '<p>' + topicsCount() + ' موضوع و' + totalWords() + ' كلمة وجملة، من الحروف والضمائر والأرقام، لحد كلام الشارع وكرة القدم والعبارات اليومية. كل كلمة بمعناها العربي وملف صوت بنطقها الصحيح.</p>' +
          '<h4>إزاي بنختار المحتوى</h4>' +
          '<p>بنبدأ من الصفر وبنمشي بترتيب: الأساسيات الأول، وبعدها مواضيع الحياة اليومية، وبنضيف مواضيع وكلمات جديدة كل فترة.</p>' +
          '<h4>مجاني وبدون إنترنت</h4>' +
          '<p>التطبيق مجاني بالكامل، وبيشتغل من غير إنترنت، ومفيهوش إعلانات.</p>' +
        '</div>'
    }
  };

  function renderDoc(kind) {
    var d = DOCS[kind];
    if (!d) { location.hash = '#/'; return; }
    var body = (kind === 'about')
      ? '<div class="doc">' + d.html + '</div>'
      : '<div class="doc"><div class="doc-card">' + d.html + '</div></div>';
    app.innerHTML = '<div class="thead">' +
        '<button class="back" data-go="#/" aria-label="رجوع">' + BACK + '</button>' +
        '<div><div class="tt">' + esc(d.title) + '</div><div class="st">' + esc(d.sub) + '</div></div>' +
      '</div>' + body;
  }

  function renderContact() {
    var c = CFG.contact || {};
    var phone = c.phone || '';
    var wa = c.whatsapp || '';
    var mail = c.email || '';
    var fb = c.facebook || '';

    var I_PHONE = '<svg viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1l-2.3 2.3z"/></svg>';
    var I_WA = '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.1-.2 0-.4.1-.5l.6-.7c.1-.1.1-.3 0-.4l-.8-1.8c-.1-.2-.3-.2-.5-.2h-.5c-.2 0-.5.1-.7.4-.5.6-.7 1.3-.6 2 .2 1.4 1 2.7 2 3.8 1.2 1.2 2.6 2 4.2 2.3.6.1 1.3 0 1.8-.4.2-.2.4-.5.5-.8.1-.2 0-.4-.2-.5z"/></svg>';
    var I_MAIL = '<svg viewBox="0 0 24 24"><path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm8 7.2 7.4-4.6H4.6L12 12.2z"/></svg>';
    var I_FB = '<svg viewBox="0 0 24 24"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z"/></svg>';

    function row(url, icon, label, value, extra) {
      return '<button class="ct-row' + (extra ? ' ' + extra : '') + '" data-open="' + esc(url) + '">' +
        '<span class="ic">' + icon + '</span>' +
        '<span class="tx"><span class="lb">' + esc(label) + '</span>' +
        '<span class="vl" dir="ltr">' + esc(value) + '</span></span>' +
        '<span class="go">‹</span>' +
      '</button>';
    }

    var html = '<div class="thead">' +
        '<button class="back" data-go="#/" aria-label="رجوع">' + BACK + '</button>' +
        '<div><div class="tt">تواصل معنا</div><div class="st">إتعلم English</div></div>' +
      '</div><div class="doc">' +
      '<div class="ct-note">لو عندك سؤال، أو لقيت كلمة معناها غلط أو ناقصة، كلمنا من أي وسيلة تحت.</div>';

    if (phone) html += row('tel:' + phone, I_PHONE, 'الهاتف', phone, '');
    if (wa) html += row(wa, I_WA, 'واتساب', 'كلمنا على واتساب', 'ct-wa');
    if (mail) html += row('mailto:' + mail, I_MAIL, 'البريد الإلكتروني', mail, '');
    if (fb) html += row(fb, I_FB, 'فيسبوك', 'صفحتنا على فيسبوك', '');

    html += '<div class="ct-foot">إتعلم English · كل الرسايل بتوصل لصاحب التطبيق مباشرة</div></div>';
    app.innerHTML = html;
  }

  function openUrl(url) {
    if (!url) { toast('الرابط هيتضاف قريبًا'); return; }
    window.location.href = url;
  }

  function render() {
    var h = (location.hash || '#/').replace(/^#/, '');
    if (h.indexOf('/t/') === 0) renderTopic(h.slice(3));
    else if (h === '/saved') renderSaved();
    else if (h === '/review') renderReview();
    else if (h === '/wotd') renderWotd();
    else if (h === '/today') renderToday();
    else if (h === '/support') renderSupport();
    else if (h === '/privacy' || h === '/terms' || h === '/about') renderDoc(h.slice(1));
    else if (h === '/contact') renderContact();
    else if (h.indexOf('/q/') === 0) { state.q = decodeURIComponent(h.slice(3)); renderHome(); }
    else renderHome();
    updateFavCount();
    window.scrollTo(0, 0);
  }

  /* ============ الشعار زرار: يرجّع للرئيسية من أي شاشة ============ */
  function goHome() {
    state.q = '';
    var h = (location.hash || '#/').replace(/^#/, '');
    if (h === '/' || h === '') { renderHome(); window.scrollTo(0, 0); }
    else location.hash = '#/';
  }
  /* اسم/عنوان الهيدر نفسه بيفتح الرئيسية (من غير أي زرار زيادة) */
  function mountHeaderHome() {
    var heads = app.querySelectorAll('.thead');
    for (var i = 0; i < heads.length; i++) {
      var th = heads[i];
      if (th.getAttribute('data-home') === '1') continue;
      th.setAttribute('data-home', '1');
      var title = th.querySelector('div');
      if (title) { title.setAttribute('data-gohome', '1'); title.className += ' th-home'; }
    }
  }
  if (window.MutationObserver) {
    new MutationObserver(function () { mountHeaderHome(); }).observe(app, { childList: true, subtree: true });
  }

  app.addEventListener('click', function (e) {
    var lg = e.target.closest ? e.target.closest('#logo-home, [data-gohome]') : null;
    if (lg) { e.preventDefault(); goHome(); return; }
    var fv = e.target.closest ? e.target.closest('[data-fav]') : null;
    if (fv) { e.stopPropagation(); onFavClick(fv); return; }
    var shr = e.target.closest ? e.target.closest('[data-share]') : null;
    if (shr) {
      e.stopPropagation();
      try { showShareCard(JSON.parse(shr.getAttribute('data-share'))); } catch (err) {}
      return;
    }
    var plr = e.target.closest ? e.target.closest('[data-playrec]') : null;
    if (plr) {
      e.stopPropagation();
      try { playRec(JSON.parse(plr.getAttribute('data-playrec')), plr); } catch (err) {}
      return;
    }
    var rv = e.target.closest ? e.target.closest('[data-rev]') : null;
    if (rv) { onRev(rv); return; }
    var cp = e.target.closest ? e.target.closest('[data-copy]') : null;
    if (cp) { copyText(cp.getAttribute('data-copy')); return; }
    var op = e.target.closest ? e.target.closest('[data-open]') : null;
    if (op) { openUrl(op.getAttribute('data-open')); return; }
    var mb = e.target.closest ? e.target.closest('#menu-btn') : null;
    if (mb) { toggleMenu(true); return; }
    var sp = e.target.closest ? e.target.closest('.spk') : null;
    if (sp) {
      var row = sp.closest('[data-audio]');
      playWord(row, sp);
      e.stopPropagation();
      return;
    }
    var side = e.target.closest ? e.target.closest('.pside') : null;
    if (side) { playWord(side, side.querySelector('.spk')); return; }
    var w = e.target.closest ? e.target.closest('.word') : null;
    if (w) { playWord(w, w.querySelector('.spk')); return; }
    var g = e.target.closest ? e.target.closest('[data-go]') : null;
    if (g) { location.hash = g.getAttribute('data-go'); return; }
  });

  document.getElementById('btn-facebook').addEventListener('click', function () { openSocial('facebook'); });
  document.getElementById('btn-youtube').addEventListener('click', function () { openSocial('youtube'); });
  document.getElementById('btn-tiktok').addEventListener('click', function () { openSocial('tiktok'); });
  document.getElementById('btn-support').addEventListener('click', function () { location.hash = '#/support'; });

  var menuEl = document.getElementById('menu');
  function toggleMenu(open) {
    if (!menuEl) return;
    if (open) openSheet(menuEl);
    else closeSheet(menuEl);
  }
  if (menuEl) {
    var mbg = document.getElementById('menu-bg');
    if (mbg) mbg.addEventListener('click', function () { toggleMenu(false); });
    var mX = document.getElementById('menu-x');
    if (mX) mX.addEventListener('click', function () { toggleMenu(false); });
    var items = menuEl.querySelectorAll('.menu-item');
    for (var mi = 0; mi < items.length; mi++) {
      items[mi].addEventListener('click', function () {
        var go = this.getAttribute('data-go');
        closeSheet(menuEl, true);
        if (go) location.hash = go;
      });
    }
  }

  var chk = document.getElementById('menu-check');
  if (chk) {
    chk.addEventListener('click', function () {
      closeSheet(menuEl, true);
      var sent = false;
      try {
        if (window.UpdaterCheck && window.UpdaterCheck.force) {
          window.UpdaterCheck.force();
          sent = true;
        }
      } catch (e) {}
      /* the android side also watches the page title, so the click always lands */
      try { document.title = 'italam-check-' + Date.now(); } catch (e) {}
      toast('جاري التحقق...');
    });
  }

  /* ١.١٨: «شارك التطبيق» — Web Share، ولو مش متاح ينسخ اللينك */
  function copyShareLink(url) {
    function done() { toast('اتنسخ اللينك'); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = url; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      try { ta.select(); ta.setSelectionRange(0, url.length); } catch (e) {}
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      toast(ok ? 'اتنسخ اللينك' : url);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else {
      fallback();
    }
  }

  var shareBtn = document.getElementById('menu-share');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      closeSheet(menuEl, true);
      var url = CFG.shareUrl || location.href;
      var line = (CFG.appName || 'إتعلم English') + ' — ' + (CFG.tagline || '');
      if (window.AndroidShare && typeof window.AndroidShare.share === 'function') {
        try { if (window.AndroidShare.share(line, url)) return; } catch (e) {}
      }
      if (navigator.share) {
        try {
          var p = navigator.share({ title: CFG.appName || 'إتعلم English', text: line, url: url });
          if (p && p.catch) p.catch(function () {});
          return;
        } catch (e) {}
      }
      copyShareLink(url);
    });
  }

  (function () {
    var tries = 0;
    function ping() {
      try {
        if (window.UpdaterCheck && window.UpdaterCheck.check) { window.UpdaterCheck.check(); return; }
      } catch (e) {}
      if (++tries < 10) setTimeout(ping, 500);
    }
    setTimeout(ping, 1200);
  })();

  window.__updaterResult = function (text) {
    try { if (text) toast(text); } catch (e) {}
  };

  window.appBack = function () {
    if (sheetStack.length) { closeAllSheets(false); return true; }
    var h = (location.hash || '#/').replace(/^#/, '');
    if (h === '/' || h === '') return false;
    history.back();
    return true;
  };

  window.addEventListener('hashchange', function () {
    if (window.ITA) ITA.event('screen_view', { screen: (location.hash || '#/').replace(/^#/, '') || '/' });
  });
  window.addEventListener('hashchange', render);
  render();
})();
