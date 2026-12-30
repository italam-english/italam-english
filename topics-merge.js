/* ============================================================
   ١.١٨ — دمج المواضيع المكررة/المتقاربة + شيل «كلمات أساسية» من الفهرس
   الملف ده بيشتغل بعد topics-118.js وبيعيد بناء window.TOPICS.
   كل كلمة بتاخد au صريح (مسار ملف الصوت الأصلي) وk صريح (مفتاح الحفظ)،
   عشان دمج المواضيع ما يضيّعش الصوت ولا الكلمات المحفوظة.
   ============================================================ */
(function () {
  if (!window.TOPICS || !window.TOPICS.length) return;

  var MERGE = [
    { ids: ['animals', 'animals2'],       title: 'الحيوانات',        en: 'Animals',            icon: '🐾' },
    { ids: ['body', 'body2'],             title: 'جسم الإنسان',      en: 'The Body',           icon: '🫀' },
    { ids: ['sports', 'sports2'],         title: 'الرياضة',          en: 'Sports',             icon: '⚽' },
    { ids: ['jobs', 'jobs2'],             title: 'المهن',            en: 'Jobs',               icon: '💼' },
    { ids: ['restaurant', 'restaurant2'], title: 'المطعم',           en: 'Restaurant',         icon: '🍽️' },
    { ids: ['sent-fitness', 'sent-sport'],title: 'جمل الرياضة',      en: 'Sports Sentences',   icon: '🏃' },
    { ids: ['clothes', 'clothes2'],       title: 'الملابس والمظهر',  en: 'Clothes & Look',     icon: '👕' },
    { ids: ['school', 'education'],       title: 'المدرسة والتعليم', en: 'School & Education', icon: '🎒' },
    { ids: ['food', 'food2'],             title: 'الأكل والمشروبات', en: 'Food & Drinks',      icon: '🍎' },
    { ids: ['feelings', 'emotions2'],     title: 'المشاعر والصفات',  en: 'Feelings',           icon: '😊' },
    { ids: ['house', 'house2', 'furniture'], title: 'البيت والأثاث', en: 'Home & Furniture',   icon: '🏠' },
    { ids: ['verbs', 'verbs-plus'],       title: 'الأفعال',          en: 'Verbs',              icon: '🏃' },
    { ids: ['adjectives', 'adjectives-plus'], title: 'الصفات',       en: 'Adjectives',         icon: '⭐' },
    { ids: ['sent-advice', 'sent-advice2'], title: 'نصايح مفيدة',    en: 'Advice',             icon: '💡' },
    { ids: ['tech', 'computer'],          title: 'التكنولوجيا والكمبيوتر', en: 'Tech & Computer', icon: '💻' }
  ];

  function audioPath(topicId, idx, side) {
    return 'audio/' + topicId + '/' + ('00' + idx).slice(-3) + (side === 'b' ? 'b' : '') + '.mp3';
  }
  function savedKey(topicId, idx, side) {
    return String(topicId) + '|' + idx + '|' + (side || '');
  }
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  var byId = Object.create(null);
  var owner = Object.create(null);
  MERGE.forEach(function (g, gi) {
    g.ids.forEach(function (id) { byId[id] = g; owner[id] = gi; });
  });

  var src = window.TOPICS;
  var emitted = Object.create(null);
  var out = [];

  src.forEach(function (t) {
    if (!t || t.id === 'core300') return;          /* نسخة مكررة من كلمات المواضيع — مش موضوع */
    var g = byId[t.id];
    if (!g) { out.push(t); return; }
    if (emitted[g.ids[0]]) return;                 /* اتصدر في مكان أول عضو */
    emitted[g.ids[0]] = 1;

    var items = [], seen = Object.create(null);
    g.ids.forEach(function (id) {
      var member = null, i;
      for (i = 0; i < src.length; i++) if (src[i] && src[i].id === id) { member = src[i]; break; }
      if (!member) return;
      var idx = 0;
      (member.groups || [member]).forEach(function (gr) {
        (gr.items || []).forEach(function (it) {
          if (it) {
            var key = norm(it.w);
            if (key && !seen[key]) {
              seen[key] = 1;
              var copy = {}, p;
              for (p in it) if (Object.prototype.hasOwnProperty.call(it, p)) copy[p] = it[p];
              if (!copy.au) copy.au = audioPath(member.id, idx, '');
              if (!copy.k) copy.k = savedKey(member.id, idx, '');
              items.push(copy);
            }
          }
          idx++;
        });
      });
    });

    out.push({
      id: g.ids[0],
      title: g.title,
      en: g.en,
      icon: g.icon,
      items: items
    });
  });

  window.TOPICS = out;
})();
