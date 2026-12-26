/* service worker: يخزّن واجهة التطبيق أول مرة، والصوت عند الطلب */
var CACHE = 'italam-prev118o';
var SHELL = [
  './', './index.html', './style.css', './config.js', './tips.js', './data.js',
  './data2.js', './core.js', './wotd-audio.js', './wotd-blocklist.js', './curriculum.js', './analytics.js', './app.js', './web-bridge.js',
  './fonts/cairo-arabic.woff2', './fonts/cairo-latin.woff2', './fonts/cairo-latin-ext.woff2',
  './logo.png', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('italam-prev') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/audio/') !== -1) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          if (res && res.status === 200) c.put(req, res.clone());
          return res;
        });
      });
    }));
    return;
  }
  /* واجهة التطبيق: من الشبكة الأول عشان التحديثات تبان فورًا، ومن الكاش لما النت يقطع */
  e.respondWith(caches.open(CACHE).then(function (c) {
    var net = (req.mode === 'navigate') ? fetch(req, { cache: 'no-store' }) : fetch(req);
    return net.then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') c.put(req, res.clone());
      return res;
    }).catch(function () {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return c.match('./index.html');
        return hit;
      });
    });
  }));
});
