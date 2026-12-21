/* ============================================================
   إحصائيات مجهولة — PostHog Cloud
   المفتاح ده مفتاح مشروع عام بطبيعته (public project token) ومكتوب
   في توثيق PostHog إنه آمن للاستخدام في التطبيقات: بيسمح بالإرسال
   بس ومش بيقرأ أي بيانات. مفيش أي سر جوه التطبيق.
   مفيش بيانات شخصية: معرّف عشوائي على الجهاز نفسه وبس.
   ============================================================ */
(function () {
  var CFG = window.APP_CONFIG || {};
  var KEY = CFG.posthogKey || '';
  var EP = (CFG.posthogHost || 'https://us.i.posthog.com') + '/i/v0/e/';
  var IDK = 'ita_did';

  function did() {
    try {
      var v = localStorage.getItem(IDK);
      if (!v) {
        v = 'ita-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        localStorage.setItem(IDK, v);
      }
      return v;
    } catch (e) { return 'ita-anon'; }
  }

  function send(name, props) {
    if (!KEY) return;
    try {
      var p = props || {};
      p.app_version = CFG.version || '';
      p.platform = 'android';
      var body = JSON.stringify({ api_key: KEY, event: name, distinct_id: did(), properties: p });
      if (navigator.sendBeacon) { navigator.sendBeacon(EP, body); return; }
      if (window.fetch) fetch(EP, { method: 'POST', body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  var firstRun = false;
  try {
    if (!localStorage.getItem('ita_install')) { localStorage.setItem('ita_install', '1'); firstRun = true; }
  } catch (e) {}

  window.ITA = { event: send, id: did };
  if (firstRun) send('app_install', {});
  send('app_open', {});
})();
