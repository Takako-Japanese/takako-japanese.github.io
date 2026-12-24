/* ============================================================
   日本語レッスン — 語彙帳ページ（184語）
   レベル別・ジャンル別・検索で絞り込み、「覚える」チェックと意味を隠すテスト
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, Progress = Site.Progress;
  var el = UI.el;

  var ALL_VOCAB = [];
  var VOCAB_LEVELS = ['すべて', '初級', '中級', '上級', 'ビジネス', 'ニュース'];
  var state = { sub: 'all', vocabLevel: 'すべて', vocabGenre: 'すべて', vocabQuery: '', hideMeaning: false };
  var subListeners = [];

  function emitChange() {
    subListeners.forEach(function (fn) { try { fn(); } catch (e) {} });
  }

  /* タブ切替（語彙リスト ／ い形容詞・な形容詞）。?sub=adj で直接開けます */
  function applySub(sub) {
    state.sub = sub === 'adj' ? 'adj' : 'all';
    var allView = el('vocab-view'), adjView = el('adj-view');
    if (allView) allView.style.display = state.sub === 'all' ? 'block' : 'none';
    if (adjView) adjView.style.display = state.sub === 'adj' ? 'block' : 'none';
    var bAll = el('vocab-tab-all'), bAdj = el('vocab-tab-adj');
    if (bAll) {
      bAll.classList.toggle('active', state.sub === 'all');
      bAll.setAttribute('aria-selected', state.sub === 'all' ? 'true' : 'false');
    }
    if (bAdj) {
      bAdj.classList.toggle('active', state.sub === 'adj');
      bAdj.setAttribute('aria-selected', state.sub === 'adj' ? 'true' : 'false');
    }
    updateTag();
    emitChange();
  }

  function updateTag() {
    var tag = el('vocab-list-tag');
    if (!tag) return;
    if (state.sub === 'adj') {
      tag.textContent = '🎨 い形容詞・な形容詞';
    } else {
      tag.textContent = '📚 語彙リスト（' + ALL_VOCAB.length + '語）';
    }
  }

  function setTag(text) {
    var tag = el('vocab-list-tag');
    if (tag) tag.textContent = text;
  }

  function buildVocab(DATA) {
    var list = [];
    (DATA.drama || []).filter(function (x) { return x.level === '初級'; }).forEach(function (x) {
      (x.vocab || []).forEach(function (pair, i) {
        var m = String(pair[0]).match(/^(.+?)（(.+?)）$/);
        list.push({
          id: x.id + '_dv' + (i + 1),
          word: m ? m[1] : String(pair[0]),
          reading: m ? m[2] : '',
          meaning: x.genre || '入門日常会話',
          ko: pair[1] || '',
          category: '日常会話',
          level: '初級',
          sourceTitle: x.title || ''
        });
      });
    });
    (DATA.readings || []).forEach(function (r) {
      (r.vocab || []).forEach(function (v) {
        list.push(Object.assign({}, v, { level: v.level || r.level || '中級', category: v.category || r.category || '読み物' }));
      });
    });
    (DATA.businessArticles || []).forEach(function (a) {
      (a.vocab || []).forEach(function (v) {
        list.push(Object.assign({}, v, { level: 'ビジネス', category: 'ビジネス記事', sourceTitle: a.title || '' }));
      });
    });
    (DATA.news || []).forEach(function (n) {
      (n.vocab || []).forEach(function (v) {
        list.push(Object.assign({}, v, { level: 'ニュース', category: n.category || 'ニュース記事', sourceTitle: n.title || '' }));
      });
    });
    return list;
  }

  function renderVocab() {
    UI.renderChips('vocab-level-chips', VOCAB_LEVELS, state.vocabLevel, function (lv) {
      state.vocabLevel = lv;
      state.vocabGenre = 'すべて';
      renderVocab();
    });
    var availGenres = ['すべて'].concat(ALL_VOCAB.filter(function (v) {
      return state.vocabLevel === 'すべて' || v.level === state.vocabLevel;
    }).map(function (v) { return v.category; }).filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; }));
    if (availGenres.indexOf(state.vocabGenre) === -1) state.vocabGenre = 'すべて';
    UI.renderChips('vocab-genre-chips', availGenres, state.vocabGenre, function (g) { state.vocabGenre = g; renderVocab(); });

    var q = state.vocabQuery.trim().toLowerCase();
    var list = ALL_VOCAB.filter(function (v) {
      if (state.vocabLevel !== 'すべて' && v.level !== state.vocabLevel) return false;
      if (state.vocabGenre !== 'すべて' && v.category !== state.vocabGenre) return false;
      if (q && !(v.word + ' ' + v.reading + ' ' + v.meaning + ' ' + v.ko + ' ' + v.level + ' ' + v.category).toLowerCase().includes(q)) return false;
      return true;
    });
    var mCount = ALL_VOCAB.filter(function (v) { return Progress.isMastered(v.id); }).length;
    el('vocab-count').textContent = list.length + '語を表示中（全' + ALL_VOCAB.length + '語）';
    el('vocab-mastered-count').textContent = '覚えた ' + mCount + ' / ' + ALL_VOCAB.length;

    var grid = el('vocab-grid');
    if (!list.length) {
      grid.innerHTML = '<div class="empty-note card">該当する語彙がありません。</div>';
      return;
    }
    grid.innerHTML = '';
    list.forEach(function (v) {
      var card = document.createElement('div');
      card.className = 'vocab-card on-ground' + (state.hideMeaning ? ' vocab-hidden' : '');
      var m = Progress.isMastered(v.id);
      card.innerHTML =
        '<div class="vocab-top">' +
          '<div><span class="vocab-word">' + esc(v.word) + '</span> <span class="vocab-read">' + esc(v.reading) + '</span></div>' +
          '<button type="button" class="vocab-check ' + (m ? 'mastered' : '') + '">' + (m ? '覚えた' : '覚える') + '</button>' +
        '</div>' +
        '<div class="vocab-mean">' + esc(v.meaning) + '</div>' +
        '<div class="vocab-ko">' + esc(v.ko) + '</div>' +
        '<div style="margin-top:8px;font-size:12px;color:var(--faint);">' + esc(v.category) + '・' + esc(v.level) + '</div>';
      card.addEventListener('click', function () {
        if (state.hideMeaning) card.classList.toggle('vocab-hidden');
      });
      card.querySelector('.vocab-check').addEventListener('click', function (e) {
        e.stopPropagation();
        var nm = Progress.toggleMastered(v.id);
        e.target.classList.toggle('mastered', nm);
        e.target.textContent = nm ? '覚えた' : '覚える';
        el('vocab-mastered-count').textContent = '覚えた ' + ALL_VOCAB.filter(function (x) { return Progress.isMastered(x.id); }).length + ' / ' + ALL_VOCAB.length;
      });
      grid.appendChild(card);
    });
  }

  async function init() {
    var DATA = await Site.Data.portal();
    ALL_VOCAB = buildVocab(DATA);
    // URL の ?sub=adj で「い形容詞・な形容詞」タブを直接開く
    var params = new URLSearchParams(window.location.search);
    var sub0 = params.get('sub') === 'adj' ? 'adj' : 'all';
    // URL の ?q= は語彙帳の検索の初期値（トップの検索結果から移動したとき）
    var q0 = params.get('q');
    if (q0 && sub0 === 'all') {
      state.vocabQuery = q0;
      var vs0 = el('vocab-search');
      if (vs0) vs0.value = q0;
    }
    UI.on('vocab-search', 'input', function (e) { state.vocabQuery = e.target.value; renderVocab(); });
    UI.on('vocab-tab-all', 'click', function () {
      if (state.sub === 'all') return;
      applySub('all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    UI.on('vocab-tab-adj', 'click', function () {
      if (state.sub === 'adj') return;
      applySub('adj');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    UI.on('toggle-hide-btn', 'click', function (e) {
      state.hideMeaning = !state.hideMeaning;
      e.target.classList.toggle('active', state.hideMeaning);
      e.target.textContent = state.hideMeaning ? 'テスト中（タップで表示）' : '意味を隠してテスト';
      renderVocab();
      emitChange();
    });
    renderVocab();
    applySub(sub0);
  }

  // い形容詞・な形容詞タブ（adjectives.js）から使う共有窓口
  window.VocabUI = {
    sub: function () { return state.sub; },
    hide: function () { return state.hideMeaning; },
    allCount: function () { return ALL_VOCAB.length; },
    onChange: function (fn) { if (typeof fn === 'function') subListeners.push(fn); },
    setTag: setTag
  };

  function showError(err) {
    var host = document.querySelector('.app');
    if (!host) return;
    var div = document.createElement('div');
    div.className = 'empty-note card';
    div.style.marginTop = '12px';
    div.textContent = 'データの読み込みに失敗しました。ページを再読み込みしてください。（' + (err && err.message ? err.message : err) + '）';
    host.appendChild(div);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init().catch(showError); });
  else init().catch(showError);
})();
