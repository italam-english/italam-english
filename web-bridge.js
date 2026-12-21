/* جسر الويب: يشغّل ملفات الصوت المسجّلة ويستخدم نطق المتصفح عند عدم وجود ملف */
(function () {
  var cur = null;
  window.AndroidAudio = {
    play: function (src) {
      if (!src) return false;
      try {
        if (cur) { cur.pause(); cur.currentTime = 0; }
        cur = new Audio(src);
        cur.preload = 'auto';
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
