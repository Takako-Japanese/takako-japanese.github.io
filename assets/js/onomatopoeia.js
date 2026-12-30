/* ============================================================
   日本語レッスン — オノマトペ82語（擬音語・擬態語）
   ・data/onomatopoeia.json を読み込み、5カテゴリ（4カテゴリ×10語＋ウェブトゥーン・漫画42語）を表示
   ・最上段に検索バーとカテゴリ／トーンのチップ
   ・カード上で 表記・韓国語の近い表現・意味・例文 がすぐ読める
   ・「覚えた」はこの端末の localStorage「onomatopoeia:done:v1」に保存
   ・強弱ペア比較（9組）を下部に表示
   ・UI 言語は SiteI18n（한국어 / 日本語）に追従
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  if (!Site) return;
  var esc = Site.esc, rubyHtml = Site.rubyHtml;
  var STORAGE_KEY = 'onomatopoeia:done:v1';

  var DATA = null;
  var doneIds = [];
  var state = { cat: 'all', tone: 'all', q: '' };

  function el(id) { return document.getElementById(id); }

  function lang() {
    try {
      return (window.SiteI18n && window.SiteI18n.current && window.SiteI18n.current() === 'ko') ? 'ko' : 'ja';
    } catch (e) { return 'ja'; }
  }

  var T = {
    ja: {
      searchPh: '単語・韓国語で検索',
      searchLabel: 'オノマトペを検索',
      catLabel: 'カテゴリで絞り込み',
      toneLabel: 'トーンで絞り込み',
      all: 'すべて',
      count: '{shown}語を表示中（全{total}語）',
      learned: '覚えた {n} / {total}',
      learn: '覚える',
      learnedBtn: '覚えた',
      koLabel: '🇰🇷 韓国語の近い表現',
      meaningLabel: '意味・ニュアンス',
      exampleLabel: '例文',
      altLabel: '表記',
      empty: '該当するオノマトペがありません。別の言葉で検索してみてください。',
      pairTitle: '⚖️ 強弱ペア比較（9組）',
      pairLead: '似た言葉の強さ・大きさの違いを並べて確認できます。',
      jumpPairs: '⚖️ 強弱ペア比較を見る',
      loading: '読み込み中…',
      loadError: 'オノマトペのデータを読み込めませんでした。ページを再読み込みしてください。',
      topLabel: '検索と絞り込み'
    },
    ko: {
      searchPh: '단어·한국어로 검색',
      searchLabel: '의성어·의태어 검색',
      catLabel: '카테고리로 좁히기',
      toneLabel: '톤으로 좁히기',
      all: '전체',
      count: '{shown}개 표시 중(전체 {total}개)',
      learned: '외움 {n} / {total}',
      learn: '외우기',
      learnedBtn: '외움',
      koLabel: '🇰🇷 가까운 한국어 표현',
      meaningLabel: '뜻·뉘앙스',
      exampleLabel: '예문',
      altLabel: '표기',
      empty: '해당하는 의성어·의태어가 없습니다. 다른 단어로 검색해 보세요.',
      pairTitle: '⚖️ 강약 비교 쌍(9세트)',
      pairLead: '비슷한 말의 강도·크기 차이를 나란히 확인할 수 있습니다.',
      jumpPairs: '⚖️ 강약 비교 쌍 보기',
      loading: '불러오는 중…',
      loadError: '의성어·의태어 데이터를 불러오지 못했습니다. 페이지를 새로고침해 주세요.',
      topLabel: '검색과 좁히기'
    }
  };

  function t(k) {
    var d = T[lang()] || T.ja;
    return d[k] != null ? d[k] : (T.ja[k] != null ? T.ja[k] : k);
  }
  function fmt(s, o) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; });
  }
  function kataToHira(s) {
    return String(s).replace(/[\u30a1-\u30f6]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0x60);
    });
  }
  function norm(s) {
    return kataToHira(String(s == null ? '' : s)).toLowerCase();
  }

  /* ---- 「覚えた」の保存 ---- */
  function loadDone() {
    try {
      var arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (x) { return typeof x === 'string'; });
    } catch (e) { return []; }
  }
  function saveDone(arr) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  /* ---- カテゴリ・トーンの参照 ---- */
  function catById(id) {
    var list = (DATA && DATA.categories) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return { id: id, icon: '', ja: id, ko: id };
  }
  function toneById(id) {
    var list = (DATA && DATA.tones) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return { id: id, icon: '', ja: id, ko: id };
  }
  function catName(c) { return lang() === 'ko' ? c.ko : c.ja; }
  function toneName(x) { return lang() === 'ko' ? x.ko : x.ja; }

  /* ---- 画面の骨組み（検索バー＋チップを最上段に） ---- */
  function shellHtml() {
    return '' +
      '<section class="card ono-top" id="ono-top" aria-label="' + esc(t('topLabel')) + '">' +
        '<input id="ono-search" class="search-input ono-search" type="search" autocomplete="off" ' +
          'placeholder="' + esc(t('searchPh')) + '" aria-label="' + esc(t('searchLabel')) + '">' +
        '<div class="ono-filter-label" id="ono-cat-label"></div>' +
        '<div class="chip-row ono-chips" id="ono-cat-chips" role="group"></div>' +
        '<div class="ono-filter-label" id="ono-tone-label"></div>' +
        '<div class="chip-row ono-chips" id="ono-tone-chips" role="group"></div>' +
        '<div class="stats-line ono-stats"><span id="ono-count"></span><span id="ono-learned"></span></div>' +
        '<div class="ono-jump"><a class="chip-link" href="#ono-pairs" id="ono-pairs-link"></a></div>' +
      '</section>' +
      '<div id="ono-grid" class="ono-grid"></div>' +
      '<section id="ono-pairs" class="ono-pairs card" aria-labelledby="ono-pairs-title"></section>';
  }

  /* ---- チップ ---- */
  function renderChips() {
    var ko = (lang() === 'ko');
    var counts = {};
    DATA.words.forEach(function (w) { counts[w.cat] = (counts[w.cat] || 0) + 1; });
    var cats = [{ id: 'all', icon: '', name: t('all'), n: DATA.words.length }].concat(
      DATA.categories.map(function (c) {
        return { id: c.id, icon: c.icon, name: ko ? c.ko : c.ja, n: counts[c.id] || 0 };
      })
    );
    el('ono-cat-chips').innerHTML = cats.map(function (c) {
      var on = state.cat === c.id;
      return '<button type="button" class="chip ono-chip' + (on ? ' active' : '') + '" data-cat="' + esc(c.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        (c.icon ? esc(c.icon) + ' ' : '') + esc(c.name) + ' <span class="ono-chip-n">' + c.n + '</span></button>';
    }).join('');

    var tones = [{ id: 'all', icon: '', name: t('all') }].concat(
      DATA.tones.map(function (x) { return { id: x.id, icon: x.icon, name: ko ? x.ko : x.ja }; })
    );
    el('ono-tone-chips').innerHTML = tones.map(function (x) {
      var on = state.tone === x.id;
      return '<button type="button" class="chip ono-chip' + (on ? ' active' : '') + '" data-tone="' + esc(x.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        (x.icon ? esc(x.icon) + ' ' : '') + esc(x.name) + '</button>';
    }).join('');
  }

  /* ---- 絞り込み ---- */
  function filteredWords() {
    var q = norm(state.q.trim());
    return DATA.words.filter(function (w) {
      if (state.cat !== 'all' && w.cat !== state.cat) return false;
      if (state.tone !== 'all' && w.tone !== state.tone) return false;
      if (q) {
        var c = catById(w.cat);
        var hay = norm([
          w.word, w.kana || '', w.alt || '', w.ko, w.meaningJa, w.meaningKo,
          (w.exJa || '').replace(/[{}|]/g, ''), w.exKo, c.ja, c.ko
        ].join(' '));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  /* ---- カード ---- */
  function cardHtml(w) {
    var ko = (lang() === 'ko');
    var c = catById(w.cat);
    var tn = toneById(w.tone);
    var done = doneIds.indexOf(w.id) !== -1;
    return '<article class="ono-card tone-' + esc(w.tone) + (done ? ' is-done' : '') + '" data-card="' + esc(w.id) + '">' +
      '<div class="ono-card-top">' +
        '<div class="ono-word-wrap">' +
          '<span class="ono-word" lang="ja">' + rubyHtml(w.word) + '</span>' +
          (w.alt ? '<span class="ono-alt">' + esc(t('altLabel')) + '：<span lang="ja">' + rubyHtml(w.alt) + '</span></span>' : '') +
        '</div>' +
        '<button type="button" class="ono-learn-btn' + (done ? ' is-done' : '') + '" data-learn="' + esc(w.id) + '" aria-pressed="' + (done ? 'true' : 'false') + '">' +
          (done ? '✓ ' + esc(t('learnedBtn')) : esc(t('learn'))) + '</button>' +
      '</div>' +
      '<div class="ono-tags">' +
        '<span class="tag ono-cat-tag">' + (c.icon ? esc(c.icon) + ' ' : '') + esc(ko ? c.ko : c.ja) + '</span>' +
        '<span class="tag ono-tone-tag tone-' + esc(w.tone) + '">' + (tn.icon ? esc(tn.icon) + ' ' : '') + esc(ko ? tn.ko : tn.ja) + '</span>' +
      '</div>' +
      '<div class="ono-ko-box">' +
        '<span class="ono-ko-label">' + esc(t('koLabel')) + '</span>' +
        '<span class="ono-ko" lang="ko">' + esc(w.ko) + '</span>' +
      '</div>' +
      '<div class="ono-mean">' +
        '<span class="ono-block-label">' + esc(t('meaningLabel')) + '</span>' +
        '<p class="ono-mean-ja" lang="ja">' + esc(w.meaningJa) + '</p>' +
        '<p class="ono-mean-ko" lang="ko">' + esc(w.meaningKo) + '</p>' +
      '</div>' +
      '<div class="ono-ex">' +
        '<span class="ono-block-label">' + esc(t('exampleLabel')) + '</span>' +
        '<p class="ono-ex-ja" lang="ja">' + rubyHtml(w.exJa) + '</p>' +
        '<p class="ono-ex-ko" lang="ko">' + esc(w.exKo) + '</p>' +
      '</div>' +
    '</article>';
  }

  function renderGrid() {
    var list = filteredWords();
    var grid = el('ono-grid');
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = '<div class="ono-empty card">' + esc(t('empty')) + '</div>';
    } else {
      grid.innerHTML = list.map(cardHtml).join('');
    }
    el('ono-count').textContent = fmt(t('count'), { shown: list.length, total: DATA.words.length });
    updateLearnedCount();
  }

  function updateLearnedCount() {
    var n = DATA.words.filter(function (w) { return doneIds.indexOf(w.id) !== -1; }).length;
    var node = el('ono-learned');
    if (node) node.textContent = fmt(t('learned'), { n: n, total: DATA.words.length });
  }

  /* ---- 強弱ペア比較 ---- */
  function renderPairs() {
    var host = el('ono-pairs');
    if (!host) return;
    var pairs = DATA.contrastPairs || [];
    var html = '<h2 class="ono-pairs-title" id="ono-pairs-title">' + esc(t('pairTitle')) + '</h2>' +
      '<p class="ono-pairs-lead">' + esc(t('pairLead')) + '</p>' +
      '<div class="ono-pair-grid">';
    pairs.forEach(function (p) {
      html += '<div class="ono-pair">' +
        '<h3 class="ono-pair-head"><span class="ono-pair-ico" aria-hidden="true">' + esc(p.icon || '') + '</span>' +
          '<span class="ono-pair-title-ja" lang="ja">' + esc(p.titleJa) + '</span>' +
          '<span class="ono-pair-title-ko" lang="ko">' + esc(p.titleKo) + '</span></h3>' +
        '<ol class="ono-pair-steps">';
      (p.steps || []).forEach(function (s, i) {
        html += '<li class="ono-pair-step">' +
          '<div class="ono-pair-step-top">' +
            '<span class="ono-pair-num" aria-hidden="true">' + (i + 1) + '</span>' +
            '<span class="ono-pair-word" lang="ja">' + esc(s.word) + '</span>' +
            '<span class="ono-pair-ko" lang="ko">' + esc(s.ko) + '</span>' +
          '</div>' +
          '<p class="ono-pair-note-ja" lang="ja">' + esc(s.noteJa) + '</p>' +
          '<p class="ono-pair-note-ko" lang="ko">' + esc(s.noteKo) + '</p>' +
        '</li>';
      });
      html += '</ol></div>';
    });
    html += '</div>';
    host.innerHTML = html;
  }

  /* ---- 全体の描画 ---- */
  function renderAll() {
    if (!DATA) return;
    el('ono-cat-label').textContent = t('catLabel');
    el('ono-tone-label').textContent = t('toneLabel');
    var input = el('ono-search');
    if (input) {
      input.setAttribute('placeholder', t('searchPh'));
      input.setAttribute('aria-label', t('searchLabel'));
    }
    var top = el('ono-top');
    if (top) top.setAttribute('aria-label', t('topLabel'));
    var link = el('ono-pairs-link');
    if (link) link.textContent = t('jumpPairs');
    renderChips();
    renderGrid();
    renderPairs();
  }

  /* ---- 「覚えた」トグル ---- */
  function toggleLearn(btn) {
    var id = btn.getAttribute('data-learn');
    var i = doneIds.indexOf(id);
    if (i === -1) doneIds.push(id); else doneIds.splice(i, 1);
    saveDone(doneIds);
    var on = doneIds.indexOf(id) !== -1;
    btn.classList.toggle('is-done', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? '✓ ' + t('learnedBtn') : t('learn');
    var card = btn.parentNode && btn.parentNode.parentNode ? btn.parentNode.parentNode : null;
    if (card && card.classList && card.classList.contains('ono-card')) card.classList.toggle('is-done', on);
    updateLearnedCount();
  }

  function bind() {
    var app = el('ono-app');
    if (!app) return;
    app.addEventListener('click', function (e) {
      var node = e.target;
      while (node && node !== app && !(node.getAttribute && (node.hasAttribute('data-cat') || node.hasAttribute('data-tone') || node.hasAttribute('data-learn')))) {
        node = node.parentNode;
      }
      if (!node || node === app) return;
      if (node.hasAttribute('data-cat')) {
        state.cat = node.getAttribute('data-cat');
        renderChips();
        renderGrid();
      } else if (node.hasAttribute('data-tone')) {
        state.tone = node.getAttribute('data-tone');
        renderChips();
        renderGrid();
      } else if (node.hasAttribute('data-learn')) {
        toggleLearn(node);
      }
    });
    var input = el('ono-search');
    if (input) {
      input.addEventListener('input', function () {
        state.q = input.value;
        renderGrid();
      });
    }
  }

  function showError(err) {
    var app = el('ono-app');
    if (!app) return;
    app.innerHTML = '<div class="ono-empty card">' + esc(t('loadError')) +
      (err && err.message ? '<br><small>' + esc(err.message) + '</small>' : '') + '</div>';
  }

  /* ---- URL の ?q= を検索欄へ引き継ぐ（トップ検索の結果からそのまま絞り込める） ---- */
  function applyInitialQuery() {
    try {
      var q = new URLSearchParams(window.location.search).get('q');
      if (q) {
        state.q = q;
        var input = el('ono-search');
        if (input) input.value = q;
      }
    } catch (e) {}
  }

  function init() {
    var app = el('ono-app');
    if (!app) return;
    app.innerHTML = '<div class="card ono-loading">' + esc(t('loading')) + '</div>';
    doneIds = loadDone();
    Site.loadJSON('data/onomatopoeia.json').then(function (data) {
      DATA = data;
      app.innerHTML = shellHtml();
      bind();
      applyInitialQuery();
      renderAll();
      document.addEventListener('site:langchange', function () { renderAll(); });
    }).catch(showError);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
