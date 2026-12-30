/* ============ ١.١٨: وضع الاختبار + كلماتي الصعبة ============
   كله أوفلاين وعلى الجهاز بس: مفيش سيرفر ولا حساب ولا تتبّع.
   الأسئلة بتتبني من بيانات التطبيق نفسها (TOPICS / CURRICULUM / المحفوظات).
*/
(function () {
  var QAPI = window.APP_QUIZ_API || {};
  var app = document.getElementById('app');
  var HARD_KEY = 'italam_hard_118';

  /* ١.٢١: وضع التكرار على «كلماتي الصعبة» — زرار toggle بحالة محفوظة على الجهاز */
  var REPMODE_KEY = 'italam_repmode_hard';
  function repModeOn() {
    try { return localStorage.getItem(REPMODE_KEY) !== '0'; } catch (e) { return true; }
  }
  function setRepMode(v) {
    try { localStorage.setItem(REPMODE_KEY, v ? '1' : '0'); } catch (e) {}
  }
  function repToggleHtml() {
    var on = repModeOn();
    return '<button class="reptoggle' + (on ? ' on' : '') + '" data-repmode="1" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<span class="tg-ico">' + (on ? '✓' : '') + '</span>' +
      '<span>وضع التكرار على الصعبة</span>' +
      '<span class="tg-state">' + (on ? 'شغال' : 'مقفول') + '</span>' +
    '</button>';
  }
  window.__repToggleHtml = repToggleHtml;
  window.__repModeOn = repModeOn;

  /* ١.٢١: «حفظتها» و«راجعها تاني» من شاشة وضع التكرار بيحدّثوا قايمة الصعبة */
  function hardIdx(a, rec) {
    var i;
    for (i = 0; i < a.length; i++) { if (a[i] && rec.k && a[i].k === rec.k) return i; }
    for (i = 0; i < a.length; i++) { if (a[i] && a[i].w === rec.w) return i; }
    return -1;
  }
  function hardKnow(rec) {
    var a = loadHard(), i = hardIdx(a, rec);
    if (i < 0) return a.length;
    a[i].streak = (a[i].streak || 0) + 1;
    if (a[i].streak >= 2) a.splice(i, 1);
    else a[i].due = Date.now() + 86400000 * (a[i].streak + 1);
    storeHard(a);
    return a.length;
  }
  function hardAgain(rec) {
    var a = loadHard(), i = hardIdx(a, rec);
    if (i < 0) return a.length;
    a[i].streak = 0;
    storeHard(a);
    return a.length;
  }
  window.__hardKnow = hardKnow;
  window.__hardAgain = hardAgain;
  var RUN = null;
  var esc = QAPI.esc || function (s) { return String(s == null ? '' : s); };
  var SPEAKER = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zm-2.5-8.8v2.1a6.9 6.9 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';

  /* ------------------------------------------------ كلماتي الصعبة */
  function loadHard() {
    try {
      var a = JSON.parse(localStorage.getItem(HARD_KEY) || '[]');
      return Object.prototype.toString.call(a) === '[object Array]' ? a : [];
    } catch (e) { return []; }
  }
  function storeHard(a) {
    try { localStorage.setItem(HARD_KEY, JSON.stringify(a)); } catch (e) {}
    updateHardCount();
  }
  function slim(r) {
    return { k: r.k, w: r.w, a: r.a, t: r.t || '', h: r.h || '',
             s: r.s || r.w, au: r.au || '', tp: r.tp || '' };
  }
  function markWrong(rec) {
    var a = loadHard(), i, now = Date.now();
    for (i = 0; i < a.length; i++) {
      if (a[i] && a[i].k === rec.k) {
        a[i].wrong = (a[i].wrong || 0) + 1;
        a[i].streak = 0;
        a[i].due = now + 86400000;
        storeHard(a);
        return;
      }
    }
    var n = slim(rec);
    n.wrong = 1; n.streak = 0; n.due = now + 86400000; n.added = now;
    a.unshift(n);
    storeHard(a);
  }
  function markRight(rec) {
    var a = loadHard(), i;
    for (i = 0; i < a.length; i++) {
      if (a[i] && a[i].k === rec.k) {
        a[i].streak = (a[i].streak || 0) + 1;
        if (a[i].streak >= 2) { a.splice(i, 1); storeHard(a); return; }
        a[i].due = Date.now() + 86400000 * (a[i].streak + 1);
        storeHard(a);
        return;
      }
    }
  }
  function updateHardCount() {
    var el = document.getElementById('hard-count');
    if (!el) return;
    var n = loadHard().length;
    if (n) { el.textContent = n; el.classList.remove('hide'); }
    else el.classList.add('hide');
  }

  /* ------------------------------------------------ بناء الأسئلة */
  function audioFor(tid, idx, side) {
    try { return QAPI.audioFor(tid, idx, side); } catch (e) { return ''; }
  }
  function savedKey(tid, idx, side) {
    try { return QAPI.savedKey(tid, idx, side); } catch (e) { return tid + '|' + idx + '|' + (side || ''); }
  }
  function unitsOfTopic(t) {
    var out = [], idx = 0;
    var groups = t.groups || [t];
    for (var g = 0; g < groups.length; g++) {
      var items = groups[g].items || [];
      for (var j = 0; j < items.length; j++) {
        var it = items[j];
        if (it && it.w && it.a) {
          out.push({ rec: {
            k: it.k || savedKey(t.id, idx, ''), w: it.w, a: it.a,
            t: it.t || ((window.PRON || {})[t.id + '|' + idx] || {}).t || '', h: it.h || '', s: it.s || it.w,
            au: it.au || audioFor(t.id, idx, ''), tp: t.title || ''
          }, topic: t.id });
          if (t.pair && it.o && it.oa) {
            out.push({ rec: {
              k: savedKey(t.id, idx, 'b'), w: it.o, a: it.oa, t: '', h: '', s: it.o,
              au: audioFor(t.id, idx, 'b'), tp: t.title || ''
            }, topic: t.id });
          }
        }
        idx++;
      }
    }
    return out;
  }
  function allUnits() {
    var out = [], topics = QAPI.topics ? QAPI.topics() : (window.TOPICS || []);
    var curr = QAPI.curr ? QAPI.curr() : window.CURRICULUM;
    for (var i = 0; i < topics.length; i++) {
      if (topics[i] && topics[i].id === 'core300') continue; /* نسخة مكررة من مواضيعها */
      out = out.concat(unitsOfTopic(topics[i]));
    }
    if (curr && curr.grades) {
      for (var g = 0; g < curr.grades.length; g++) out = out.concat(unitsOfTopic(curr.grades[g]));
    }
    return out;
  }
  function topicById(id) {
    var topics = QAPI.topics ? QAPI.topics() : (window.TOPICS || []);
    var curr = QAPI.curr ? QAPI.curr() : window.CURRICULUM;
    for (var i = 0; i < topics.length; i++) if (topics[i] && topics[i].id === id) return topics[i];
    if (curr && curr.grades) for (var g = 0; g < curr.grades.length; g++) if (curr.grades[g].id === id) return curr.grades[g];
    return null;
  }
  function shuffle(a) {
    var i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function uniqByKey(list) {
    var seen = {}, out = [];
    for (var i = 0; i < list.length; i++) {
      var u = list[i];
      if (!u || !u.rec || seen[u.rec.k]) continue;
      seen[u.rec.k] = 1;
      out.push(u);
    }
    return out;
  }
  function pickOptions(correct, field, pool) {
    var seen = {}, opts = [correct];
    seen[String(correct)] = 1;
    var i, v;
    for (i = 0; i < pool.length && opts.length < 4; i++) {
      v = pool[i] && pool[i].rec ? pool[i].rec[field] : '';
      if (!v || seen[String(v)]) continue;
      seen[String(v)] = 1;
      opts.push(v);
    }
    return shuffle(opts);
  }
  /* أسئلة الجولة: ٣ أنواع بالتناوب (إنجليزي←عربي، عربي←إنجليزي، صوت←إنجليزي) */
  function buildQuestions(units, n, globalPool) {
    var picked = shuffle(uniqByKey(units.slice())).slice(0, n);
    var qs = [], i;
    for (i = 0; i < picked.length; i++) {
      var u = picked[i];
      var localPool = globalPool ? globalPool : unitsOfTopic(topicById(u.topic) || { id: u.topic, items: [] });
      var pool = uniqByKey(localPool.concat(globalPool || []));
      if (pool.length < 4) pool = uniqByKey(pool.concat(allUnits()));
      var kind = i % 3;
      if (kind === 2 && !u.rec.au) kind = 0;      /* مفيش ملف صوت → سؤال مكتوب */
      var field = kind === 1 || kind === 2 ? 'w' : 'a';
      var correct = u.rec[field];
      var options = pickOptions(correct, field, pool);
      if (options.length < 2) continue;           /* مش كفاية اختيارات */
      qs.push({ rec: u.rec, kind: kind, field: field, correct: correct, options: options });
    }
    return qs;
  }

  /* ------------------------------------------------ تشغيل جولة */
  function startRun(scope, title, units, n, globalPool) {
    var qs = buildQuestions(units, n, globalPool);
    if (!qs.length) { QAPI.toast('مش لاقي كلمات كفاية للاختبار'); return false; }
    RUN = { qs: qs, i: 0, score: 0, wrong: [], scope: scope, title: title, answered: false, chosen: null };
    return true;
  }
  function startQuick() {
    if (startRun('all', 'اختبار سريع', allUnits(), 10, null)) location.hash = '#/quiz';
  }
  function startTopic(id) {
    var t = topicById(id);
    if (!t) return;
    if (startRun('t:' + id, t.title || 'اختبار', unitsOfTopic(t), 10, null)) location.hash = '#/quiz';
  }
  function startSaved() {
    var s = QAPI.loadSaved ? QAPI.loadSaved() : [];
    if (s.length < 4) { QAPI.toast('محتاج ٤ كلمات محفوظة على الأقل'); return; }
    if (startRun('saved', 'اختبار المحفوظات', s.map(function (r) { return { rec: r, topic: '' }; }), 10, allUnits())) location.hash = '#/quiz';
  }
  function startHard() {
    var h = loadHard();
    if (h.length < 1) { QAPI.toast('مفيش كلمات صعبة لسه'); return; }
    if (startRun('hard', 'مراجعة الكلمات الصعبة', h.map(function (r) { return { rec: r, topic: '' }; }), Math.min(h.length, 10), allUnits())) location.hash = '#/quiz';
  }

  /* ------------------------------------------------ رسم الشاشات */
  function backHash() {
    if (!RUN) return '#/';
    if (RUN.scope === 'saved') return '#/saved';
    if (RUN.scope === 'hard') return '#/hard';
    if (RUN.scope.indexOf('t:') === 0) return '#/t/' + RUN.scope.slice(2);
    return '#/';
  }
  function playRec(rec) {
    try { QAPI.playRec(rec, null); } catch (e) {}
  }
  function renderQuestion() {
    var r = RUN, q = r.qs[r.i];
    var pct = Math.round((r.i / r.qs.length) * 100);
    var prompt = '';
    if (q.kind === 2) {
      prompt = '<div class="qzheard">اسمع الكلمة واختار الصح</div>' +
        '<button class="qzbig" data-qplay="1" aria-label="اسمع النطق">' + SPEAKER + '</button>';
    } else if (q.kind === 1) {
      prompt = '<div class="qzheard">المعنى العربي</div><div class="qzprompt ar">' + esc(q.rec.a) + '</div>' +
        '<div class="qzask">إيه الكلمة الإنجليزية؟</div>';
    } else {
      prompt = '<div class="qzheard">الكلمة الإنجليزية</div><div class="qzprompt en">' + esc(q.rec.w) + '</div>' +
        '<div class="qzask">إيه معناها بالعربي؟</div>';
    }
    var opts = '';
    for (var i = 0; i < q.options.length; i++) {
      var o = q.options[i];
      var cls = 'qzopt' + (q.kind === 1 || q.kind === 2 ? ' en' : ' ar');
      if (r.answered) {
        if (String(o) === String(q.correct)) cls += ' correct';
        else if (String(o) === String(r.chosen)) cls += ' wrong';
        else cls += ' dim';
      }
      opts += '<button class="' + cls + '" data-qopt="' + esc(String(o)) + '"' + (r.answered ? ' disabled' : '') + '>' +
        esc(String(o)) + '</button>';
    }
    var fb = '';
    if (r.answered) {
      var ok = String(r.chosen) === String(q.correct);
      fb = '<div class="qzfb ' + (ok ? 'ok' : 'no') + '">' +
        '<div class="qzfbt">' + (ok ? 'صح ✓' : 'الإجابة الصح: ' + esc(String(q.correct))) + '</div>' +
        '<div class="qzfbr"><b>' + esc(q.rec.w) + '</b><span>' + esc(q.rec.a) + '</span>' +
        '<button class="qzmini" data-qplay="1" aria-label="اسمع النطق">' + SPEAKER + '</button></div>' +
        '</div>' +
        '<button class="revnext qznext" data-qnext="1">' + (r.i >= r.qs.length - 1 ? 'النتيجة' : 'التالي') + '</button>';
    }
    app.innerHTML =
      '<div class="thead">' +
        '<button class="back" data-go="' + backHash() + '" aria-label="رجوع">' +
          '<svg viewBox="0 0 24 24"><path d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg>' +
        '</button>' +
        '<div><div class="tt">' + esc(r.title) + '</div>' +
        '<div class="st">سؤال ' + (r.i + 1) + ' من ' + r.qs.length + ' · ' + r.score + ' صح</div></div>' +
      '</div>' +
      '<div class="revwrap">' +
        '<div class="revprog"><span>' + (r.i + 1) + ' من ' + r.qs.length + '</span><span>' + pct + '%</span></div>' +
        '<div class="revbar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="revcard qzcard">' + prompt + '</div>' +
        '<div class="qzopts">' + opts + '</div>' +
        fb +
      '</div>';
    if (q.kind === 2 && !r.answered) playRec(q.rec);
  }
  function renderResult() {
    var r = RUN;
    var pct = Math.round((r.score / r.qs.length) * 100);
    var msg = pct === 100 ? 'ممتاز! كله صح' : pct >= 70 ? 'كويس جدًا' : pct >= 40 ? 'محتاج مراجعة' : 'كمّل وانت هتظبط';
    var wrongHtml = '';
    if (r.wrong.length) {
      wrongHtml = '<div class="savednote">الكلمات اللي غلطت فيها اتحفظت في «كلماتي الصعبة» وترجعلك تاني:</div><div class="words">';
      for (var i = 0; i < r.wrong.length; i++) {
        var w = r.wrong[i];
        wrongHtml += '<div class="word" data-speak="' + esc(w.s || w.w) + '" data-audio="' + esc(w.au || '') + '">' +
          '<div class="txt"><div class="en">' + esc(w.w) + '</div><div class="ar">' + esc(w.a) + '</div>' +
          (w.tp ? '<div class="res-topic">' + esc(w.tp) + '</div>' : '') + '</div>' +
          '<div class="wacts"><button class="spk" data-speak-btn="1" aria-label="اسمع النطق">' + SPEAKER + '</button></div>' +
        '</div>';
      }
      wrongHtml += '</div>';
    }
    app.innerHTML =
      '<div class="thead"><button class="back" data-go="' + backHash() + '" aria-label="رجوع">' +
        '<svg viewBox="0 0 24 24"><path d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg></button>' +
        '<div><div class="tt">' + esc(r.title) + '</div><div class="st">النتيجة</div></div></div>' +
      '<div class="revwrap">' +
        '<div class="qzscore"><div class="qzsnum">' + r.score + '/' + r.qs.length + '</div>' +
        '<div class="qzst">' + msg + '</div><div class="qzsp">' + pct + '%</div></div>' +
        '<div class="revacts">' +
          (r.wrong.length ? '<button class="revnext" data-qstart="wrong">راجع الغلط (' + r.wrong.length + ')</button>' : '') +
          '<button class="' + (r.wrong.length ? 'revsec' : 'revnext') + '" data-qstart="again">جولة تانية</button>' +
        '</div>' +
        (r.scope === 'hard' || r.scope === 'saved' ? '<button class="revdel" data-go="#/hard">كلماتي الصعبة</button>' : '') +
        wrongHtml +
      '</div>';
  }
  function renderQuiz() {
    if (!RUN) { location.hash = '#/'; return; }
    if (RUN.i >= RUN.qs.length) renderResult();
    else renderQuestion();
  }

  /* ------------------------------------------------ شاشة كلماتي الصعبة */
  function renderHard() {
    var h = loadHard();
    /* ١.٢١: الوضع الافتراضي إن الصفحة تفتح على وضع التكرار */
    if (window.__skipRepRedirect) { window.__skipRepRedirect = false; }
    else if (h.length && repModeOn()) { location.hash = '#/repeat/hard'; return; }
    var html = '<div class="thead">' +
      '<button class="back" data-go="#/" aria-label="رجوع">' +
        '<svg viewBox="0 0 24 24"><path d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg>' +
      '</button>' +
      '<div><div class="tt">كلماتي الصعبة</div><div class="st">' +
        (h.length ? h.length + ' كلمة محتاجة مراجعة' : 'مفيش كلمات صعبة لسه') + '</div></div></div>';
    if (!h.length) {
      html += '<div class="empty-saved"><div class="es-ico">🎯</div>' +
        '<div class="es-t">لسه مفيش كلمات صعبة</div>' +
        '<div class="es-s">دوس «اختبار سريع» وجاوب. أي كلمة تغلط فيها هتتسجل هنا وترجعلك تاني لحد ما تجيبها صح مرتين.</div>' +
        '<button class="revbtn2" data-go="#/quiz/all">ابدأ اختبار</button></div>';
    } else {
      html += '<div class="savedtop">' +
        '<button class="revbtn" data-qstart="hard"><span>اختبر نفسك في الصعبة (' + h.length + ')</span></button>' +
        repToggleHtml() +
        '<div class="savednote">الكلمة بتتشال من القائمة لما تجيبها صح مرتين على التوالي.</div></div><div class="words">';
      for (var i = 0; i < h.length; i++) {
        var w = h[i];
        html += '<div class="word" data-speak="' + esc(w.s || w.w) + '" data-audio="' + esc(w.au || '') + '">' +
          '<div class="txt"><div class="en">' + esc(w.w) + '</div><div class="ar">' + esc(w.a) + '</div>' +
          (w.tp ? '<div class="res-topic">' + esc(w.tp) + '</div>' : '') +
          (w.wrong ? '<div class="hint">غلطت فيها ' + w.wrong + ' مرة</div>' : '') + '</div>' +
          '<div class="wacts"><button class="spk" data-speak-btn="1" aria-label="اسمع النطق">' + SPEAKER + '</button></div>' +
        '</div>';
      }
      html += '</div><div class="tip">دوس على أي كلمة تسمع نطقها</div>';
    }
    app.innerHTML = html;
  }

  /* ------------------------------------------------ أحداث */
  function answer(chosen) {
    var r = RUN;
    if (!r || r.answered) return;
    var q = r.qs[r.i];
    r.answered = true;
    r.chosen = chosen;
    var ok = String(chosen) === String(q.correct);
    if (ok) {
      r.score++;
      markRight(q.rec);
    } else {
      r.wrong.push(q.rec);
      markWrong(q.rec);
    }
    renderQuestion();
    playRec(q.rec);
  }
  function next() {
    var r = RUN;
    if (!r) return;
    r.answered = false; r.chosen = null;
    r.i++;
    if (r.i >= r.qs.length) renderResult();
    else renderQuestion();
  }
  app.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var opt = t.closest('[data-qopt]');
    if (opt) { e.stopPropagation(); answer(opt.getAttribute('data-qopt')); return; }
    var nx = t.closest('[data-qnext]');
    if (nx) { e.stopPropagation(); next(); return; }
    var pl = t.closest('[data-qplay]');
    if (pl) {
      e.stopPropagation();
      if (RUN && RUN.qs[RUN.i]) playRec(RUN.qs[RUN.i].rec);
      return;
    }
    var tg = t.closest('[data-repmode]');
    if (tg) {
      e.stopPropagation();
      var nowOn = !repModeOn();
      setRepMode(nowOn);
      location.hash = nowOn ? '#/repeat/hard' : '#/hard';
      return;
    }
    var st = t.closest('[data-qstart]');
    if (st) {
      e.stopPropagation();
      var what = st.getAttribute('data-qstart');
      if (what === 'hard') { startHard(); if (location.hash === '#/hard') { location.hash = '#/quiz'; renderQuiz(); } }
      else if (what === 'saved') { startSaved(); if (location.hash === '#/saved') { location.hash = '#/quiz'; renderQuiz(); } }
      else if (what === 'wrong') {
        var w = RUN ? RUN.wrong.slice() : [];
        if (w.length && startRun('hard', 'مراجعة الغلط', w.map(function (x) { return { rec: x, topic: '' }; }), w.length, allUnits())) renderQuiz();
      } else if (what === 'again') {
        if (RUN) {
          var sc = RUN.scope, ttl = RUN.title;
          if (sc === 'all') startQuick();
          else if (sc === 'saved') startSaved();
          else if (sc === 'hard') startHard();
          else if (sc.indexOf('t:') === 0) startTopic(sc.slice(2));
          if (location.hash !== '#/quiz') { location.hash = '#/quiz'; renderQuiz(); }
        }
      }
      return;
    }
  }, true);

  /* ------------------------------------------------ التوجيه */
  window.QUIZ = {
    route: function (h) {
      if (h === '/quiz') { renderQuiz(); return; }
      if (h === '/hard') { renderHard(); return; }
      if (h === '/quiz/all') { if (startRun('all', 'اختبار سريع', allUnits(), 10, null)) renderQuiz(); return; }
      if (h.indexOf('/quiz/t/') === 0) {
        var id = h.slice(8);
        var tp = topicById(id);
        if (tp && startRun('t:' + id, tp.title || 'اختبار', unitsOfTopic(tp), 10, null)) renderQuiz();
        else location.hash = '#/';
        return;
      }
      if (h === '/quiz/saved') { startSaved(); renderQuiz(); return; }
      if (h === '/quiz/hard') { startHard(); renderQuiz(); return; }
      location.hash = '#/';
    },
    hardCount: updateHardCount,
    onRender: function () { updateHardCount(); }
  };
  updateHardCount();
})();
