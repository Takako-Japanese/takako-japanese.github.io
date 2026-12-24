/* ============================================================
   日本語レッスン — トップ／レベル別／シーン別／辞書・ツールの
   カウント表示（data/*.json から件数を計算して [data-count] に反映）
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;

  function buildVocabCount(DATA) {
    var n = 0;
    (DATA.drama || []).filter(function (x) { return x.level === '初級'; }).forEach(function (x) { n += (x.vocab || []).length; });
    (DATA.readings || []).forEach(function (r) { n += (r.vocab || []).length; });
    (DATA.businessArticles || []).forEach(function (a) { n += (a.vocab || []).length; });
    (DATA.news || []).forEach(function (x) { n += (x.vocab || []).length; });
    return n;
  }

  async function init() {
    var res = await Promise.all([Site.Data.portal(), Site.Data.gojuon(), Site.Data.joshi(), Site.Data.numbers(), Site.Data.travel(), Site.Data.adjectives()]);
    var DATA = res[0], GOJUON = res[1], JOSHI = res[2], NUM = res[3], TRAVEL = res[4], ADJ = res[5];

    var gradeOf = function (g) { return g.grade || (String(g.level || '').indexOf('N1') !== -1 ? '上級' : '中級'); };
    var grammar = DATA.grammar || [];
    var midLessons = DATA.midLessons || [];
    var drama = DATA.drama || [];
    var readings = DATA.readings || [];
    var midExpr = midLessons.filter(function (l) { return l.kind === '会話・表現'; }).length;
    var midCulture = midLessons.length - midExpr;
    var gMid = grammar.filter(function (g) { return gradeOf(g) !== '上級'; }).length;
    var gAdv = grammar.filter(function (g) { return gradeOf(g) === '上級'; }).length;
    var rMid = readings.filter(function (r) { return r.level === '中級'; }).length;
    var rAdv = readings.filter(function (r) { return r.level === '上級'; }).length;
    var dMid = drama.filter(function (d) { return d.level === '中級'; }).length;
    var dAdv = drama.filter(function (d) { return d.level === '上級'; }).length;

    var gojuonCount = ['seion', 'dakuon', 'yoon'].reduce(function (a, k) { return a + (GOJUON[k] ? Number(GOJUON[k].count) || 0 : 0); }, 0);

    var counts = {
      'b-grammar': (DATA.beginnerLessons || []).length,
      'b-conv': drama.filter(function (d) { return d.level === '初級'; }).length,
      'b-compare': (DATA.comparisonTables || []).length,
      'b-joshi': (JOSHI.kaku ? JOSHI.kaku.rows.length : 0) + (JOSHI.fuku ? JOSHI.fuku.rows.length : 0),
      'b-joshi-compare': (JOSHI.comparisons || []).length,
      'b-gojuon': gojuonCount,
      'b-gojuon-notes': (GOJUON.notes || []).length,
      'b-numbers-tables': 11,
      'm-grammar': midExpr + gMid,
      'm-expr': midExpr,
      'm-notes': gMid,
      'm-conv': midCulture + dMid,
      'm-culture': midCulture,
      'm-drama': dMid,
      'm-readings': rMid,
      'a-grammar': gAdv,
      'a-conv': dAdv,
      'a-topics': rAdv,
      'a-readings': rAdv,
      'biz-conv': (DATA.business || []).length,
      'biz-articles': (DATA.businessArticles || []).length,
      'biz-graph': (DATA.bizGraph && DATA.bizGraph.charts ? DATA.bizGraph.charts.length : 0),
      'drama-all': drama.length,
      'news-all': (DATA.news || []).length,
      'travel-scenes': (TRAVEL.scenes || []).length,
      'travel-vocab': (TRAVEL.vocab || []).length,
      'vocab-all': buildVocabCount(DATA),
      'adj-all': (ADJ.iWords || []).length + (ADJ.naWords || []).length,
      'adj-i': (ADJ.iWords || []).length,
      'adj-na': (ADJ.naWords || []).length,
      'adj-iend': (ADJ.naWords || []).filter(function (w) { return w.iEnd; }).length
    };

    document.querySelectorAll('[data-count]').forEach(function (node) {
      var k = node.getAttribute('data-count');
      if (Object.prototype.hasOwnProperty.call(counts, k)) node.textContent = String(counts[k]);
    });
  }

  function showError(err) {
    var host = document.querySelector('.app');
    if (!host) return;
    var div = document.createElement('div');
    div.className = 'empty-note card';
    div.style.marginTop = '12px';
    div.textContent = '件数の読み込みに失敗しました。ページを再読み込みしてください。（' + (err && err.message ? err.message : err) + '）';
    host.appendChild(div);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init().catch(showError); });
  else init().catch(showError);
})();
