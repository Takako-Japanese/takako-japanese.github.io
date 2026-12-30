/* ============================================================
   日本語レッスン — トップ／レベル別／シーン別／辞書・ツールの
   カウント表示（data/*.json から件数を計算して [data-count] に反映）
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;

  /* 語彙帳の1語ずつを、語彙帳ページ（vocab.js）と同じルールで組み立てる */
  function buildVocabList(DATA) {
    var list = [];
    (DATA.drama || []).filter(function (x) { return x.level === '初級'; }).forEach(function (x) {
      (x.vocab || []).forEach(function () { list.push({ level: '初級', category: '日常会話' }); });
    });
    (DATA.readings || []).forEach(function (r) {
      (r.vocab || []).forEach(function (v) {
        list.push({ level: v.level || r.level || '中級', category: v.category || r.category || 'コラム' });
      });
    });
    (DATA.businessArticles || []).forEach(function (a) {
      (a.vocab || []).forEach(function () { list.push({ level: 'ビジネス', category: 'ビジネス記事' }); });
    });
    (DATA.news || []).forEach(function (x) {
      (x.vocab || []).forEach(function () { list.push({ level: 'ニュース', category: x.category || 'ニュース記事' }); });
    });
    return list;
  }
  function safe(p) { return p && typeof p.then === 'function' ? p.catch(function () { return null; }) : Promise.resolve(p); }

  async function init() {
    // トップ／シーン別ハブの色別チップ用の件数：そのページにデータ先があるときだけ読み込む
    function wants(key) { return !!document.querySelector('[data-count="' + key + '"]'); }
    var wantAdvNative = wants('a-native');
    var wantDramaDaily = wants('drama-daily');
    var wantDnAll = wants('dn-all');
    var wantG30 = wants('g30-total');
    var wantBooking = wants('travel-booking');
    var wantW40 = wants('w40-total');
    var res = await Promise.all([Site.Data.portal(), Site.Data.gojuon(), Site.Data.joshi(), Site.Data.numbers(), Site.Data.travel(), Site.Data.adjectives(),
      safe(Site.loadJSON('data/mid-native.json')), safe(Site.loadJSON('data/mid-discussions.json')), safe(Site.loadJSON('data/discussions.json')),
      safe(Site.loadJSON('data/daily-readings.json')), safe(Site.loadJSON('data/onomatopoeia.json')), safe(Site.loadJSON('data/kanji-reading.json')),
      wantAdvNative ? safe(Site.loadJSON('data/adv-native.json')) : Promise.resolve(null),
      wantDramaDaily ? safe(Site.loadJSON('data/drama-daily.json')) : Promise.resolve(null),
      wantDnAll ? safe(Site.loadJSON('data/daily-news.json')) : Promise.resolve(null),
      wantG30 ? safe(Site.loadJSON('data/graph30.json')) : Promise.resolve(null),
      wantBooking ? safe(Site.loadJSON('data/travel-booking.json')) : Promise.resolve(null),
      wantW40 ? safe(Site.loadJSON('data/weekly-readings.json')) : Promise.resolve(null)]);
    var DATA = res[0], GOJUON = res[1], JOSHI = res[2], NUM = res[3], TRAVEL = res[4], ADJ = res[5];
    var MIDNATIVE = res[6], MIDDISC = res[7], DISC = res[8], DAILYREAD = res[9], ONO = res[10], KANJI = res[11];
    var ADVNATIVE = res[12], DRAMADAILY = res[13], DAILYNEWS = res[14];
    var GRAPH30 = res[15], BOOKING = res[16], WEEKLY40 = res[17];
    var vocabList = buildVocabList(DATA);
    var vocabByLevel = {}, vocabByGenre = {};
    vocabList.forEach(function (v) {
      if (v.level) vocabByLevel[v.level] = (vocabByLevel[v.level] || 0) + 1;
      if (v.category) vocabByGenre[v.category] = (vocabByGenre[v.category] || 0) + 1;
    });
    var drList = (DAILYREAD && DAILYREAD.readings) ? DAILYREAD.readings : [];
    var midDiscThemes = 0;
    ((MIDDISC && MIDDISC.categories) || []).forEach(function (c) { midDiscThemes += (c.items || c.themes || []).length; });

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
      'vocab-all': vocabList.length,
      'vocab-lv-beginner': vocabByLevel['初級'] || 0,
      'vocab-lv-middle': vocabByLevel['中級'] || 0,
      'vocab-lv-advanced': vocabByLevel['上級'] || 0,
      'vocab-lv-business': vocabByLevel['ビジネス'] || 0,
      'vocab-lv-news': vocabByLevel['ニュース'] || 0,
      'vocab-g-文化・紀行': vocabByGenre['文化・紀行'] || 0,
      'vocab-g-ビジネス記事': vocabByGenre['ビジネス記事'] || 0,
      'vocab-g-日常会話': vocabByGenre['日常会話'] || 0,
      'vocab-g-科学・環境': vocabByGenre['科学・環境'] || 0,
      'vocab-g-学び・キャリア': vocabByGenre['学び・キャリア'] || 0,
      'vocab-g-ことば・教育': vocabByGenre['ことば・教育'] || 0,
      'vocab-g-社会・ビジネス': vocabByGenre['社会・ビジネス'] || 0,
      'vocab-g-ヘルス・暮らし': vocabByGenre['ヘルス・暮らし'] || 0,
      'm-native': (MIDNATIVE && MIDNATIVE.lessons) ? MIDNATIVE.lessons.length : 0,
      'm-disc': midDiscThemes,
      'a-disc': (DISC && DISC.themes) ? DISC.themes.length : 0,
      'dr-total': drList.length,
      'dr-mid': drList.filter(function (r) { return r.level === '中級'; }).length,
      'dr-adv': drList.filter(function (r) { return r.level === '上級'; }).length,
      'ono-all': (ONO && ONO.words) ? ONO.words.length : 0,
      'ono-cat': (ONO && ONO.categories) ? ONO.categories.length : 0,
      'ono-pairs': (ONO && ONO.contrastPairs) ? ONO.contrastPairs.length : 0,
      'kr-kanji': (KANJI && KANJI.kanji) ? KANJI.kanji.length : 0,
      'kr-quiz': (KANJI && KANJI.quiz) ? KANJI.quiz.length : 0,
      'adj-all': (ADJ.iWords || []).length + (ADJ.naWords || []).length,
      'adj-i': (ADJ.iWords || []).length,
      'adj-na': (ADJ.naWords || []).length,
      'adj-iend': (ADJ.naWords || []).filter(function (w) { return w.iEnd; }).length
    };

    /* 追加の件数：データが読めたときだけ上書き（読めなければHTMLの表記をそのまま残す） */
    if (TRAVEL && TRAVEL.realTalk && TRAVEL.realTalk.groups) counts['travel-real'] = TRAVEL.realTalk.groups.length;
    if (ADVNATIVE && ADVNATIVE.lessons) counts['a-native'] = ADVNATIVE.lessons.length;
    if (DRAMADAILY && DRAMADAILY.categories) {
      counts['drama-daily'] = DRAMADAILY.categories.reduce(function (a, c) { return a + ((c.items || []).length); }, 0);
    }
    if (DAILYNEWS && DAILYNEWS.articles) counts['dn-all'] = DAILYNEWS.articles.length;
    if (GRAPH30 && GRAPH30.rounds && GRAPH30.rounds.length) {
      var gLast = GRAPH30.rounds[GRAPH30.rounds.length - 1];
      counts['g30-total'] = (gLast.items || []).length;
    }
    if (BOOKING && BOOKING.categories) {
      counts['travel-booking'] = BOOKING.categories.reduce(function (a, c) { return a + ((c.items || []).length); }, 0);
    }
    if (WEEKLY40 && WEEKLY40.items) counts['w40-total'] = WEEKLY40.items.length;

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
