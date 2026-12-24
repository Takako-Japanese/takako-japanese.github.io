/* ============================================================
   日本語レッスン — 語彙帳：い形容詞・な形容詞（?sub=adj）
   ・data/adjectives.json を読み込み、活用早見表・い終わり解説・
     フィルタ・検索・カード（覚えるチェック／意味を隠すテスト）を描画
   ============================================================ */
(function () {
  'use strict';

  var Site = window.Site;
  var UI = window.UI;
  var esc = Site.esc, rubyHtml = Site.rubyHtml, Progress = Site.Progress;
  var el = UI.el;

  var DATA = null;
  var I_WORDS = [], NA_WORDS = [], THEME_LABEL = {};
  var TYPE_CHIPS = [
    { value: 'all', label: 'すべて' },
    { value: 'i', label: 'い形容詞' },
    { value: 'na', label: 'な形容詞' },
    { value: 'iend', label: '⚠️ い終わりのな形容詞' }
  ];
  var state = { type: 'all', theme: 'all', query: '' };

  function plainRuby(s) {
    return String(s == null ? '' : s).replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$1');
  }
  function themeKey(w) { return w.type + ':' + w.theme; }
  function allWords() { return I_WORDS.concat(NA_WORDS); }
  function isHidden() {
    return !!(window.VocabUI && window.VocabUI.hide && window.VocabUI.hide());
  }

  /* ---- 活用ミニ早見表 ---- */
  function renderQuickTable() {
    var host = el('adj-quick');
    if (!host || !DATA.quickTable) return;
    var qt = DATA.quickTable;
    var head = '<tr>' + (qt.headers || []).map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>';
    var rows = (qt.rows || []).map(function (r) {
      return '<tr>' +
        '<th scope="row" class="aq-label">' + esc(r.label) + '</th>' +
        '<td><span class="aq-main">' + esc(r.i) + '</span>' + (r.iEx ? '<span class="aq-ex">' + esc(r.iEx) + '</span>' : '') + '</td>' +
        '<td><span class="aq-main">' + esc(r.na) + '</span>' + (r.naEx ? '<span class="aq-ex">' + esc(r.naEx) + '</span>' : '') + '</td>' +
        '</tr>';
    }).join('');
    var tips = (qt.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    host.innerHTML =
      '<h2 class="adj-h2">' + esc(qt.title) + '</h2>' +
      (qt.subtitle ? '<p class="adj-sub">' + esc(qt.subtitle) + '</p>' : '') +
      '<div class="adj-table-scroll" tabindex="0" role="region" aria-label="' + esc(qt.title) + '">' +
        '<table class="adj-quick-table"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table>' +
      '</div>' +
      (tips ? '<ul class="adj-tips">' + tips + '</ul>' : '');
  }

  /* ---- 「い」で終わるのに な形容詞 ---- */
  function renderIEndNote() {
    var host = el('adj-iend');
    if (!host || !DATA.iEndNote) return;
    var n = DATA.iEndNote;
    var items = (n.items || []).map(function (it) {
      return '<div class="adj-iend-item">' +
        '<div class="adj-iend-word">' + esc(it.word) + '</div>' +
        '<div class="adj-iend-ok">○ ' + esc(it.ok) + '</div>' +
        '<div class="adj-iend-ng">' + esc(it.ng) + '</div>' +
        (it.note ? '<div class="adj-iend-note">' + esc(it.note) + '</div>' : '') +
        '</div>';
    }).join('');
    host.innerHTML =
      '<h2 class="adj-iend-title">' + esc(n.title) + '</h2>' +
      '<p class="adj-iend-lead">' + esc(n.lead) + '</p>' +
      (n.leadKo ? '<p class="adj-iend-lead-ko" lang="ko">' + esc(n.leadKo) + '</p>' : '') +
      '<div class="adj-iend-grid">' + items + '</div>' +
      (n.other ? '<p class="adj-iend-other">' + esc(n.other) + '</p>' : '');
  }

  /* ---- 絞り込み ---- */
  function matchType(w) {
    if (state.type === 'i') return w.type === 'i';
    if (state.type === 'na') return w.type === 'na';
    if (state.type === 'iend') return !!w.iEnd;
    return true;
  }
  function availableThemes() {
    var out = [];
    var seen = {};
    allWords().forEach(function (w) {
      if (!matchType(w)) return;
      var key = themeKey(w);
      if (seen[key]) return;
      seen[key] = true;
      out.push({ value: key, label: THEME_LABEL[key] || w.theme });
    });
    return out;
  }
  function hay(w) {
    var f = w.forms || {};
    return [
      w.kanji, w.reading, plainRuby(w.ruby), w.ko, w.pair, w.point, w.exKo, plainRuby(w.ex),
      f.basic, f.neg, f.past, f.pastNeg, f.attr,
      w.type === 'na' ? 'な形容詞' : 'い形容詞',
      w.iEnd ? '⚠️ い終わり い終わりのな形容詞' : '',
      THEME_LABEL[themeKey(w)] || ''
    ].join(' ').toLowerCase();
  }

  function renderChips() {
    var typeBox = el('adj-type-chips');
    if (typeBox) {
      typeBox.innerHTML = '';
      TYPE_CHIPS.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip' + (c.value === state.type ? ' active' : '');
        b.textContent = c.label;
        b.setAttribute('aria-pressed', c.value === state.type ? 'true' : 'false');
        b.addEventListener('click', function () {
          state.type = c.value;
          var avail = availableThemes().map(function (t) { return t.value; });
          if (state.theme !== 'all' && avail.indexOf(state.theme) === -1) state.theme = 'all';
          render();
        });
        typeBox.appendChild(b);
      });
    }
    var themeBox = el('adj-theme-chips');
    if (themeBox) {
      themeBox.innerHTML = '';
      var themes = [{ value: 'all', label: 'テーマ：すべて' }].concat(availableThemes());
      themes.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip' + (t.value === state.theme ? ' active' : '');
        b.textContent = t.label;
        b.setAttribute('aria-pressed', t.value === state.theme ? 'true' : 'false');
        b.addEventListener('click', function () { state.theme = t.value; render(); });
        themeBox.appendChild(b);
      });
    }
  }

  /* ---- カード ---- */
  function cardHtml(w) {
    var isNa = w.type === 'na';
    var f = w.forms || {};
    var forms = isNa
      ? [['名詞修飾（〜な＋名詞）', f.attr], ['否定（〜じゃない）', f.neg], ['過去（〜だった）', f.past], ['過去否定', f.pastNeg]]
      : [['基本形', f.basic], ['否定（〜くない）', f.neg], ['過去（〜かった）', f.past], ['過去否定', f.pastNeg]];
    var formsHtml = forms.map(function (x) {
      return '<div class="adj-form"><span class="adj-form-l">' + esc(x[0]) + '</span><span class="adj-form-v">' + esc(x[1] || '') + '</span></div>';
    }).join('');
    var plain = plainRuby(w.ruby);
    var alt = (w.kanji && w.kanji !== plain) ? ' <span class="adj-word-alt">（' + esc(w.kanji) + '）</span>' : '';
    var badges = '<span class="adj-badge' + (isNa ? ' na' : '') + '">' + (isNa ? 'な形容詞' : 'い形容詞') + '</span>' +
      (w.iEnd ? '<span class="adj-badge iend">⚠️ い終わり</span>' : '');
    var mastered = Progress.isMastered(w.id);
    return '<div class="vocab-top adj-head">' +
        '<div class="adj-word-line"><span class="adj-word">' + rubyHtml(w.ruby) + '</span>' + alt + '</div>' +
        '<button type="button" class="vocab-check' + (mastered ? ' mastered' : '') + '">' + (mastered ? '覚えた' : '覚える') + '</button>' +
      '</div>' +
      '<div class="adj-badges">' + badges + '</div>' +
      '<div class="adj-ko vocab-ko">' + esc(w.ko) + '</div>' +
      '<div class="adj-forms">' + formsHtml + '</div>' +
      '<div class="adj-ex">' + rubyHtml(w.ex) + '<span class="adj-ex-ko vocab-ko">' + esc(w.exKo) + '</span></div>' +
      '<div class="adj-point"><strong>💡 日韓ポイント：</strong>' + esc(w.point) + '</div>' +
      (w.pair ? '<div class="adj-pair">↔ 反対語・対義語：<strong>' + esc(w.pair) + '</strong></div>' : '');
  }

  function render() {
    if (!DATA) return;
    renderChips();
    var q = state.query.trim().toLowerCase();
    var list = allWords().filter(function (w) {
      if (!matchType(w)) return false;
      if (state.theme !== 'all' && themeKey(w) !== state.theme) return false;
      if (q && hay(w).indexOf(q) === -1) return false;
      return true;
    });
    var total = I_WORDS.length + NA_WORDS.length;
    var masteredCount = allWords().filter(function (w) { return Progress.isMastered(w.id); }).length;
    var countEl = el('adj-count');
    if (countEl) countEl.textContent = list.length + '語を表示中（全' + total + '語：い形容詞 ' + I_WORDS.length + '・な形容詞 ' + NA_WORDS.length + '）';
    var mEl = el('adj-mastered-count');
    if (mEl) mEl.textContent = '覚えた ' + masteredCount + ' / ' + total;

    if (window.VocabUI && window.VocabUI.sub && window.VocabUI.sub() === 'adj' && window.VocabUI.setTag) {
      window.VocabUI.setTag('🎨 い形容詞・な形容詞（' + total + '語）');
    }

    var grid = el('adj-grid');
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = '<div class="empty-note card">該当する形容詞がありません。</div>';
      return;
    }
    grid.innerHTML = '';
    var hide = isHidden();
    function addSection(type, label, words) {
      if (!words.length) return;
      var head = document.createElement('div');
      head.className = 'adj-sec-head';
      head.innerHTML = '<span class="adj-sec-ico" aria-hidden="true">' + (type === 'na' ? '🟦' : '🟩') + '</span>' +
        '<span>' + esc(label) + '</span><span class="adj-sec-count">' + words.length + '語</span>';
      grid.appendChild(head);
      words.forEach(function (w) {
        var card = document.createElement('div');
        card.className = 'vocab-card on-ground adj-card' + (hide ? ' vocab-hidden' : '');
        card.innerHTML = cardHtml(w);
        card.addEventListener('click', function () {
          if (isHidden()) card.classList.toggle('vocab-hidden');
        });
        var btn = card.querySelector('.vocab-check');
        if (btn) btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var nm = Progress.toggleMastered(w.id);
          btn.classList.toggle('mastered', nm);
          btn.textContent = nm ? '覚えた' : '覚える';
          if (mEl) mEl.textContent = '覚えた ' + allWords().filter(function (x) { return Progress.isMastered(x.id); }).length + ' / ' + total;
        });
        grid.appendChild(card);
      });
    }
    addSection('i', 'い形容詞', list.filter(function (w) { return w.type === 'i'; }));
    addSection('na', 'な形容詞' + (state.type === 'iend' ? '（⚠️ い終わり）' : ''), list.filter(function (w) { return w.type === 'na'; }));
  }

  async function init() {
    if (!el('adj-view')) return;
    DATA = await Site.Data.adjectives();
    I_WORDS = DATA.iWords || [];
    NA_WORDS = DATA.naWords || [];
    ['i', 'na'].forEach(function (t) {
      ((DATA.themes && DATA.themes[t]) || []).forEach(function (th) {
        THEME_LABEL[t + ':' + th.id] = th.label;
      });
    });
    renderQuickTable();
    renderIEndNote();

    var params = new URLSearchParams(window.location.search);
    var q0 = params.get('q');
    if (q0) {
      state.query = q0;
      var s0 = el('adj-search');
      if (s0) s0.value = q0;
    }
    UI.on('adj-search', 'input', function (e) { state.query = e.target.value; render(); });
    if (window.VocabUI && window.VocabUI.onChange) {
      window.VocabUI.onChange(function () { if (DATA) render(); });
    }
    render();
  }

  function showError(err) {
    var host = document.querySelector('.app');
    if (!host) return;
    var div = document.createElement('div');
    div.className = 'empty-note card';
    div.style.marginTop = '12px';
    div.textContent = '形容詞データの読み込みに失敗しました。ページを再読み込みしてください。（' + (err && err.message ? err.message : err) + '）';
    host.appendChild(div);
  }

  window.SiteAdjectives = {
    count: function () { return I_WORDS.length + NA_WORDS.length; },
    state: state
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init().catch(showError); });
  else init().catch(showError);
})();
