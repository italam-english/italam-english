/* جسر الويب: يشغّل ملفات الصوت المسجّلة ويستخدم نطق المتصفح عند عدم وجود ملف */
(function () {
  var cur = null;
  window.AndroidAudio = {
    play: function (src, text) {
      if (!src) return false;
      try {
        if (cur) { cur.pause(); cur.currentTime = 0; }
        cur = new Audio(src);
        cur.preload = 'auto';
        /* لو ملف الصوت مش موجود (كلمة اتضافت بعد تسجيل الأصوات) ننطقها بصوت المتصفح */
        if (text) cur.onerror = function () { try { window.AndroidTTS.speak(text); } catch (e) {} };
        var p = cur.play();
        if (p && p.catch) p.catch(function () {});
        return true;
      } catch (e) { return false; }
    },
    stop: function () { if (cur) { cur.pause(); cur.currentTime = 0; } return true; }
  };
  window.AndroidTTS = {
    speak: function (text) {
      if (!window.speechSynthesis || !text) return false;
      try {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US'; u.rate = 0.9;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    },
    copy: function (t) {
      try { if (navigator.clipboard) navigator.clipboard.writeText(t); } catch (e) {}
      return true;
    }
  };
})();

/* زر «حمّل للأندرويد» في الصفحة الرئيسية (نسخة الويب بس) */
(function () {
  function insert() {
    var app = document.getElementById('app');
    if (!app) return;
    if (document.getElementById('apk-cta')) return;
    if (!app.querySelector('.hero')) return;
    var tpl = document.getElementById('apk-cta-tpl');
    if (!tpl) return;
    var anchor = app.querySelector('.search') || app.querySelector('.hero');
    if (!anchor || !anchor.parentNode) return;
    anchor.parentNode.insertBefore(tpl.content.cloneNode(true), anchor.nextSibling);
  }
  function start() {
    insert();
    var app = document.getElementById('app');
    if (app && window.MutationObserver) new MutationObserver(insert).observe(app, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
