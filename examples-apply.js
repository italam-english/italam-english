/* ١.٢٢: بتحط ex / exAr على كل مدخل من window.EXAMPLES بعد دمج المواضيع */
(function () {
  var EX = window.EXAMPLES || {};
  function put(it, key) {
    var e = EX[key];
    if (!e || !e.ex) return;
    it.ex = e.ex;
    if (e.exAr) it.exAr = e.exAr;
  }
  (window.TOPICS || []).forEach(function (t) {
    var idx = 0;
    (t.groups || [t]).forEach(function (g) {
      (g.items || []).forEach(function (it) {
        if (it) put(it, 't:' + t.id + ':' + idx);
        idx++;
      });
    });
  });
  if (window.CURRICULUM && window.CURRICULUM.grades) {
    window.CURRICULUM.grades.forEach(function (g) {
      (g.items || []).forEach(function (it, i) { if (it) put(it, 'c:' + g.id + ':' + i); });
    });
  }
  window.EXAMPLE_OF = function (topicId, idx) {
    if (topicId == null || idx == null) return null;
    var isGrade = false;
    if (window.CURRICULUM && window.CURRICULUM.grades) {
      for (var i = 0; i < window.CURRICULUM.grades.length; i++) if (window.CURRICULUM.grades[i].id === topicId) { isGrade = true; break; }
    }
    return EX[(isGrade ? 'c:' : 't:') + topicId + ':' + idx] || null;
  };
})();
